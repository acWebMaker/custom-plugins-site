(() => {
  'use strict';
  const defaults = {
    siteName: 'Custom Plugins',
    heroTitle: 'Plugins that make your server feel custom, alive, and worth playing.',
    heroText: 'I build Minecraft plugins for SMPs, custom items, abilities, domains, GUIs, factions, events, and server-specific mechanics.'
  };
  const $ = s => document.querySelector(s);
  const clean = v => String(v || '').replace(/[<>]/g, '').replace(/javascript:/gi, '').trim();
  const unlock = () => {
    const pass = $('#adminPass').value;
    if(pass === '400406') { sessionStorage.setItem('adminUnlocked','1'); showPanel(); }
    else alert('Wrong password.');
  };
  const showPanel = () => {
    $('#loginBox').classList.add('hidden'); $('#panel').classList.remove('hidden'); load();
  };
  const load = () => {
    const saved = JSON.parse(localStorage.getItem('customPluginsContent') || '{}');
    const data = {...defaults, ...saved};
    Object.keys(defaults).forEach(k => { document.getElementById(k).value = data[k]; });
    $('#exportBox').value = JSON.stringify(data, null, 2);
  };
  const save = () => {
    const data = {};
    Object.keys(defaults).forEach(k => data[k] = clean(document.getElementById(k).value));
    localStorage.setItem('customPluginsContent', JSON.stringify(data));
    $('#exportBox').value = JSON.stringify(data, null, 2);
    alert('Saved in this browser. Go back to the site to preview it.');
  };
  $('#loginBtn').addEventListener('click', unlock);
  $('#adminPass').addEventListener('keydown', e => { if(e.key === 'Enter') unlock(); });
  $('#saveBtn').addEventListener('click', save);
  $('#exportBtn').addEventListener('click', () => { load(); navigator.clipboard?.writeText($('#exportBox').value); });
  $('#resetBtn').addEventListener('click', () => { localStorage.removeItem('customPluginsContent'); load(); });
  if(sessionStorage.getItem('adminUnlocked') === '1') showPanel();
})();
