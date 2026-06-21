const ADMIN_PASSWORD_HASH = '1e2e09ae805ebb47ad0fd7b733201a54229018aced0a22a22634560344c7c119';
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MS = 10 * 60 * 1000;

const DEFAULT_SETTINGS = {
  brandName: 'Custom Plugins',
  heroTitle: 'Turn your Minecraft server into a custom SMP players remember.',
  heroText: 'Custom-coded plugins for creators, server owners, and SMP teams who want abilities, economies, domains, vaults, custom items, commands, GUIs, bosses, and wild gameplay systems.',
  pluginsTitle: 'Plugins I’ve built',
  pricingTitle: 'Choose a package',
  orderTitle: 'Order your custom plugin',
  starterName: 'Starter Plugin',
  starterPrice: '$25+',
  starterDesc: 'Simple custom command, item, small ability, or utility plugin.',
  smpName: 'SMP System',
  smpPrice: '$75+',
  smpDesc: 'Full gameplay system for servers that want custom mechanics.',
  fullName: 'Full Custom Plugin',
  fullPrice: '$150+',
  fullDesc: 'Big plugin with multiple systems, GUIs, custom items, and server-specific gameplay.'
};

async function sha256(text){
  const bytes = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hashBuffer)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function getLockState(){
  return JSON.parse(localStorage.getItem('customPluginsAdminLock') || '{"attempts":0,"until":0}');
}
function setLockState(state){
  localStorage.setItem('customPluginsAdminLock', JSON.stringify(state));
}
function isLocked(){
  const state = getLockState();
  return state.until && Date.now() < state.until;
}
function registerBadLogin(){
  const state = getLockState();
  state.attempts = (state.attempts || 0) + 1;
  if (state.attempts >= MAX_LOGIN_ATTEMPTS) state.until = Date.now() + LOCKOUT_MS;
  setLockState(state);
}
function clearLoginLock(){
  localStorage.removeItem('customPluginsAdminLock');
}
function cleanSetting(value, limit = 600){
  return String(value || '').replace(/[<>]/g, '').trim().slice(0, limit);
}
function loadSettings(){
  return { ...DEFAULT_SETTINGS, ...(JSON.parse(localStorage.getItem('customPluginsSettings') || '{}')) };
}
function saveSettings(settings){
  localStorage.setItem('customPluginsSettings', JSON.stringify(settings));
}

const gate = document.getElementById('adminGate');
const panel = document.getElementById('adminPanel');
const gatePassword = document.getElementById('adminGatePassword');
const gateUnlock = document.getElementById('adminGateUnlock');
const gateError = document.getElementById('adminGateError');
const form = document.getElementById('settingsForm');
const saved = document.getElementById('savedMessage');
const reset = document.getElementById('resetBtn');
const logout = document.getElementById('logoutBtn');

function showPanel(){
  gate.hidden = true;
  panel.hidden = false;
  fillForm();
}
function showGate(message = ''){
  gate.hidden = false;
  panel.hidden = true;
  gateError.hidden = !message;
  gateError.textContent = message;
}
async function unlockAdmin(){
  if (isLocked()) {
    showGate('Too many wrong attempts. Try again in a few minutes.');
    return;
  }
  const enteredHash = await sha256(gatePassword.value);
  if (enteredHash === ADMIN_PASSWORD_HASH) {
    clearLoginLock();
    sessionStorage.setItem('customPluginsAdminAuthed', 'true');
    showPanel();
  } else {
    registerBadLogin();
    showGate('Wrong password.');
  }
}
function fillForm(){
  const settings = loadSettings();
  Object.entries(settings).forEach(([key, value]) => {
    if (form.elements[key]) form.elements[key].value = value;
  });
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const current = loadSettings();
  Object.keys(DEFAULT_SETTINGS).forEach(key => {
    current[key] = cleanSetting(form.elements[key]?.value || '', key.toLowerCase().includes('price') ? 40 : 600);
  });
  saveSettings(current);
  saved.hidden = false;
  saved.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

reset.addEventListener('click', () => {
  localStorage.removeItem('customPluginsSettings');
  fillForm();
  saved.hidden = true;
});
logout.addEventListener('click', () => {
  sessionStorage.removeItem('customPluginsAdminAuthed');
  showGate('Admin locked.');
});
gateUnlock.addEventListener('click', unlockAdmin);
gatePassword.addEventListener('keydown', e => { if (e.key === 'Enter') unlockAdmin(); });

if (sessionStorage.getItem('customPluginsAdminAuthed') === 'true') showPanel();
else showGate();
