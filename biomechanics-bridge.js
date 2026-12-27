/* Coach Marco: isolated link to Biomechanics Lab. Does not alter workout, nutrition, or Premium state. */
(() => {
  "use strict";

  const translations = {
    it: {
      eyebrow: "ANATOMIA DEL MOVIMENTO · MODULO DI PROVA",
      title: "Biomechanics Lab · 100 esercizi",
      description: "Osserva INIZIO e FINE, i muscoli evidenziati e le animazioni. Le nuove schede sono in revisione.",
      button: "ESPLORA LE SCHEDE",
      label: "Apri Biomechanics Lab con 100 schede anatomiche"
    },
    de: {
      eyebrow: "BEWEGUNGSANATOMIE · TESTMODUL",
      title: "Biomechanics Lab · 100 Übungen",
      description: "Sieh START und ENDE, markierte Muskelgruppen und Animationen. Neue Karten werden geprüft (derzeit auf Italienisch).",
      button: "ÜBUNGEN ANSEHEN",
      label: "Biomechanics Lab mit 100 Anatomiekarten öffnen"
    },
    en: {
      eyebrow: "MOVEMENT ANATOMY · TEST MODULE",
      title: "Biomechanics Lab · 100 exercises",
      description: "Explore START and END, highlighted muscles and animations. New cards are under review (currently in Italian).",
      button: "EXPLORE THE EXERCISES",
      label: "Open Biomechanics Lab with 100 anatomy cards"
    }
  };

  function addEntry() {
    const home = document.querySelector("#app > .home-actions");
    if (!home || home.querySelector("#biomechanicsEntry")) return;

    const lang = document.getElementById("lang")?.value || document.documentElement.lang;
    const words = translations[lang] || translations.it;
    const link = document.createElement("a");
    link.id = "biomechanicsEntry";
    link.className = "biomechanics-entry";
    link.href = "./biomechanics/index.html";
    link.setAttribute("aria-label", words.label);

    const eyebrow = document.createElement("span");
    eyebrow.className = "biomechanics-entry-eyebrow";
    eyebrow.textContent = words.eyebrow;
    const title = document.createElement("strong");
    title.textContent = words.title;
    const description = document.createElement("span");
    description.className = "biomechanics-entry-description";
    description.textContent = words.description;
    const button = document.createElement("span");
    button.className = "biomechanics-entry-button";
    button.textContent = words.button + " →";
    link.append(eyebrow, title, description, button);

    const stats = home.querySelector(".home-stats");
    if (stats) stats.insertAdjacentElement("afterend", link);
    else home.prepend(link);
  }

  function mount() {
    const app = document.getElementById("app");
    if (!app) return;
    const style = document.createElement("style");
    style.id = "biomechanics-entry-style";
    style.textContent = `
      .biomechanics-entry{display:flex;flex-direction:column;gap:7px;margin:18px 0;padding:20px 22px;
        border:1px solid #b38b44;border-radius:18px;color:#f9ecd0;text-decoration:none;
        background:linear-gradient(120deg,#32281d,#141518 68%);box-shadow:0 9px 24px #0004}
      .biomechanics-entry:focus-visible{outline:3px solid #ffe6a0;outline-offset:3px}
      .biomechanics-entry-eyebrow{font-size:10px;font-weight:800;letter-spacing:1.5px;color:#d8ae55}
      .biomechanics-entry strong{font-size:clamp(19px,4.6vw,24px);color:#fff5db}
      .biomechanics-entry-description{color:#d5c8ae;font-size:13px;line-height:1.5}
      .biomechanics-entry-button{align-self:flex-start;margin-top:4px;color:#15110a;background:#d8ae55;
        border-radius:9px;padding:11px 15px;font-size:12px;font-weight:900;letter-spacing:.6px}
      .biomechanics-entry:hover{border-color:#ffdb87;background:linear-gradient(120deg,#3f3220,#141518 68%)}
      @media(max-width:480px){.biomechanics-entry{margin:14px 0;padding:16px}.biomechanics-entry-description{font-size:12px}}
    `;
    document.head.append(style);
    new MutationObserver(addEntry).observe(app, {childList: true});
    addEntry();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, {once: true});
  else mount();
})();
