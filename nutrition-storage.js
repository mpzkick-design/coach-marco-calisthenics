(function () {
  const endpoint = '/api/account/training';
  let owner;
  let checking;
  let available = false;
  const snapshots = new Map();
  const keyFor = key => key + ':profile:' + (owner === null ? 'guest' : 'user:' + owner);

  const datasets = new Map([
    ['coachMarcoFoodTrackerV1', 'diary'],
    ['coachMarcoNutritionV1', 'profile']
  ]);
  let syncTimer;
  let working;
  let resolving = false;
  let queued = false;
  let initialSync = true;
  let refreshNeeded = false;
  let syncError;
  let syncState = 'pending';
  const conflicts = new Map();
  const updated = new Map();
  let renderSync = () => {};

  const metaKey = dataset => 'coach-marco-nutrition-sync:' + owner + ':' + dataset;
  const digest = async value => {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
    return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
  };

  async function cloud(dataset, body, revision) {
    const response = await fetch('/api/account/nutrition?dataset=' + dataset + (revision === undefined ? '' : '&revision=' + revision), {
      cache: 'no-store',
      signal: AbortSignal.timeout?.(12000),
      ...(body && {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)})
    });
    if (response.status === 401) throw Error('sign-in');
    if (response.status === 409) throw Error('conflict');
    if (!response.ok) throw Error([404, 503].includes(response.status) ? 'unavailable' :
      [400, 403, 413].includes(response.status) ? 'rejected' : 'sync');
    const value = await response.json();
    if (value.userKey !== owner || !Number.isSafeInteger(value.revision) || value.revision < 0) throw Error('identity');
    return value;
  }

  const canonical = value => JSON.stringify(value, (_key, item) =>
    item && typeof item === 'object' && !Array.isArray(item)
      ? Object.fromEntries(Object.keys(item).sort().map(key => [key, item[key]])) : item);
  const equal = (left, right) => canonical(left) === canonical(right);
  const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const own = (object, key) => Object.hasOwn(object, key) ? object[key] : undefined;

  function choose(base, local, remote) {
    if (equal(local, remote)) return local;
    if (equal(base, local)) return remote;
    if (equal(base, remote)) return local;
    throw Error('conflict');
  }

  function mergeMap(base, local, remote, chooseValue) {
    if (![base, local, remote].every(isObject)) throw Error('conflict');
    const result = Object.create(null);
    for (const key of new Set([...Object.keys(base), ...Object.keys(local), ...Object.keys(remote)])) {
      const value = chooseValue(own(base,key),own(local,key),own(remote,key),key);
      if (value !== undefined) result[key] = value;
    }
    return result;
  }

  function mergeList(base, local, remote, identify) {
    const asMap = rows => {
      if (!Array.isArray(rows)) throw Error('conflict');
      const entries = Object.create(null);
      for (const row of rows) {
        const key = identify(row);
        if (typeof key !== 'string' || !key || Object.hasOwn(entries,key)) throw Error('conflict');
        entries[key] = row;
      }
      return entries;
    };
    const combined = mergeMap(asMap(base), asMap(local), asMap(remote), choose);
    return Object.values(combined);
  }

  function mergeNutrition(baseRaw, localRaw, remoteRaw, dataset) {
    const base = JSON.parse(baseRaw), local = JSON.parse(localRaw), remote = JSON.parse(remoteRaw);
    const combined = mergeMap(base, local, remote, (previous, device, cloud, field) => {
      try { return choose(previous, device, cloud); }
      catch {
        if (dataset !== 'diary') throw Error('conflict');
        // Derived micronutrient snapshots are only combined across whole dates.
        // Two edits of the same date stay explicit conflicts rather than mixing totals.
        if (['days','targets','micronutrientSupplements','micronutrientTotals'].includes(field))
          return mergeMap(previous ?? {}, device ?? {}, cloud ?? {}, choose);
        if (field === 'custom') return mergeList(previous ?? [], device ?? [], cloud ?? [], row => row?.id);
        if (field === 'favorites') return mergeList(previous ?? [], device ?? [], cloud ?? [], row => row);
        throw Error('conflict');
      }
    });
    if (dataset === 'diary') {
      const ids = new Set();
      for (const rows of Object.values(combined.days ?? {})) {
        if (!Array.isArray(rows)) throw Error('conflict');
        for (const row of rows) {
          if (typeof row?.uid !== 'string' || !row.uid || ids.has(row.uid)) throw Error('conflict');
          ids.add(row.uid);
        }
      }
    }
    return JSON.stringify(combined);
  }

  async function syncDataset(key, dataset) {
    const target = keyFor(key);
    const revisionKey = metaKey(dataset);
    let metadata = JSON.parse(localStorage.getItem(revisionKey) || '{}');
    const remote = await cloud(dataset);
    let before = localStorage.getItem(target);
    if (!available || await identify() !== owner) throw Error('identity');
    if (localStorage.getItem(target) !== before) { queued = true; return; }
    let hash = before === null ? null : await digest(before);
    if (!available || localStorage.getItem(target) !== before) { queued = true; return; }
    const fromCleanCopy = metadata.hash === hash && !metadata.pending &&
      remote.revision > metadata.revision;
    if (remote.payload !== null && (before === null || before === remote.payload || fromCleanCopy)) {
      const remoteHash = before === remote.payload ? hash : await digest(remote.payload);
      if (!available || await identify() !== owner || localStorage.getItem(target) !== before) throw Error('changed');
      if (before !== remote.payload) {
        localStorage.setItem(target, remote.payload);
        refreshNeeded = !initialSync;
      }
      localStorage.setItem(revisionKey, JSON.stringify({revision: remote.revision, hash: remoteHash}));
      updated.set(dataset, remote.updatedAt);
      conflicts.delete(dataset);
      return;
    }
    if (before === null) return;
    // A server commit can succeed before its response reaches the device.
    // Confirm that exact pending snapshot before sending newer local edits.
    if (typeof metadata.pending?.hash === 'string' && typeof remote.payload === 'string' &&
        remote.revision === (metadata.revision ?? 0) + 1 &&
        await digest(remote.payload) === metadata.pending.hash) {
      if (!available || await identify() !== owner || localStorage.getItem(target) !== before) throw Error('changed');
      metadata = {revision: remote.revision, hash: metadata.pending.hash};
      localStorage.setItem(revisionKey, JSON.stringify(metadata));
    }
    if (remote.revision !== (metadata.revision ?? 0)) {
      let combined;
      try {
        if (!metadata.revision || !metadata.hash || metadata.pending || typeof remote.payload !== 'string') throw Error('conflict');
        const base = await cloud(dataset, undefined, metadata.revision);
        if (base.revision !== metadata.revision || typeof base.payload !== 'string' ||
            await digest(base.payload) !== metadata.hash) throw Error('conflict');
        combined = mergeNutrition(base.payload, before, remote.payload, dataset);
      } catch {
        conflicts.set(dataset, {remote, before});
        return;
      }
      const remoteHash = await digest(remote.payload);
      const combinedHash = await digest(combined);
      if (!available || await identify() !== owner || localStorage.getItem(target) !== before) throw Error('changed');
      // Archive the local copy before replacing it. If storage is full, no merge is attempted.
      localStorage.setItem(revisionKey + ':archive:' + hash, before);
      localStorage.setItem(target, combined);
      metadata = {revision: remote.revision, hash: remoteHash};
      localStorage.setItem(revisionKey, JSON.stringify(metadata));
      before = combined;
      hash = combinedHash;
      refreshNeeded = !initialSync;
    }
    // Keep a local archive of exactly what is about to be uploaded.
    try { localStorage.setItem(revisionKey + ':archive:' + hash, before); } catch {}
    const operationId = metadata.pending?.hash === hash ? metadata.pending.operationId : crypto.randomUUID();
    localStorage.setItem(revisionKey, JSON.stringify({...metadata, pending: {hash, operationId}}));
    try {
      const receipt = await cloud(dataset, {expectedOwner: owner, baseRevision: remote.revision, operationId, payload: before});
      localStorage.setItem(revisionKey, JSON.stringify({revision: receipt.revision, hash}));
      updated.set(dataset, receipt.updatedAt);
      conflicts.delete(dataset);
    } catch (error) {
      if (error.message === 'conflict') {
        conflicts.set(dataset, {remote: await cloud(dataset), before});
        return;
      }
      throw error;
    }
  }

  function syncNow() {
    if (!available || resolving) return Promise.resolve();
    if (!owner) return retryIdentify();
    clearTimeout(syncTimer); syncTimer = null;
    if (working) { queued = true; return working; }
    syncState = 'pending';
    syncError = null;
    renderSync();
    working = (async () => {
      try {
        if (await identify() !== owner) throw Error('identity');
        const run = async () => {
          for (const [key, dataset] of datasets) await syncDataset(key, dataset);
        };
        if (navigator.locks?.request) await navigator.locks.request('coach-marco-data-restore', run);
        else await run();
        syncState = conflicts.size ? 'conflict' : 'saved';
      } catch (error) {
        syncState = 'error';
        syncError = error.message;
      }
    })().finally(() => {
      working = null;
      renderSync();
      if (refreshNeeded) { refreshNeeded = false; location.reload(); }
      else if (queued) { queued = false; scheduleSync(); }
    });
    return working;
  }

  function scheduleSync() {
    // Keep the first timer: repeated saves must not postpone sync forever
    // (that left the panel stuck on "Pending" with nothing ever sent).
    syncState = 'pending';
    renderSync();
    if (owner && !syncTimer) syncTimer = setTimeout(() => { syncTimer = null; void syncNow(); }, 400);
  }

  async function resolveConflict(dataset, choice) {
    if (!available || working || !navigator.locks?.request) throw Error('sync');
    const key = [...datasets].find(([, value]) => value === dataset)?.[0];
    const conflict = conflicts.get(dataset);
    if (!key || !conflict) throw Error('changed');
    const target = keyFor(key);
    await navigator.locks.request('coach-marco-data-restore', async () => {
      if (await identify() !== owner || localStorage.getItem(target) !== conflict.before) throw Error('changed');
      const remote = await cloud(dataset);
      if (remote.revision !== conflict.remote.revision || remote.payload !== conflict.remote.payload) throw Error('changed');
      const payload = choice === 'local' ? conflict.before : remote.payload;
      if (typeof payload !== 'string') throw Error('changed');
      const hash = await digest(payload);
      if (!available || await identify() !== owner || localStorage.getItem(target) !== conflict.before) throw Error('changed');
      if (choice === 'local') {
        const receipt = await cloud(dataset, {
          expectedOwner: owner, baseRevision: remote.revision, operationId: crypto.randomUUID(), payload
        });
        localStorage.setItem(metaKey(dataset), JSON.stringify({revision: receipt.revision, hash}));
        updated.set(dataset, receipt.updatedAt);
      } else {
        const archive = metaKey(dataset) + ':archive:' + await digest(conflict.before);
        if (!available || localStorage.getItem(target) !== conflict.before) throw Error('changed');
        // Keep the displaced local copy before replacing it, including when quota is exhausted.
        localStorage.setItem(archive, conflict.before);
        localStorage.setItem(target, payload);
        localStorage.setItem(metaKey(dataset), JSON.stringify({revision: remote.revision, hash}));
        location.reload();
      }
      conflicts.delete(dataset);
    });
  }

  function summarize(dataset, raw) {
    if (!raw) return '0';
    let value;
    try { value = JSON.parse(raw); } catch { return '—'; }
    if (!value || typeof value !== 'object') return '—';
    if (dataset === 'profile') return Object.keys(value).join(', ');
    return [Object.values(value.days ?? {}).reduce((count, day) => count + day.length, 0),
      value.custom?.length ?? 0, value.favorites?.length ?? 0].join(' / ');
  }

  function mountCloud(container, lang) {
    const copy = {
      it: ['Sincronizzazione nutrizione', 'In attesa', 'Sincronizzato', 'Errore. I dati locali sono conservati.', 'Versioni diverse. Entrambe sono conservate.', 'Sincronizza ora', 'Ultimo salvataggio', 'Servizio cloud non disponibile. Il diario resta sul dispositivo.', 'Riprova', 'Accedi per sincronizzare. Il diario resta sul dispositivo.', 'Il cloud ha rifiutato i dati. Il diario locale è conservato: riprova o segnala il problema.'],
      de: ['Ernährung synchronisieren', 'Ausstehend', 'Synchronisiert', 'Fehler. Lokale Daten bleiben erhalten.', 'Unterschiedliche Versionen. Beide bleiben erhalten.', 'Jetzt synchronisieren', 'Zuletzt gespeichert', 'Clouddienst nicht verfügbar. Das Tagebuch bleibt auf dem Gerät.', 'Erneut versuchen', 'Zum Synchronisieren anmelden. Das Tagebuch bleibt auf dem Gerät.', 'Die Cloud hat die Daten abgelehnt. Das lokale Tagebuch bleibt erhalten: erneut versuchen oder das Problem melden.'],
      en: ['Nutrition sync', 'Pending', 'Synced', 'Error. Local data is preserved.', 'Different versions. Both copies are preserved.', 'Sync now', 'Last saved', 'Cloud service unavailable. The diary stays on this device.', 'Retry', 'Sign in to sync. The diary stays on this device.', 'The cloud rejected the data. The local diary is preserved: retry or report the problem.']
    }[lang] ?? [];
    const section = document.createElement('section');
    section.className = 'panel';
    const title = document.createElement('h2');
    title.textContent = copy[0];
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = copy[5];
    button.onclick = () => void syncNow();
    const choices = document.createElement('div');
    const resolutionCopy = {
      it: ['Diario (pasti / alimenti / preferiti)', 'Profilo (campi)', 'Dispositivo', 'Cloud', 'Usa dati del dispositivo', 'Usa dati cloud', 'Confermi questa versione? L’altra copia viene conservata.'],
      de: ['Tagebuch (Mahlzeiten / Lebensmittel / Favoriten)', 'Profil (Felder)', 'Gerät', 'Cloud', 'Gerätedaten verwenden', 'Clouddaten verwenden', 'Diese Version verwenden? Die andere Kopie bleibt erhalten.'],
      en: ['Diary (meals / foods / favorites)', 'Profile (fields)', 'Device', 'Cloud', 'Use device data', 'Use cloud data', 'Use this version? The other copy is preserved.']
    }[lang];
    section.append(title, status, button, choices);
    container.prepend(section);
    renderSync = () => {
      const last = [...updated.values()].filter(Boolean).sort().at(-1);
      status.textContent = copy[syncState === 'error' && syncError === 'unavailable' ? 7 :
        syncState === 'error' && syncError === 'sign-in' ? 9 :
        syncState === 'error' && syncError === 'rejected' ? 10 :
        {pending: 1, saved: 2, error: 3, conflict: 4}[syncState]] +
        (!owner && syncState !== 'error' ? ' · ' + copy[9] : '') +
        (last ? ' · ' + copy[6] + ' ' + new Date(last).toLocaleString(lang) : '');
      button.textContent = syncState === 'error' ? copy[8] : copy[5];
      button.disabled = Boolean(working);
      choices.replaceChildren();
      for (const [dataset, conflict] of conflicts) {
        const info = document.createElement('p');
        info.textContent = resolutionCopy[dataset === 'diary' ? 0 : 1] + ' · ' +
          resolutionCopy[2] + ' ' + summarize(dataset, conflict.before) + ' · ' +
          resolutionCopy[3] + ' ' + summarize(dataset, conflict.remote.payload);
        choices.append(info);
        for (const selection of ['local', 'cloud']) {
          const choose = document.createElement('button');
          choose.type = 'button';
          choose.textContent = resolutionCopy[selection === 'local' ? 4 : 5];
          choose.disabled = Boolean(working) || !navigator.locks?.request || conflict.remote.payload === null;
          choose.onclick = async () => {
            if (resolving || !window.confirm(resolutionCopy[6])) return;
            resolving = true;
            for (const item of choices.querySelectorAll('button')) item.disabled = true;
            try { await resolveConflict(dataset, selection); }
            catch { syncState = 'error'; return; }
            finally { resolving = false; renderSync(); }
            await syncNow();
          };
          choices.append(choose);
        }
      }
    };
    renderSync();
  }

  async function identify() {
    let response;
    try {
      // A timeout matters: without it a hung request left sync on "Pending" forever.
      response = await fetch(endpoint, {cache: 'no-store', signal: AbortSignal.timeout?.(12000)});
    } catch { throw Error('unavailable'); }
    if (response.status === 401) return null;
    if (!response.ok) throw Error('unavailable');
    let userKey;
    try { ({userKey} = await response.json()); } catch { throw Error('unavailable'); }
    if (typeof userKey !== 'string' || !userKey || userKey.length > 250) throw Error('unavailable');
    return userKey;
  }

  // Backend absent (e.g. GitHub Pages) or unreachable: stay in local guest
  // mode, keep the diary usable and say so, instead of blocking the page.
  async function retryIdentify() {
    syncState = 'pending'; syncError = null; renderSync();
    try {
      const value = await identify();
      if (value) { location.reload(); return; } // reload loads that user's scoped data cleanly
      syncState = 'error'; syncError = 'sign-in';
    } catch {
      syncState = 'error'; syncError = 'unavailable';
    }
    renderSync();
  }

  const ready = identify().then(async value => {
    if (navigator.locks?.request && window.CoachBackup) {
      await navigator.locks.request('coach-marco-data-restore', async () => {
        if (await identify() !== value) throw Error('Profile changed');
        window.CoachBackup.recover?.(localStorage, value);
      });
    }
    owner = value;
    available = true;
    if (owner) await syncNow();
    else { syncState = 'error'; syncError = 'sign-in'; }
    initialSync = false;
    return true;
  }).catch(() => {
    owner = null;
    available = true;
    syncState = 'error';
    syncError = 'unavailable';
    initialSync = false;
    return true;
  });

  function verify() {
    if (checking) return checking;
    checking = (async () => {
      if (!await ready) { location.reload(); return; }
      const main = document.querySelector('main');
      available = false;
      if (main) { main.inert = true; main.style.visibility = 'hidden'; }
      try {
        const current = await identify();
        if (current !== owner) {
          if (current) { location.reload(); return; }
          if (owner) { location.reload(); return; }
        }
        available = true;
        if (main) { main.inert = false; main.style.visibility = ''; }
        if (owner) void syncNow();
        else { syncState = 'error'; syncError = 'sign-in'; renderSync(); }
      } catch (error) {
        available = true;
        syncState = 'error';
        syncError = error.message || 'unavailable';
        if (main) { main.inert = false; main.style.visibility = ''; }
        renderSync();
      }
    })().finally(() => { checking = null; });
    return checking;
  }

  document.addEventListener('visibilitychange', () => { if (!document.hidden) void verify(); });
  window.addEventListener('pageshow', event => { if (event.persisted) void verify(); });
  window.addEventListener('online', verify);
  window.addEventListener('focus', verify);

  window.addEventListener('storage', event => {
    if (available && snapshots.has(event.key) && snapshots.get(event.key) !== event.newValue) location.reload();
  });

  window.CoachNutritionStorage = {
    ready,
    mountLegacyRecovery(container, language) {
      if (available) {
        void window.CoachBackup?.mountLegacyNutrition?.(container, language, owner);
        mountCloud(container, language);
      }
    },
    getItem(key) {
      if (!available) return null;
      const target = keyFor(key);
      const value = localStorage.getItem(target);
      if (!snapshots.has(target)) snapshots.set(target, value);
      return value;
    },
    setItem(key, value) {
      if (!available) throw Error('Unavailable profile');
      const target = keyFor(key);
      if (!snapshots.has(target) || localStorage.getItem(target) !== snapshots.get(target)) throw Error('Profile data changed');
      localStorage.setItem(target, value);
      snapshots.set(target, value);
      scheduleSync();
    }
  };
})();
