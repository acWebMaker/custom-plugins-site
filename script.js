(() => {
  'use strict';

  const CONTACT = { discord: 'purple200pumps', email: 'fazecrow31@gmail.com' };
  const plugins = [
    { icon:'⚔️', name:'Factions', desc:'Claims, teams, power, wars, permissions, and server-ready faction logic.', tags:['Claims','Teams','War'] },
    { icon:'🏛️', name:'Greek Gods', desc:'God powers, blessings, cooldowns, and themed abilities for SMP gameplay.', tags:['Abilities','Cooldowns','Lore'] },
    { icon:'👊', name:'JJK Remake', desc:'Cursed techniques, domains, special moves, boss bars, and particles.', tags:['Domains','Particles','Combat'] },
    { icon:'📜', name:'Scrolls', desc:'Custom scroll items, right-click powers, crafting, rarity, and config control.', tags:['Items','Rarity','Config'] },
    { icon:'💰', name:'Vaults', desc:'Private vaults, storage menus, permissions, upgrades, and clean GUI systems.', tags:['GUI','Storage','Ranks'] },
    { icon:'🔥', name:'SoulForge', desc:'Artifacts, domains, reveal systems, passives, events, and SMP progression.', tags:['Artifacts','Events','Passives'] }
  ];
  const packages = [
    { name:'Starter Plugin', price:'$15+', desc:'Simple custom command, item, small ability, or utility plugin.', items:['1-2 features','Basic config','Setup help'], action:'Order Starter' },
    { name:'SMP System', price:'$45+', desc:'Full gameplay system for servers that want custom mechanics.', items:['Abilities or economy','Cooldowns and permissions','Config + commands','Bug fix pass'], action:'Order SMP System', popular:true },
    { name:'Full Custom Plugin', price:'$90+', desc:'Big plugin with multiple systems, GUIs, custom items, and server-specific gameplay.', items:['Multiple modules','Custom GUIs','Testing support','Priority build'], action:'Order Full Build' }
  ];
  const features = ['Custom Commands','Custom Items','Abilities','Economy','GUI Menus','Cooldowns','Permissions','Boss Bars','Particles','Domains','Factions','Vaults'];
  const words = ['SoulForge','TotemSMP','GreekGods','JJK Domains','Vault Core','Factions'];

  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const clean = (value) => String(value || '').replace(/[<>]/g, '').replace(/javascript:/gi, '').trim();

  function applyAdminContent(){
    try {
      const saved = JSON.parse(localStorage.getItem('customPluginsContent') || '{}');
      $$('[data-edit]').forEach(el => {
        const key = el.dataset.edit;
        if (saved[key]) el.textContent = saved[key];
      });
    } catch {}
  }

  function renderPlugins(){
    const grid = $('#pluginGrid');
    grid.innerHTML = plugins.map(p => `
      <article class="plugin-card reveal tilt-card">
        <div class="plugin-icon">${p.icon}</div>
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="tag-row">${p.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div>
      </article>`).join('');
  }

  function renderPrices(){
    const grid = $('#priceGrid');
    grid.innerHTML = packages.map(p => `
      <article class="price-card tilt-card reveal ${p.popular ? 'popular' : ''}">
        ${p.popular ? '<span class="badge">Most Popular</span>' : ''}
        <h3>${p.name}</h3>
        <div class="price">${p.price}</div>
        <p>${p.desc}</p>
        <ul>${p.items.map(i=>`<li>${i}</li>`).join('')}</ul>
        <button class="${p.popular ? 'primary-btn' : 'secondary-btn'} full" data-open-contact="${p.name}">${p.action}</button>
      </article>`).join('');
  }

  function renderFeatures(){
    $('#featurePicker').innerHTML = features.map(f => `<button type="button" class="feature" data-feature="${f}">${f}</button>`).join('');
  }

  function openModal(title, message='Send me your plugin idea and I’ll reply with price/time.', generated=''){
    $('#modalEyebrow').textContent = generated ? 'Generated order' : 'Order contact';
    $('#modalTitle').textContent = title || 'Contact me to order';
    $('#modalText').textContent = message;
    $('#discordContact').textContent = CONTACT.discord;
    $('#emailContact').textContent = CONTACT.email;
    $('#emailMeBtn').href = generated ? `mailto:${CONTACT.email}?subject=${encodeURIComponent('Minecraft Plugin Order')}&body=${encodeURIComponent(generated)}` : `mailto:${CONTACT.email}`;
    const box = $('#generatedMessage');
    const copyMsg = $('#copyMessageBtn');
    if(generated){ box.hidden = false; box.value = generated; copyMsg.hidden = false; } else { box.hidden = true; copyMsg.hidden = true; box.value=''; }
    $('#contactModal').classList.add('show');
  }

  function closeModal(){ $('#contactModal').classList.remove('show'); }
  async function copy(text){
    try { await navigator.clipboard.writeText(text); toast('Copied!'); }
    catch { toast('Copy failed — highlight and copy it manually.'); }
  }
  function toast(text){
    const t = $('#toast'); t.textContent = text; t.classList.add('show');
    setTimeout(()=>t.classList.remove('show'), 1900);
  }

  function initBuildLab(){
    const selected = new Set();
    const update = () => {
      const count = selected.size;
      const tier = count <= 2 ? 'Starter Plugin' : count <= 6 ? 'SMP System' : 'Full Custom Plugin';
      $('#buildTier').textContent = tier;
      $('#buildMeter').style.width = `${Math.min(100, 8 + count * 8)}%`;
      $('#buildSummary').textContent = count ? `Build idea: ${[...selected].join(', ')}. Recommended package: ${tier}.` : 'Select features to generate a plugin idea.';
    };
    $('#featurePicker').addEventListener('click', (e)=>{
      const btn = e.target.closest('.feature'); if(!btn) return;
      const f = btn.dataset.feature;
      btn.classList.toggle('active');
      btn.classList.contains('active') ? selected.add(f) : selected.delete(f);
      update();
    });
    $('#copyBuildIdea').addEventListener('click', ()=> copy($('#buildSummary').textContent));
  }

  function initOrderForm(){
    $('#orderForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      if (form.website && form.website.value) return;
      const name = clean($('#customerName').value);
      const discord = clean($('#discordName').value);
      const version = clean($('#mcVersion').value);
      const budget = clean($('#budget').value);
      const description = clean($('#pluginDescription').value);
      if(!name || !discord || !version || !budget || !description){ toast('Fill out every box first.'); return; }
      const msg = `Minecraft Plugin Order\n\nName: ${name}\nDiscord: ${discord}\nMinecraft Version: ${version}\nBudget: ${budget}\n\nPlugin Idea:\n${description}\n\nContact: ${CONTACT.discord} / ${CONTACT.email}`;
      openModal('Your order message is ready', 'Copy this message and send it to me on Discord or email.', msg);
    });
  }

  function initAdminAccess(){
    const ask = () => {
      const pass = prompt('Admin password:');
      if(pass === '400406') location.href = 'admin.html'; else if(pass !== null) alert('Wrong password.');
    };
    $('#secretAdmin').addEventListener('click', ask);
    document.addEventListener('keydown', (e)=>{ if(e.ctrlKey && e.shiftKey && e.key.toLowerCase()==='a') ask(); });
  }

  function initEffects(){
    const glow = $('#cursorGlow');
    document.addEventListener('pointermove', e => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; });
    const io = new IntersectionObserver(entries => entries.forEach(ent => { if(ent.isIntersecting) ent.target.classList.add('visible'); }), {threshold:.12});
    $$('.reveal').forEach(el => io.observe(el));
    document.addEventListener('pointermove', e => {
      $$('.tilt-card').forEach(card => {
        const r = card.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * 100;
        const y = ((e.clientY - r.top) / r.height) * 100;
        if(x>=0 && x<=100 && y>=0 && y<=100){ card.style.setProperty('--x', `${x}%`); card.style.setProperty('--y', `${y}%`); }
      });
    });
    let i=0; setInterval(()=>{ i=(i+1)%words.length; $('#typewriter').textContent = words[i]; }, 1600);
  }

  document.addEventListener('click', e => {
    const contact = e.target.closest('[data-open-contact]');
    if(contact) openModal(contact.dataset.openContact, `Message me to start a ${contact.dataset.openContact} build.`);
    if(e.target.matches('[data-close-modal]') || e.target.id === 'contactModal') closeModal();
  });
  document.addEventListener('keydown', e => { if(e.key === 'Escape') closeModal(); });
  $('#copyDiscordBtn').addEventListener('click', () => copy(CONTACT.discord));
  $('#copyMessageBtn').addEventListener('click', () => copy($('#generatedMessage').value));

  applyAdminContent(); renderPlugins(); renderPrices(); renderFeatures(); initBuildLab(); initOrderForm(); initAdminAccess(); initEffects();
})();
