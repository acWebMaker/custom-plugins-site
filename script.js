
const ADMIN_PASSWORD_HASH = '1e2e09ae805ebb47ad0fd7b733201a54229018aced0a22a22634560344c7c119';
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MS = 10 * 60 * 1000;
const MAX_ORDER_LENGTH = 1200;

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
function cleanText(value, limit = MAX_ORDER_LENGTH){
  return String(value || '').replace(/[<>]/g, '').trim().slice(0, limit);
}
function containsDangerousInput(value){
  return /<script|javascript:|data:text\/html|onerror=|onload=/i.test(String(value || ''));
}

const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
navToggle.addEventListener('click', () => navLinks.classList.toggle('open'));

const reveals = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.12 });
reveals.forEach(el => observer.observe(el));

const pluginDetails = {
  'Factions': 'A competitive team system with claims, power, war rules, commands, permissions, and config options for SMP servers.',
  'Greek Gods': 'A themed powers plugin with god roles, passive effects, special abilities, balancing, cooldowns, and admin controls.',
  'JJK Remake': 'Anime-style mechanics with domains, cursed techniques, particles, ability timing, combat effects, and custom progression.',
  'Scrolls': 'Custom item scrolls that unlock abilities, trigger effects, create rare loot, and give your players collectible power items.',
  'Vaults': 'Secure player vaults with GUIs, ranks, permission support, economy hooks, and private storage features.',
  'SoulForge': 'A custom SMP system with artifacts, domains, passives, reveal mechanics, boss bars, particles, and unique server progression.'
};

const modal = document.getElementById('pluginModal');
const modalTitle = document.getElementById('modalTitle');
const modalText = document.getElementById('modalText');
document.querySelectorAll('[data-plugin]').forEach(btn => {
  btn.addEventListener('click', () => {
    const name = btn.dataset.plugin;
    modalTitle.textContent = name;
    modalText.textContent = pluginDetails[name];
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
  });
});
modal.querySelector('.modal-close').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
function closeModal(){ modal.classList.remove('show'); modal.setAttribute('aria-hidden','true'); }


// Package/order popup: shows Discord, email, and optional generated order message.
const contactModal = document.getElementById('contactModal');
const contactTitle = document.getElementById('contactTitle');
const contactText = document.getElementById('contactText');
const contactClose = document.querySelector('.contact-close');
const copyStatus = document.getElementById('copyStatus');
const generatedMessageWrap = document.getElementById('generatedMessageWrap');
const generatedMessage = document.getElementById('generatedMessage');
const copyOrderMessage = document.getElementById('copyOrderMessage');

