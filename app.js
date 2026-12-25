// Installation sur l'écran d'accueil (Android et iPhone).
boot();
(() => {
  const web = /github\.io$|^localhost$|^127\./.test(location.hostname), alone = matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches || navigator.standalone;
  if (!web || top !== self) return;
  if ('serviceWorker' in navigator) { const f = () => setTimeout(() => navigator.serviceWorker.register('sw.js').then(r => r.update()).catch(() => { }), 6000); f(); }
  if (alone) return;
  const b = document.getElementById('inst'), h = document.getElementById('insth'), ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); let ev = null;
  if (!ios && !/Android/.test(navigator.userAgent) && !('onbeforeinstallprompt' in window)) return;
  b.hidden = false;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; }); addEventListener('appinstalled', () => { b.hidden = true; h.hidden = true; });
  const L = ios ? ['Ouvre cette page dans Safari.', 'Touche le bouton Partager (le carré avec une flèche vers le haut).', "Choisis « Sur l'écran d'accueil », puis « Ajouter »."] : ['Ouvre cette page dans Chrome, pas dans une autre appli.', 'Touche le menu ⋮ en haut à droite.', "Choisis « Ajouter à l'écran d'accueil », puis « Installer »."];
  h.querySelector('ol').innerHTML = L.map(t => `<li>${t}</li>`).join('');
  b.onclick = async () => { if (!ev) { h.hidden = false; return; } const e = ev; ev = null; e.prompt(); const r = await e.userChoice; if (r.outcome === 'accepted') b.hidden = true; };
  h.onclick = e => { if (e.target === h || e.target.closest('button')) h.hidden = true; };
})();
