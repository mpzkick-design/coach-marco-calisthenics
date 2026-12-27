(() => {
  const copy = {
    it: { title: 'Coach Marco sul tuo telefono', button: '📲 Installa Coach Marco sul telefono', close: 'Chiudi' },
    de: { title: 'Coach Marco auf deinem Smartphone', button: '📲 Coach Marco auf dem Smartphone installieren', close: 'Schließen' },
    en: { title: 'Coach Marco on your phone', button: '📲 Install Coach Marco on your phone', close: 'Close' }
  };
  let promptEvent;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const words = () => copy[document.documentElement.lang] || copy.en;
  const instruction = 'Tap ••• in the top-right corner → Open in Safari.\nThen tap Share → Add to Home Screen → Add.';
  async function install() {
    if (promptEvent) {
      const event = promptEvent;
      promptEvent = null;
      try { await event.prompt(); await event.userChoice; return; } catch {}
    }
    const t = words();
    document.getElementById('installHelp')?.remove();
    const dialog = document.createElement('dialog');
    dialog.id = 'installHelp';
    dialog.setAttribute('aria-labelledby', 'installTitle');
    dialog.style.cssText = 'max-width:440px;width:calc(100% - 32px);background:#18181d;color:#f5eee3;border:1px solid #d8ae55;border-radius:18px;padding:24px;line-height:1.6';
    const h = document.createElement('h2'); h.id = 'installTitle'; h.textContent = t.title;
    const p = document.createElement('p'); p.style.whiteSpace = 'pre-line'; p.textContent = {it:'iPhone: apri in Safari → Condividi → Aggiungi alla schermata Home. Android: apri il menu di Chrome → Installa app o Aggiungi a schermata Home.',de:'iPhone: In Safari öffnen → Teilen → Zum Home-Bildschirm. Android: Chrome-Menü öffnen → App installieren oder Zum Startbildschirm hinzufügen.',en:'iPhone: Open in Safari → Share → Add to Home Screen. Android: Open the Chrome menu → Install app or Add to Home screen.'}[document.documentElement.lang] || instruction;
    const close = document.createElement('button'); close.type = 'button'; close.className = 'secondary'; close.textContent = t.close;
    close.onclick = () => dialog.close();
    dialog.addEventListener('close', () => dialog.remove());
    dialog.append(h, p, close); document.body.append(dialog); dialog.showModal();
  }
  function showInstall() {
    document.getElementById('installCard')?.remove();
    if (standalone()) return;
    const target = document.getElementById('profileInstall');
    if (!target) return;
    const t = words();
    const button = document.createElement('button');
    button.id = 'installCard';
    button.type = 'button';
    button.className = 'secondary';
    button.style.cssText = 'min-height:44px;margin-top:12px;text-align:start;white-space:normal';
    button.textContent = t.button;
    button.onclick = install;
    target.append(button);
  }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptEvent = e; showInstall(); });
  window.addEventListener('appinstalled', () => { promptEvent = null; document.getElementById('installCard')?.remove(); });
  const originalRender = window.render;
  window.render = function (...args) { const result = originalRender.apply(this, args); showInstall(); return result; };
  showInstall();
})();
