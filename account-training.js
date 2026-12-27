(function () {
  const endpoint = '/api/account/training';
  const guestKey = 'coach-marco-levels-v2:guest';
  let account;
  let pending;
  let syncing;
  let onFailure;

  function readLocal(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  }

  async function readAccount() {
    const response = await fetch(endpoint, {cache: 'no-store'});
    if (response.status === 401) return {userKey: null};
    if (!response.ok) throw Error('Account training unavailable');
    return response.json();
  }

  function cacheKey() {
    return account.userKey ? 'coach-marco-levels-v2:user:' + account.userKey : guestKey;
  }

  async function open(reportFailure) {
    onFailure = reportFailure;
    account = await readAccount();
    const local = readLocal(cacheKey());
    if (!account.userKey) return local?.training;
    if (local?.dirty) {
      pending = local;
      void flush();
      return local.training;
    }
    return account.training;
  }

  function save(training) {
    if (!account) return false;
    const {lang, view, ...portable} = training;
    const snapshot = JSON.parse(JSON.stringify(portable));
    const local = readLocal(cacheKey());
    if (JSON.stringify(snapshot) === JSON.stringify(pending?.training ?? account.training ?? local?.training)) return true;
    const entry = {training: snapshot, revision: account.revision, dirty: !!account.userKey};
    try { localStorage.setItem(cacheKey(), JSON.stringify(entry)); } catch { return false; }
    if (account.userKey) {
      pending = entry;
      void flush();
    }
    return true;
  }

  async function flush() {
    if (!pending || syncing) return syncing;
    syncing = (async () => {
      while (pending) {
        const entry = pending;
        const response = await fetch(endpoint, {
          method: 'PUT', headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({userKey: account.userKey, revision: entry.revision, training: entry.training})
        });
        if (!response.ok) throw Error('Account training save failed');
        account.revision = (await response.json()).revision;
        account.training = entry.training;
        if (pending === entry) pending = null;
        else pending.revision = account.revision;
        if (JSON.stringify(readLocal(cacheKey())?.training) === JSON.stringify((pending ?? entry).training)) {
          try {
            localStorage.setItem(cacheKey(), JSON.stringify(pending ?? {...entry, dirty: false}));
          } catch { /* The server has already acknowledged this version. */ }
        }
      }
    })().catch(() => onFailure()).finally(() => { syncing = null; });
    return syncing;
  }

  async function checkIdentity() {
    if (!account) return;
    try {
      const current = await readAccount();
      if (current.userKey !== account.userKey) location.reload();
      else void flush();
    } catch { /* Keep account records scoped to the last verified session. */ }
  }

  window.CoachTraining = {open, save, checkIdentity};
})();