function openContactModal(packageName, orderMessage = ''){
  contactTitle.textContent = `Order: ${packageName}`;
  copyStatus.hidden = true;

  if (orderMessage) {
    contactText.textContent = 'Copy this completed order message, then send it to me on Discord or email.';
    generatedMessageWrap.hidden = false;
    generatedMessage.value = orderMessage;
  } else {
    contactText.textContent = 'Message me with the package name, your Minecraft version, and what you want the plugin to do.';
    generatedMessageWrap.hidden = true;
    generatedMessage.value = '';
  }

  contactModal.classList.add('show');
  contactModal.setAttribute('aria-hidden', 'false');
}
function closeContactModal(){
  contactModal.classList.remove('show');
  contactModal.setAttribute('aria-hidden', 'true');
}
async function copyText(text){
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

document.querySelectorAll('.pay-btn').forEach(button => {
  button.addEventListener('click', () => openContactModal(button.dataset.package || 'Custom Plugin'));
});
contactClose.addEventListener('click', closeContactModal);
contactModal.addEventListener('click', e => { if (e.target === contactModal) closeContactModal(); });

document.querySelectorAll('[data-copy]').forEach(button => {
  button.addEventListener('click', async () => {
    const text = button.dataset.copy;
    const copied = await copyText(text);
    copyStatus.textContent = copied ? `Copied: ${text}` : `Copy this: ${text}`;
    copyStatus.hidden = false;
  });
});

copyOrderMessage.addEventListener('click', async () => {
  const text = generatedMessage.value;
  const copied = await copyText(text);
  copyStatus.textContent = copied ? 'Order message copied. Send it on Discord or email.' : 'Copy failed. Highlight the message and copy it manually.';
  copyStatus.hidden = false;
});

const form = document.getElementById('orderForm');
const output = document.getElementById('orderOutput');
form.addEventListener('submit', e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));

  if (data.website) return; // bot honeypot

  const rawValues = [data.name, data.discord, data.version, data.budget, data.idea];
  if (rawValues.some(containsDangerousInput)) {
    output.hidden = false;
    output.textContent = 'Please remove links, scripts, or unsafe characters from the form.';
    output.scrollIntoView({behavior:'smooth', block:'center'});
    return;
  }

  const name = cleanText(data.name, 80);
  const discord = cleanText(data.discord, 80);
  const version = cleanText(data.version, 40);
  const budget = cleanText(data.budget, 40);
  const idea = cleanText(data.idea, 900);

  const message = `MINECRAFT PLUGIN ORDER REQUEST

Name: ${name}
Discord: ${discord}
Minecraft Version: ${version}
Budget: ${budget}

Plugin Idea:
${idea}

I want a quote for this custom Minecraft plugin.`;

  output.hidden = false;
  output.innerHTML = '<strong>Order message generated.</strong><br>Use the popup to copy it and send it to me on Discord or email.';
  openContactModal('Custom Plugin Request', message);
});

// Editable site text/prices loaded from the hidden admin panel.
const defaultSiteSettings = {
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
const savedSettings = JSON.parse(localStorage.getItem('customPluginsSettings') || '{}');
const siteSettings = { ...defaultSiteSettings, ...savedSettings };
document.querySelectorAll('[data-setting]').forEach(el => {
  const key = el.dataset.setting;
  if (siteSettings[key]) el.textContent = siteSettings[key];
});
document.title = `${siteSettings.brandName} | Minecraft Plugin Commissions`;

// Hidden admin lock. Click the invisible bottom-left button or press Ctrl + Shift + A.
const adminSecret = document.getElementById('adminSecret');
const adminLock = document.getElementById('adminLock');
const adminClose = document.getElementById('adminClose');
const adminUnlock = document.getElementById('adminUnlock');
const adminPassword = document.getElementById('adminPassword');
const adminError = document.getElementById('adminError');

function openAdminLock(){
  adminLock.classList.add('show');
  adminLock.setAttribute('aria-hidden', 'false');
  adminPassword.focus();
}
function closeAdminLock(){
  adminLock.classList.remove('show');
  adminLock.setAttribute('aria-hidden', 'true');
  adminPassword.value = '';
  adminError.hidden = true;
}
async function tryAdminLogin(){
  if (isLocked()) {
    adminError.textContent = 'Too many wrong attempts. Try again in a few minutes.';
    adminError.hidden = false;
    return;
  }
  const enteredHash = await sha256(adminPassword.value);
  if (enteredHash === ADMIN_PASSWORD_HASH) {
    clearLoginLock();
    sessionStorage.setItem('customPluginsAdminAuthed', 'true');
    window.location.href = 'admin.html';
  } else {
    registerBadLogin();
    adminError.textContent = 'Wrong password.';
    adminError.hidden = false;
  }
}
adminSecret.addEventListener('click', openAdminLock);
adminClose.addEventListener('click', closeAdminLock);
adminUnlock.addEventListener('click', tryAdminLogin);
adminPassword.addEventListener('keydown', e => { if (e.key === 'Enter') tryAdminLogin(); });
document.addEventListener('keydown', e => {
  if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') openAdminLock();
  if (e.key === 'Escape' && adminLock.classList.contains('show')) closeAdminLock();
  if (e.key === 'Escape' && contactModal.classList.contains('show')) closeContactModal();
  if (e.key === 'Escape' && modal.classList.contains('show')) closeModal();
});
