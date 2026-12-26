// Shared interactions for Groupe SALAH refonte
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // Mobile menu
  const toggle = $('.menu-toggle');
  const navList = $('#main-nav');
  if (toggle && navList) toggle.addEventListener('click', () => navList.classList.toggle('open'));
  /* dropdown mobile */
  $$('.has-dd > .dd-toggle').forEach(btn => {
    btn.addEventListener('click', (e) => {
      if (window.innerWidth <= 1100) { e.preventDefault(); btn.parentElement.classList.toggle('open'); }
    });
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.has-dd')) $$('.has-dd.open').forEach(x=>x.classList.remove('open'));
  });


  // Scroll progress + header
  const progress = $('#scroll-progress');
  const header = $('#main-header');
  function onScroll() {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
    if (progress) progress.style.width = pct + '%';
    if (header) header.classList.toggle('scrolled', h.scrollTop > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Preloader (home only) - premium cinematic (fluid 4s)
  const pre = $('#preloader');
  if (pre) {
    const runPreloader = () => {
      const fillEl = $('#loader-fill');
      const pctEl = $('#loader-pct');
      const stage = $('#preloader-stage');
      const duration = 3200; // intro ~4s total
      const start = performance.now();
      function finish(){
        pre.classList.add('loaded');
        if (stage) stage.classList.add('burst');
        setTimeout(() => pre.classList.add('done'), 800);
      }
      function tick(now) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const percent = Math.round(eased * 100);
        if (fillEl) fillEl.style.width = percent + '%';
        if (pctEl) pctEl.textContent = percent + '%';
        if (p < 1) requestAnimationFrame(tick);
        else finish();
      }
      requestAnimationFrame(tick);
      setTimeout(()=>{ if(!pre.classList.contains('done')){ pre.classList.add('loaded','done'); } }, 5000);
    };
    if (document.readyState === 'complete') runPreloader();
    else window.addEventListener('load', runPreloader, {once:true});
  }

  // Hero canvas
  const canvas = $('#hero-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let pts = [], mouse = { x: null, y: null };
    function resize() {
      canvas.width = canvas.parentElement.offsetWidth;
      canvas.height = canvas.parentElement.offsetHeight;
      pts = Array.from({ length: 46 }, () => ({
        x: Math.random() * canvas.width, y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.45, vy: (Math.random() - 0.5) * 0.45
      }));
    }
    resize(); window.addEventListener('resize', resize);
    canvas.parentElement.addEventListener('mousemove', e => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    canvas.parentElement.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });
    function anim() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pts.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.fillStyle = 'rgba(200,162,82,.7)'; ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2); ctx.fill();
        for (let j = i + 1; j < pts.length; j++) { const d = Math.hypot(p.x - pts[j].x, p.y - pts[j].y); if (d < 130) { ctx.strokeStyle = `rgba(200,162,82,${(1 - d / 130) * 0.25})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke(); } }
        if (mouse.x !== null) { const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y); if (dm < 150) { ctx.strokeStyle = `rgba(229,196,120,${(1 - dm / 150) * 0.45})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); } }
      });
      requestAnimationFrame(anim);
    }
    anim();
  }

  // Tilt
  const tilt = $('#tilt-hero');
  if (tilt) {
    tilt.addEventListener('mousemove', e => { const r = tilt.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5; const y = (e.clientY - r.top) / r.height - 0.5; tilt.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`; });
    tilt.addEventListener('mouseleave', () => tilt.style.transform = 'rotateY(0) rotateX(0)');
  }

  // Spotlight
  $$('.spotlight-card').forEach(card => card.addEventListener('mousemove', e => { const r = card.getBoundingClientRect(); card.style.setProperty('--mx', `${e.clientX - r.left}px`); card.style.setProperty('--my', `${e.clientY - r.top}px`); }));

  // Reveal + counters
  const obs = new IntersectionObserver(entries => { entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('visible'); $$('.count', en.target).forEach(c => countUp(c, false)); $$('.count-dec', en.target).forEach(c => countUp(c, true)); } }); }, { threshold: 0.14 });
  $$('.reveal, .hero-facts').forEach(el => obs.observe(el));
  function countUp(el, isDec) {
    if (el.dataset.done) return; el.dataset.done = '1';
    const target = parseFloat(el.dataset.target); const start = performance.now();
    function step(now) { const p = Math.min((now - start) / 1100, 1); const val = target * (1 - Math.pow(1 - p, 3)); el.textContent = isDec ? val.toFixed(1) : Math.round(val); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }

  // Toast
  const toast = $('#toast');
  window.showToast = function (msg) { if (!toast) return; toast.textContent = msg; toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 2600); };

  // Poles
  const poles = {
    gaz: { title: 'SALAH GAZ — CO₂ Grade Alimentaire (99,9 %)', desc: "Créée en 2010, SALAH Gaz fabrique du CO₂ grade alimentaire destiné aux boissons gazeuses et aux stations de dessalement. L'unité utilise une combustion au gaz naturel pour garantir une grande pureté.", specs: ['Taux de pureté vérifié : 99,9 %', 'Flotte dédiée : 2 citernes de 25 T & 2 citernes de 10 T', "Projet d'extension : nouvelle unité 1 000 kg/heure", 'Livraison sur le territoire national'], img: 'https://groupesalah.com/wp-content/uploads/2017/05/groupe_salah_co2_alimentaire_01.jpg', link: 'salah-gaz.html' },
    plast: { title: 'SALAH PLAST — Emballage & Technologie IML', desc: "Créée en 2014, SALAH Plast fabrique des emballages plastiques neutres ou personnalisés IML pour les secteurs agroalimentaire, chimique, pétrochimique et pharmaceutique.", specs: ['Technologie IML (In Mold Labelling)', 'Seaux, pots & barquettes (superflit / superflex)', 'Jerrycans 5 L à 25 L (simple et empilable)', 'Investissement continu en nouveaux équipements'], img: 'https://groupesalah.com/wp-content/uploads/2017/05/groupe_salah_transformation_plastique_04.jpg', link: 'salah-plast.html' },
    cde: { title: 'C.D.E. — Comptoir Des Épices', desc: "Première filiale du groupe (lancée en 2006), C.D.E. est spécialisée dans la transformation, mouture et torréfaction agroalimentaire avec un contrôle rigoureux des matières premières et intrants.", specs: ['Pois chiches moulus (sélection qualité/maturité)', 'Arachides grillées (torréfaction maîtrisée)', 'Pop-corn Nour : salé ou caramélisé, plusieurs formats', 'Qualité et conformité des matières premières'], img: 'https://groupesalah.com/wp-content/uploads/2017/06/groupe_salah_filiale_agroalimentaire.jpg', link: 'comptoir-des-epices.html' }
  };
  window.selectPole = function (key) {
    $$('.pole-tab').forEach(b => b.classList.remove('active'));
    const tab = $('#ptab-' + key); if (tab) tab.classList.add('active');
    const p = poles[key]; const body = $('#pole-body'); if (!p || !body) return;
    body.innerHTML = `<div class="pole-content"><div>
      <h3 style="font-size:1.65rem;margin-bottom:12px;">${p.title}</h3>
      <p style="color:#cbd5e1;">${p.desc}</p>
      <div class="pole-specs">${p.specs.map(s => `<div class="pole-spec">${s}</div>`).join('')}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;"><a href="${p.link}" class="btn btn-gold">Voir la filiale →</a><a href="contact.html?pole=${key}" class="btn btn-ghost-light">Demander un devis</a></div>
    </div><div class="pole-visual"><img src="${p.img}" alt="${p.title}" loading="lazy"></div></div>`;
  };
  if ($('#pole-body')) window.selectPole('gaz');

  function loadManagedProducts(){
    try { const s = JSON.parse(localStorage.getItem('gs_products')||'null'); if(Array.isArray(s) && s.length) return s; } catch(e){}
    return null;
  }
  function loadManagedCategories(){
    try { const s = JSON.parse(localStorage.getItem('gs_categories')||'null'); if(Array.isArray(s) && s.length) return s; } catch(e){}
    return null;
  }
  // Products (real content from site)
  const defaultProducts = [
    { id: 'sg1', cat: 'gaz', pole: 'SALAH GAZ', ref: 'SG-CO2', name: 'CO₂ Grade Alimentaire (99,9 %)', desc: 'Pour boissons gazeuses et stations de dessalement. Combustion au gaz naturel, pureté garantie.', specs: 'Pureté 99,9 % · Livraison citernes 25 T & 10 T · Extension 1000 kg/h en cours', img: 'https://groupesalah.com/wp-content/uploads/2017/05/groupe_salah_co2_alimentaire_02.jpg' },
    { id: 'sp1', cat: 'plast', pole: 'SALAH PLAST', ref: 'SP-SEAU', name: 'Seaux Industriels (Neutres / IML)', desc: 'Pour conditionner et transporter produits alimentaires, pharmaceutiques et chimiques.', specs: 'Polypropylène · Option IML (In Mold Labelling) · Usage agro/chimie/pharma', img: 'https://groupesalah.com/wp-content/uploads/2019/02/07-800x420.jpg' },
    { id: 'sp2', cat: 'plast', pole: 'SALAH PLAST', ref: 'SP-JER', name: 'Jerrycans 5 L à 25 L', desc: 'Versions simple et empilable pour eau, antigel, savon et produits chimiques.', specs: 'Contenances 5 L à 25 L · Simple ou empilable · Résistance chimique', img: 'https://groupesalah.com/wp-content/uploads/2019/02/06-800x420.jpg' },
    { id: 'sp3', cat: 'plast', pole: 'SALAH PLAST', ref: 'SP-POT', name: 'Pots & Barquettes PP', desc: 'Formats circulaires ou rectangulaires avec fermetures superflit / superflex.', specs: 'Polypropylène transparent ou coloré · Margarine, fromage, halva, confiture', img: 'https://groupesalah.com/wp-content/uploads/2019/02/05-800x420.jpg' },
    { id: 'cde1', cat: 'agro', pole: 'C.D.E.', ref: 'CDE-PC', name: 'Pois Chiches Moulus', desc: 'Sélectionnés pour leur qualité, maturité et goût. Processus de mouture de dernière technologie.', specs: 'Transformation & mouture contrôlée · Matières premières sélectionnées', img: 'https://groupesalah.com/wp-content/uploads/2016/09/groupe_salah_production_agroalimentaire_pois_chiche.jpg' },
    { id: 'cde2', cat: 'agro', pole: 'C.D.E.', ref: 'CDE-SNK', name: 'Arachides Grillées & Pop-corn Nour', desc: 'Arachides torréfiées avec rigueur. Pop-corn Nour salé ou caramélisé en plusieurs formats.', specs: 'Torréfaction maîtrisée · Pop-corn Nour salé/caramélisé · Multi-formats', img: 'https://groupesalah.com/wp-content/uploads/2016/09/groupe_salah_agroalimentaire_pop_corn-1.jpg' }
  ];
  const products = loadManagedProducts() || defaultProducts;
  let quote = []; let compare = [];

  function renderProducts(cat) {
    const grid = $('#product-grid'); if (!grid) return;
    const list = cat === 'all' ? products : products.filter(p => p.cat === cat);
    grid.innerHTML = list.map(p => `
      <article class="product-card">
        <div>
          <div class="product-visual"><img src="${p.img}" alt="${p.name}" loading="lazy"><span class="badge-live">${p.pole}</span></div>
          <div class="product-meta"><span>${p.pole}</span><span>Réf. ${p.ref}</span></div>
          <h3>${p.name}</h3>
          <p>${p.desc}</p>
        </div>
        <div class="product-tools">
          <button class="icon-btn" onclick="openSpec('${p.id}')">Fiche</button>
          <button class="icon-btn" onclick="addCompare('${p.id}')">⚖️</button>
          <button class="btn btn-gold" style="flex:1;" onclick="addToQuote('${p.id}')">+ Devis</button>
        </div>
      </article>`).join('');
  }
  window.filterProducts = function (cat, btn) { $$('.filter-btn').forEach(b => b.classList.remove('active')); if (btn) btn.classList.add('active'); renderProducts(cat); };
  window.filterProductsByName = function (cat) { const btns = $$('.filter-btn'); const map = { all: 0, agro: 1, gaz: 2, plast: 3 }; window.filterProducts(cat, btns[map[cat]]); renderProducts(cat); const sec = $('#catalogue'); if (sec) sec.scrollIntoView({ behavior: 'smooth' }); };

  function updateQuoteUI() {
    const total = quote.reduce((s, x) => s + x.qty, 0);
    ['quote-count','quote-count-float'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = total; });
    const box = $('#drawer-items'); if (!box) return;
    box.innerHTML = quote.length ? quote.map((x, i) => `
      <div class="drawer-item"><div><strong>${x.name}</strong><div style="font-size:.75rem;color:var(--slate);">${x.pole}</div></div>
      <div class="qty-ctrl"><button onclick="chgQty(${i},-1)">-</button><span>${x.qty}</span><button onclick="chgQty(${i},1)">+</button></div></div>`).join('')
      : '<div style="color:var(--slate);font-size:.86rem;">Votre sélection est vide. Ajoutez des produits depuis le catalogue.</div>';
    // store for contact page
    try { localStorage.setItem('gs_quote', JSON.stringify(quote)); } catch(e){}
  }
  window.addToQuote = function (id) { const p = products.find(x => x.id === id); if (!p) return; const ex = quote.find(x => x.id === id); if (ex) ex.qty++; else quote.push({ ...p, qty: 1 }); updateQuoteUI(); showToast(`${p.name} ajouté au devis`); };
  window.chgQty = function (i, d) { quote[i].qty += d; if (quote[i].qty <= 0) quote.splice(i, 1); updateQuoteUI(); };
  window.toggleDrawer = function () { const d = $('#drawer'); if (d) d.classList.toggle('open'); };

  window.openSpec = function (id) { const p = products.find(x => x.id === id); if (!p) return; $('#modal-content').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;"><span class="section-tag" style="margin:0;">${p.pole} · Réf. ${p.ref}</span><button class="icon-btn" onclick="closeModal()">✕</button></div>
    <div style="border-radius:12px;overflow:hidden;margin-bottom:16px;aspect-ratio:16/9;background:#eef2f7;"><img src="${p.img}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;"></div>
    <h3 style="margin-bottom:10px;">${p.name}</h3><p style="color:var(--slate);margin-bottom:14px;">${p.desc}</p>
    <div class="cms-placeholder" style="margin-bottom:18px;"><strong>Spécifications :</strong> ${p.specs}</div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;"><button class="btn btn-gold" onclick="addToQuote('${p.id}'); closeModal();">Ajouter au devis →</button><a class="btn btn-outline" href="contact.html">Parler à un conseiller</a></div>`;
    $('#modal').classList.add('open'); };
  window.addCompare = function (id) { const p = products.find(x => x.id === id); if (!p) return; if (compare.some(x => x.id === id)) return showToast('Déjà dans le comparateur'); if (compare.length >= 3) compare.shift(); compare.push(p); const c = $('#compare-count'); if (c) c.textContent = compare.length; showToast(`${p.name} ajouté à la comparaison`); };
  window.openCompare = function () { $('#modal-content').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;"><h3>⚖️ Comparateur de solutions</h3><button class="icon-btn" onclick="closeModal()">✕</button></div>
    ${compare.length ? `<div style="display:grid;grid-template-columns:repeat(${compare.length},1fr);gap:12px;">${compare.map(c => `<div class="cms-placeholder"><img src="${c.img}" alt="${c.name}" style="width:100%;height:120px;object-fit:cover;border-radius:8px;margin-bottom:10px;"><strong>${c.name}</strong><br><small>${c.pole}</small><hr style="margin:8px 0;border:none;border-top:1px solid var(--border);">${c.specs}</div>`).join('')}</div>` : '<p style="color:var(--slate);">Cliquez sur ⚖️ sur les produits du catalogue pour les comparer côte à côte.</p>'}`;
    $('#modal').classList.add('open'); };
  window.closeModal = function () { const m = $('#modal'); if (m) m.classList.remove('open'); };

  // Restore quote
  try { const saved = JSON.parse(localStorage.getItem('gs_quote') || '[]'); if (Array.isArray(saved)) { quote = saved.filter(x => x && x.id); } } catch(e){}
  updateQuoteUI();
  // default products render
  if ($('#catalog-filters')) renderFilters();
  if ($('#product-grid')) renderProducts('all');

  // Contact page: prefill from query / quote
  const params = new URLSearchParams(location.search);
  const pole = params.get('pole');
  const poleSelect = $('#contact-pole');
  if (poleSelect && pole) {
    const map = { cde: 'Agroalimentaire (C.D.E.)', gaz: 'Gaz Industriel CO₂ (SALAH Gaz)', plast: 'Emballage Plastique & IML (SALAH Plast)' };
    if (map[pole]) poleSelect.value = map[pole];
  }
  const msg = $('#contact-message');
  function renderQuoteSummary(){}; function syncQuoteMessage(){}
  // summary handled above


  // ===== Configuration (admin/localStorage) =====
  const DEFAULT_CONFIG = {
    emailRouting: {
      'Agroalimentaire (C.D.E.)': 'contact@groupesalah.com',
      'Gaz Industriel CO₂ (SALAH Gaz)': 'contact@groupesalah.com',
      'Emballage Plastique & IML (SALAH Plast)': 'contact@groupesalah.com',
      'Informations générales': 'contact@groupesalah.com',
      'Candidature spontanée': 'contact@groupesalah.com',
      'Recrutement': 'contact@groupesalah.com',
      'default': 'contact@groupesalah.com'
    },
    whatsappPhones: [
      { label: 'Standard / Accueil', number: '', note: 'À confirmer par le propriétaire' },
      { label: 'Commercial / Devis', number: '', note: 'À confirmer par le propriétaire' }
    ]
  };
  function loadConfig(){
    try { const s = JSON.parse(localStorage.getItem('gs_config')||'{}'); return {
      emailRouting: Object.assign({}, DEFAULT_CONFIG.emailRouting, s.emailRouting||{}),
      whatsappPhones: Array.isArray(s.whatsappPhones) && s.whatsappPhones.length ? s.whatsappPhones : DEFAULT_CONFIG.whatsappPhones
    }; } catch(e){ return JSON.parse(JSON.stringify(DEFAULT_CONFIG)); }
  }
  const GS_CONFIG = loadConfig();
  const EMAIL_ROUTING = GS_CONFIG.emailRouting;
  function routeEmail(key){ return EMAIL_ROUTING[key] || EMAIL_ROUTING['Informations générales'] || EMAIL_ROUTING.default || 'contact@groupesalah.com'; }


  // WhatsApp widget (adapted from dental-ouest-whatsapp plugin)
  function initWhatsApp(){
    const wa = $('#wa-float'); if (wa) wa.style.display = 'none'; // legacy hidden
    const root = document.getElementById('gs-wa-root'); if(!root) return;
    const phones = (GS_CONFIG.whatsappPhones||[]).filter(p=>p && (p.number||p.label));
    root.innerHTML = `
      <button class="gs-wa-fab" id="gs-wa-fab" aria-label="WhatsApp" title="WhatsApp">
        <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3C9.373 3 4 8.149 4 14.5c0 2.046.61 4.021 1.77 5.74L4.6 27l6.95-1.84A12.5 12.5 0 0 0 16 26c6.627 0 12-5.149 12-11.5S22.627 3 16 3zm0 20.9c-1.58 0-3.126-.42-4.47-1.214l-.32-.186-4.124 1.09 1.1-3.93-.21-.333A8.73 8.73 0 0 1 6.5 14.5c0-4.962 4.262-9 9.5-9s9.5 4.038 9.5 9-4.262 9-9.5 9zm5.214-6.735c-.286-.14-1.693-.818-1.955-.912-.262-.093-.453-.14-.644.14-.19.28-.738.912-.905 1.1-.167.187-.333.21-.619.07-.286-.14-1.207-.436-2.299-1.39-.85-.743-1.424-1.66-1.59-1.94-.167-.28-.018-.432.125-.572.129-.126.286-.327.429-.49.143-.164.19-.28.286-.467.095-.187.048-.35-.024-.49-.072-.14-.644-1.52-.882-2.082-.232-.546-.468-.472-.644-.48l-.548-.01c-.19 0-.5.07-.762.35-.262.28-1 1.006-1 2.454 0 1.447 1.024 2.846 1.167 3.043.143.187 2.014 3.2 4.882 4.487.682.289 1.214.462 1.629.591.684.214 1.307.184 1.8.112.549-.08 1.693-.677 1.931-1.33.238-.654.238-1.215.167-1.331-.072-.117-.263-.187-.549-.327z"/></svg>
      </button>
      <div class="gs-wa-modal" id="gs-wa-modal" aria-hidden="true">
        <div class="gs-wa-card">
          <div class="gs-wa-head-wrap">
            <div class="gs-wa-head">
              <h3>Contacter Groupe SALAH</h3>
              <p>Choisissez un numéro WhatsApp. Les numéros sont configurables par l'administrateur.</p>
            </div>
            <button class="gs-wa-close" id="gs-wa-close" aria-label="Fermer">✕</button>
          </div>
          <div class="gs-wa-list">
            ${phones.map(p=>{
              const n=(p.number||'').replace(/[^0-9]/g,'');
              const href=n?`https://wa.me/${n}?text=${encodeURIComponent('Bonjour Groupe SALAH, je souhaite avoir des informations.')}`:'#';
              const note = p.note || (n?('+'+n):'Numéro à confirmer');
              const safeLabel = (p.label||'WhatsApp').replace(/</g,'&lt;');
              return `<a class="gs-wa-item" ${n?`href="${href}" target="_blank" rel="noopener"`:'href="contact.html"'} >
                <div class="gs-wa-item-ico"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3C9.373 3 4 8.149 4 14.5c0 2.046.61 4.021 1.77 5.74L4.6 27l6.95-1.84A12.5 12.5 0 0 0 16 26c6.627 0 12-5.149 12-11.5S22.627 3 16 3z"/></svg></div>
                <div><strong>${safeLabel}</strong><span>${note.replace(/</g,'&lt;')}</span></div>
              </a>`;
            }).join('') || '<div class="cart-summary-empty" style="padding:12px;">Numéros WhatsApp à confirmer par le propriétaire. Utilisez le formulaire de contact.</div>'}
          </div>
        </div>
      </div>`;
    const fab = document.getElementById('gs-wa-fab');
    const modal = document.getElementById('gs-wa-modal');
    const close = document.getElementById('gs-wa-close');
    if(fab && modal){
      fab.addEventListener('click', ()=> modal.classList.add('open'));
      modal.addEventListener('click', (e)=>{ if(e.target===modal) modal.classList.remove('open'); });
      if(close) close.addEventListener('click', ()=> modal.classList.remove('open'));
    }
  }
  initWhatsApp();

  function bindMailRouting() {
    $$('form[data-mail-route]').forEach(form => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const routeType = form.dataset.mailRoute;
        const poleVal = (fd.get('pole') || fd.get('categorie') || $('#contact-pole')?.value || '').toString().trim();
        const name = (fd.get('nom') || fd.get('name') || '').toString().trim();
        const email = (fd.get('email') || '').toString().trim();
        const phone = (fd.get('telephone') || fd.get('phone') || '').toString().trim();
        const subjectInput = (fd.get('sujet') || fd.get('subject') || '').toString().trim();
        const message = (fd.get('message') || $('#contact-message')?.value || '').toString().trim();
        const wilaya = (fd.get('wilaya') || '').toString().trim();

        let to = EMAIL_ROUTING.default;
        let subject = subjectInput;
        if (routeType === 'career') {
          to = routeEmail('Recrutement');
          const poste = (fd.get('poste') || 'Candidature').toString().trim();
          subject = `[Candidature] ${poste} - ${name}`;
        } else {
          to = routeEmail(poleVal || 'Informations g?n?rales');
          subject = subjectInput || `[Site Web] Demande ${poleVal || "d'information"} - ${name}`;
        }

        const bodyLines = [
          `Nom / Soci?t?: ${name}`,
          `Email: ${email}`,
          `T?l?phone: ${phone}`,
          wilaya ? `Wilaya: ${wilaya}` : null,
          poleVal ? `P?le / Cat?gorie: ${poleVal}` : null,
          '',
          'Message:',
          message || '(Aucun message)',
          '',
          '---',
          'Envoy? depuis le site web Groupe SALAH (routage email automatique).'
        ].filter(v => v !== null);

        const mailto = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
        showToast(`Routage vers ${to}?`);
        window.location.href = mailto;
      });
    });
  }
  bindMailRouting();

  // Futuristic scanline on media cards
  $$('.product-visual, .image-card .img-wrap, .news-card .img-wrap, .pole-visual').forEach(el => {
    if (!el.querySelector('.fx-scan')) { const d = document.createElement('div'); d.className = 'fx-scan'; el.appendChild(d); }
  });
  // Lang (professional FR/AR/EN)
  const i18n = {
    fr: {
      nav_filiales:'Filiales', nav_groupe:'Le Groupe', nav_actu:'Actualités', nav_carrieres:'Carrières', nav_contact:'Contact', cta_devis:'Demander un devis',
      hero_badge:'Groupe Industriel Algérien · Oran', hero_title:"L’excellence industrielle <span>multi-filières</span> au cœur de l’Algérie.",
      hero_desc:"Depuis 2006, le Groupe SALAH accompagne les industriels et distributeurs à travers trois pôles complémentaires : agroalimentaire (C.D.E.), gaz industriels (SALAH Gaz) et emballage plastique haute technicité (SALAH Plast).",
      hero_btn1:'Explorer le catalogue →', hero_btn2:'Découvrir nos filiales',
      // CDE
      cde_eyebrow:'Filiale 01 — Agroalimentaire', cde_title:"C.D.E. — L'art de la transformation agroalimentaire",
      cde_hero:"Depuis 2006, Comptoir Des Épices transforme des matières premières sélectionnées en produits fiables, savoureux et réguliers, conçus pour les exigences du marché algérien.",
      cde_about_tag:'À propos de C.D.E.', cde_about_h:'Le savoir-faire qui fait la différence',
      cde_about_p1:"Filiale fondatrice du Groupe SALAH, C.D.E. (Comptoir Des Épices) s'est imposée comme une référence de la production agroalimentaire à Oran. Chaque recette commence par une sélection rigoureuse des matières premières et des intrants.",
      cde_about_p2:"De la mouture à la torréfaction, nos procédés sont maîtrisés pour garantir une qualité constante, un goût authentique et une conformité irréprochable — lot après lot.",
      cde_kpi1:'Année de lancement, première filiale du groupe', cde_kpi2:'Des produits pensés pour les professionnels et la distribution',
      cde_prod_tag:'Nos produits', cde_prod_h:'Une gamme conçue pour la qualité', cde_prod_p:'Des produits agroalimentaires transformés avec précision pour répondre aux attentes des professionnels et des consommateurs.',
      cde_p1_t:'Pois chiches moulus', cde_p1_d:'Sélectionnés pour leur maturité et leur saveur, nos pois chiches sont transformés par un procédé de mouture moderne pour obtenir une poudre fine, homogène et de haute qualité.',
      cde_p2_t:'Arachides grillées', cde_p2_d:"Chaque étape de torréfaction est suivie avec rigueur afin d'offrir une texture croquante, un goût maîtrisé et une qualité constante à nos clients.",
      cde_p3_t:'Pop-corn « Nour »', cde_p3_d:'Le produit plaisir de notre gamme : salé ou caramélisé, disponible en plusieurs formats pour satisfaire tous les moments de consommation.',
      cde_cta:'Demander une offre C.D.E. →', cde_gal_tag:'Galerie', cde_gal_h:'La production en images',
      // GAZ
      gaz_eyebrow:'Filiale 02 — Gaz industriel', gaz_title:'SALAH GAZ — La pureté au service de la performance',
      gaz_hero:"Producteur de CO₂ grade alimentaire, SALAH GAZ sécurise l'approvisionnement des industriels avec un gaz de haute pureté, une logistique maîtrisée et une couverture nationale.",
      gaz_about_tag:'À propos de SALAH GAZ', gaz_about_h:'Une référence en CO₂ alimentaire',
      gaz_about_p1:"Depuis 2010, SALAH GAZ produit du dioxyde de carbone (CO₂) grade alimentaire destiné aux acteurs des boissons gazeuses ainsi qu’aux stations de dessalement.",
      gaz_about_p2:"Notre unité s’appuie sur une technologie de combustion au gaz naturel, garantissant un produit fini d’une pureté de <strong>99,9 %</strong>, conforme aux exigences des applications alimentaires.",
      gaz_about_p3:"Pour assurer la continuité de service, nous exploitons une flotte dédiée de <strong>2 citernes de 25 tonnes</strong> et <strong>2 citernes de 10 tonnes</strong>, capable de livrer nos clients sur l’ensemble du territoire national.",
      gaz_cta:'Demander une offre CO₂ →', gaz_kpi_tag:'Chiffres clés', gaz_kpi_h:'La capacité industrielle, avec la fiabilité en plus',
      gaz_k1:'Pureté CO₂ grade alimentaire', gaz_k2:'Flotte de citernes dédiée', gaz_k3:'Année de création', gaz_k4:'Extension en cours de réalisation',
      gaz_app_tag:'Applications', gaz_app_h:'Des solutions adaptées à vos usages',
      gaz_app_1:'<strong>Boissons gazeuses :</strong> CO₂ alimentaire pour une carbonatation stable et de qualité.',
      gaz_app_2:'<strong>Stations de dessalement :</strong> gaz fiable pour les besoins de traitement des eaux.',
      gaz_app_3:'<strong>Industries agroalimentaires :</strong> approvisionnement sécurisé, régulier et contrôlé.',
      gaz_project:'<strong>Projet en cours :</strong> extension de l’usine avec une nouvelle unité de production d’une capacité de 1000 kg/heure.',
      gaz_log_tag:'Logistique', gaz_log_h:'Livraison nationale, engagement de service', gaz_log_p:"Notre flotte dédiée garantit des livraisons fiables et réactives sur l’ensemble du territoire national, avec des capacités adaptées aux contraintes de chaque site industriel.",
      gaz_gal_tag:'Galerie', gaz_gal_h:'Installations & production',
      // PLAST
      plast_eyebrow:'Filiale 03 — Transformation plastique', plast_title:"SALAH PLAST — L’emballage qui valorise votre produit",
      plast_hero:"Des solutions d’emballage plastique conçues pour la performance industrielle, la sécurité des produits et l’impact en rayon — avec la technologie IML.",
      plast_about_tag:'À propos de SALAH PLAST', plast_about_h:'Innovation, précision, fiabilité',
      plast_about_p1:"Créée en 2014, SALAH PLAST conçoit et fabrique des emballages plastiques destinés aux professionnels des secteurs agroalimentaire, chimique, pétrochimique et pharmaceutique.",
      plast_about_p2:"Grâce à des technologies de pointe comme l’<strong>IML (In Mold Labelling)</strong>, nous proposons des emballages neutres ou personnalisés qui allient robustesse, hygiène et finition premium — tout en investissant continuellement dans de nouveaux équipements.",
      plast_cta:"Demander une offre emballage →", plast_prod_tag:'Nos produits', plast_prod_h:'Une gamme d’emballages pensée pour vos métiers', plast_prod_p:'Des formats fiables, pratiques et personnalisables pour protéger, transporter et mettre en valeur vos produits.',
      plast_p1_t:'Seaux', plast_p1_d:"Idéals pour le conditionnement et le transport de produits alimentaires, pharmaceutiques ou chimiques, avec options neutres ou IML.",
      plast_p2_t:'Pots', plast_p2_d:"Fabriqués en polypropylène (transparent ou coloré), format circulaire avec fermetures superflit et superflex pour un usage sûr et pratique.",
      plast_p3_t:'Jerrycans', plast_p3_d:"Gamme de 5 à 25 litres (simple ou empilable) pour conditionner en toute sécurité eau, antigel, savon et produits chimiques.",
      plast_p4_t:'Barquettes', plast_p4_d:"Conçues pour le conditionnement alimentaire, en formats circulaires ou rectangulaires, adaptées à divers usages industriels.",
      plast_iml_tag:'Technologie IML', plast_iml_h:"In Mold Labelling : la finition premium intégrée",
      plast_iml_p:"L’IML intègre l’étiquette directement dans le moule lors de l’injection. Le résultat : un emballage plus durable, plus propre visuellement et plus valorisant pour votre marque.",
      plast_iml_1:"Rendu visuel premium qui renforce l’image de marque.", plast_iml_2:"Étiquette intégrée, résistante à l’humidité et aux manipulations.", plast_iml_3:"Solution idéale pour les emballages alimentaires et industriels.", plast_iml_4:"Production neutre ou personnalisée selon vos spécifications."
    },
    ar: {
      nav_filiales:'فروعنا', nav_groupe:'المجموعة', nav_actu:'آخر الأخبار', nav_carrieres:'الوظائف', nav_contact:'تواصل معنا', cta_devis:'طلب عرض سعر',
      hero_badge:'مجموعة صناعية جزائرية · وهران', hero_title:'تميّز صناعي <span>متعدّد القطاعات</span> في صميم الجزائر.',
      hero_desc:'منذ عام 2006، ترافق مجموعة صلاح الصناعيين والموزّعين عبر ثلاثة أقطاب متكاملة: الصناعات الغذائية (C.D.E.)، والغازات الصناعية (SALAH Gaz)، والتغليف البلاستيكي عالي الدقة (SALAH Plast).',
      hero_btn1:'استعرض الكتالوج ←', hero_btn2:'اكتشف فروعنا',
      cde_eyebrow:'الفرع 01 — الصناعات الغذائية', cde_title:'C.D.E. — فنّ التحويل الغذائي بإتقان',
      cde_hero:'منذ عام 2006، يحوّل Comptoir Des Épices مواد أولية منتقاة بعناية إلى منتجات موثوقة ولذيذة وثابتة الجودة، مصمّمة لتلبية متطلبات السوق الجزائرية.',
      cde_about_tag:'حول C.D.E.', cde_about_h:'خبرة تصنع الفارق',
      cde_about_p1:'باعتبارها الفرع المؤسِّس لمجموعة صلاح، رسّخت C.D.E. (Comptoir Des Épices) مكانتها كمرجع في الإنتاج agroalimentaire بوهران. تبدأ كل وصفة باختيار دقيق للمواد الأولية والمدخلات.',
      cde_about_p2:'من الطحن إلى التحميص، نتحكم في عملياتنا لضمان جودة ثابتة، ومذاق أصيل، ومطابقة تامة — دفعة بعد دفعة.',
      cde_kpi1:'سنة الانطلاق، أول فرع في المجموعة', cde_kpi2:'منتجات مصمّمة للمحترفين والتوزيع',
      cde_prod_tag:'منتجاتنا', cde_prod_h:'تشكيلة مصمّمة للجودة', cde_prod_p:'منتجات غذائية محوّلة بدقة لتلبية توقعات المحترفين والمستهلكين.',
      cde_p1_t:'حمص مطحون', cde_p1_d:'نختار الحمص بعناية وفق النضج والمذاق، ثم نطحنه بتقنية حديثة للحصول على مسحوق ناعم ومتجانس وعالي الجودة.',
      cde_p2_t:'فول سوداني محمّص', cde_p2_d:'نراقب كل مرحلة من التحميص بدقة لنقدّم لعملائنا قرمشة مثالية ومذاقاً متوازناً وجودة ثابتة.',
      cde_p3_t:'فشار « Nour »', cde_p3_d:'المنتج الممتع ضمن تشكيلتنا: مالح أو مكرمل، متوفر بعدة أحجام ليناسب كل لحظات الاستهلاك.',
      cde_cta:'اطلب عرض سعر من C.D.E. ←', cde_gal_tag:'المعرض', cde_gal_h:'الإنتاج في صور',
      gaz_eyebrow:'الفرع 02 — الغازات الصناعية', gaz_title:'SALAH GAZ — نقاء يصنع الأداء',
      gaz_hero:'بصفتها منتجاً لغاز CO₂ الغذائي، تؤمّن SALAH GAZ تموين الصناعيين بغاز عالي النقاء، ولوجستيك محكمة، وتغطية وطنية.',
      gaz_about_tag:'حول SALAH GAZ', gaz_about_h:'مرجع في CO₂ الغذائي',
      gaz_about_p1:'منذ عام 2010، تنتج SALAH GAZ غاز ثاني أكسيد الكربون (CO₂) ذو الدرجة الغذائية الموجّه لمصنّعي المشروبات الغازية ومحطات تحلية المياه.',
      gaz_about_p2:'تعتمد وحدتنا على تقنية الاحتراق بالغاز الطبيعي، ما يضمن منتجاً نهائياً بنقاوة <strong>99,9%</strong> مطابق لمتطلبات الاستخدام الغذائي.',
      gaz_about_p3:'ولضمان استمرارية الخدمة، نوظّف أسطولاً مخصصاً يتكوّن من <strong>صهريجين سعة 25 طن</strong> و<strong>صهريجين سعة 10 أطنان</strong> لتزويد عملائنا عبر كامل التراب الوطني.',
      gaz_cta:'اطلب عرض سعر لغاز CO₂ ←', gaz_kpi_tag:'أرقام رئيسية', gaz_kpi_h:'قدرة صناعية مدعومة بالموثوقية',
      gaz_k1:'نقاوة CO₂ غذائي', gaz_k2:'أسطول صهاريج مخصص', gaz_k3:'سنة التأسيس', gaz_k4:'توسعة قيد الإنجاز',
      gaz_app_tag:'مجالات الاستخدام', gaz_app_h:'حلول ملائمة لاحتياجاتكم',
      gaz_app_1:'<strong>المشروبات الغازية:</strong> CO₂ غذائي لكربنة مستقرة وعالية الجودة.',
      gaz_app_2:'<strong>محطات تحلية المياه:</strong> غاز موثوق لاحتياجات معالجة المياه.',
      gaz_app_3:'<strong>الصناعات الغذائية:</strong> تموين آمن ومنتظم ومراقَب.',
      gaz_project:'<strong>مشروع جارٍ:</strong> توسيع المصنع بوحدة إنتاج جديدة بطاقة 1000 كغ/ساعة.',
      gaz_log_tag:'اللوجستيك', gaz_log_h:'توصيل وطني والتزام بالخدمة', gaz_log_p:'يضمن أسطولنا المخصص توصيلاً موثوقاً وسريع الاستجابة عبر كامل التراب الوطني، مع قدرات تلائم احتياجات كل موقع صناعي.',
      gaz_gal_tag:'المعرض', gaz_gal_h:'المنشآت والإنتاج',
      plast_eyebrow:'الفرع 03 — تحويل البلاستيك', plast_title:'SALAH PLAST — تغليف يُبرز قيمة منتجكم',
      plast_hero:'حلول تغليف بلاستيكي مصمّمة للأداء الصناعي، وسلامة المنتج، والحضور المميز — بتقنية IML.',
      plast_about_tag:'حول SALAH PLAST', plast_about_h:'ابتكار، دقة، وموثوقية',
      plast_about_p1:'تأسست SALAH PLAST سنة 2014، وهي متخصصة في تصميم وتصنيع العبوات البلاستيكية الموجّهة للمحترفين في قطاعات الصناعات الغذائية، والكيمياء، والبتروكيمياء، والصيدلة.',
      plast_about_p2:'بفضل تقنيات متقدمة مثل <strong>IML (الوسم داخل القالب)</strong>، نقدّم عبوات حيادية أو مخصّصة تجمع بين المتانة والنظافة والتشطيب الراقي — مع استمرار الاستثمار في معدات جديدة.',
      plast_cta:'اطلب عرض سعر للتغليف ←', plast_prod_tag:'منتجاتنا', plast_prod_h:'تشكيلة تغليف تلائم مهنتكم', plast_prod_p:'أشكال موثوقة وعملية وقابلة للتخصيص لحماية منتجاتكم ونقلها وإبرازها.',
      plast_p1_t:'دلـاء', plast_p1_d:'مثالية لتعبئة ونقل المنتجات الغذائية والصيدلانية والكيميائية، بخيارات حيادية أو بتقنية IML.',
      plast_p2_t:'أوانٍ (Pots)', plast_p2_d:'مصنوعة من البولي بروبيلين (شفاف أو ملوّن) بشكل دائري مع إغلاقات superflit وsuperflex لاستخدام آمن وعملي.',
      plast_p3_t:'جراريد (Jerrycans)', plast_p3_d:'تشكيلة من 5 إلى 25 لتراً (عادي أو قابل للتكديس) لتعبئة المياه ومضاد التجمد والصابون والمواد الكيميائية بأمان.',
      plast_p4_t:'علب (Barquettes)', plast_p4_d:'مصمّمة للتعبئة الغذائية، بأشكال دائرية أو مستطيلة تناسب مختلف الاستخدامات الصناعية.',
      plast_iml_tag:'تقنية IML', plast_iml_h:'الوسم داخل القالب: تشطيب راقٍ مدمج',
      plast_iml_p:'تقنية IML تدمج الملصق داخل القالب أثناء الحقن، لتمنح عبوة أكثر متانة ونظافة وجاذبية تعزز صورة علامتكم.',
      plast_iml_1:'مظهر بصري راقٍ يعزز صورة العلامة.', plast_iml_2:'ملصق مدمج مقاوم للرطوبة والمناولة.', plast_iml_3:'حل مثالي للعبوات الغذائية والصناعية.', plast_iml_4:'إنتاج حيادي أو مخصّص حسب مواصفاتكم.'
    },
    en: {
      nav_filiales:'Subsidiaries', nav_groupe:'The Group', nav_actu:'News', nav_carrieres:'Careers', nav_contact:'Contact', cta_devis:'Request a Quote',
      hero_badge:'Algerian Industrial Group · Oran', hero_title:'Multi-sector industrial <span>excellence</span> at the heart of Algeria.',
      hero_desc:'Since 2006, Groupe SALAH has supported manufacturers and distributors through three complementary divisions: agri-food (C.D.E.), industrial gases (SALAH Gaz), and high-precision plastic packaging (SALAH Plast).',
      hero_btn1:'Explore the catalog →', hero_btn2:'Discover our subsidiaries',
      cde_eyebrow:'Division 01 — Agri-food', cde_title:'C.D.E. — The craft of agri-food processing',
      cde_hero:'Since 2006, Comptoir Des Épices has transformed carefully selected raw materials into reliable, flavorful, and consistent products designed to meet the demands of the Algerian market.',
      cde_about_tag:'About C.D.E.', cde_about_h:'Expertise that makes the difference',
      cde_about_p1:'As the founding subsidiary of Groupe SALAH, C.D.E. (Comptoir Des Épices) has become a benchmark in agri-food production in Oran. Every recipe begins with a rigorous selection of raw materials and inputs.',
      cde_about_p2:'From grinding to roasting, our processes are mastered to ensure consistent quality, authentic taste, and flawless compliance — batch after batch.',
      cde_kpi1:'Year founded, the group’s first subsidiary', cde_kpi2:'Products designed for professionals and distribution',
      cde_prod_tag:'Our products', cde_prod_h:'A range built for quality', cde_prod_p:'Precisely processed agri-food products that meet the expectations of professionals and consumers alike.',
      cde_p1_t:'Ground chickpeas', cde_p1_d:'Selected for their maturity and flavor, our chickpeas are processed using modern grinding methods to deliver a fine, consistent, high-quality powder.',
      cde_p2_t:'Roasted peanuts', cde_p2_d:'Every roasting stage is carefully controlled to deliver a crisp texture, balanced taste, and consistent quality to our customers.',
      cde_p3_t:'“Nour” Popcorn', cde_p3_d:'The feel-good product in our range: salted or caramelized, available in multiple formats for every snacking moment.',
      cde_cta:'Request a C.D.E. quote →', cde_gal_tag:'Gallery', cde_gal_h:'Production in pictures',
      gaz_eyebrow:'Division 02 — Industrial gases', gaz_title:'SALAH GAZ — Purity that powers performance',
      gaz_hero:'As a producer of food-grade CO₂, SALAH GAZ secures industrial supply with high-purity gas, controlled logistics, and nationwide coverage.',
      gaz_about_tag:'About SALAH GAZ', gaz_about_h:'A trusted reference in food-grade CO₂',
      gaz_about_p1:'Since 2010, SALAH GAZ has produced food-grade carbon dioxide (CO₂) for soft-drink manufacturers and desalination plants.',
      gaz_about_p2:'Our facility relies on natural-gas combustion technology, ensuring a finished product with <strong>99.9% purity</strong> that meets food-application requirements.',
      gaz_about_p3:'To ensure service continuity, we operate a dedicated fleet of <strong>two 25-ton tankers</strong> and <strong>two 10-ton tankers</strong>, delivering to customers across Algeria.',
      gaz_cta:'Request a CO₂ quote →', gaz_kpi_tag:'Key figures', gaz_kpi_h:'Industrial capacity, backed by reliability',
      gaz_k1:'Food-grade CO₂ purity', gaz_k2:'Dedicated tanker fleet', gaz_k3:'Year founded', gaz_k4:'Expansion in progress',
      gaz_app_tag:'Applications', gaz_app_h:'Solutions tailored to your needs',
      gaz_app_1:'<strong>Soft drinks:</strong> food-grade CO₂ for stable, high-quality carbonation.',
      gaz_app_2:'<strong>Desalination plants:</strong> reliable gas for water treatment needs.',
      gaz_app_3:'<strong>Agri-food industries:</strong> secure, regular, and controlled supply.',
      gaz_project:'<strong>Ongoing project:</strong> plant expansion with a new production unit with a capacity of 1,000 kg/hour.',
      gaz_log_tag:'Logistics', gaz_log_h:'Nationwide delivery, service commitment', gaz_log_p:'Our dedicated fleet ensures reliable, responsive deliveries across Algeria, with capacities adapted to each industrial site’s constraints.',
      gaz_gal_tag:'Gallery', gaz_gal_h:'Facilities & production',
      plast_eyebrow:'Division 03 — Plastic processing', plast_title:'SALAH PLAST — Packaging that elevates your product',
      plast_hero:'Plastic packaging solutions designed for industrial performance, product safety, and shelf impact — powered by IML technology.',
      plast_about_tag:'About SALAH PLAST', plast_about_h:'Innovation, precision, reliability',
      plast_about_p1:'Founded in 2014, SALAH PLAST designs and manufactures plastic packaging for professionals in the agri-food, chemical, petrochemical, and pharmaceutical sectors.',
      plast_about_p2:'Using advanced technologies such as <strong>IML (In-Mold Labeling)</strong>, we deliver neutral or customized packaging that combines durability, hygiene, and a premium finish — while continuously investing in new equipment.',
      plast_cta:'Request a packaging quote →', plast_prod_tag:'Our products', plast_prod_h:'A packaging range built for your business', plast_prod_p:'Reliable, practical, and customizable formats to protect, transport, and showcase your products.',
      plast_p1_t:'Pails', plast_p1_d:'Ideal for packaging and transporting food, pharmaceutical, or chemical products, available in neutral or IML options.',
      plast_p2_t:'Pots', plast_p2_d:'Made of polypropylene (transparent or colored), round format with superflit and superflex closures for safe, practical use.',
      plast_p3_t:'Jerrycans', plast_p3_d:'Range from 5 to 25 liters (standard or stackable) for safely packaging water, antifreeze, soap, and chemicals.',
      plast_p4_t:'Trays', plast_p4_d:'Designed for food packaging, in round or rectangular formats suited to various industrial uses.',
      plast_iml_tag:'IML Technology', plast_iml_h:'In-Mold Labeling: premium finish built in',
      plast_iml_p:'IML integrates the label directly into the mold during injection. The result: packaging that is more durable, visually cleaner, and more valuable for your brand.',
      plast_iml_1:'Premium visual finish that strengthens brand image.', plast_iml_2:'Integrated label resistant to moisture and handling.', plast_iml_3:'Ideal for food and industrial packaging.', plast_iml_4:'Neutral or customized production to your specifications.'
    }
  };


  // Extra translations (common pages)
  Object.assign(i18n.fr, {
    drawer_title:'Ma demande de devis', drawer_cta:'Valider ma demande →', drawer_sub:'Sélectionnez des produits puis envoyez votre demande.',
    foot_about:"Groupe industriel algérien basé à Oran : agroalimentaire (C.D.E.), gaz industriels (SALAH Gaz) et emballage plastique (SALAH Plast).",
    foot_about_short:'Groupe industriel algérien basé à Oran.', foot_group:'Le Groupe', foot_solutions:'Solutions', foot_contact:'Contact', foot_filiales:'Filiales',
    foot_pres:'Présentation & Gouvernance', foot_3f:'Nos 3 filiales', foot_news:'Actualités', foot_jobs:'Carrières', foot_pres2:'Présentation', foot_filiales_link:'Filiales', foot_quote:'Demander un devis',
    foot_hours:'Dimanche – Jeudi : 08h30 – 16h30', foot_hours2:'Dim–Jeu : 08h30–16h30',
    idx_poles_tag:'Nos pôles industriels', idx_poles_h:'Un groupe, trois filiales spécialisées', idx_poles_p:"Une synergie industrielle basée à Oran, au service des professionnels de l'agroalimentaire, des boissons, de la chimie et de la distribution.",
    idx_focus_tag:'Focus filiale', idx_focus_h:'Des capacités industrielles complémentaires', idx_focus_p:"Du produit alimentaire au gaz CO₂, jusqu’à l’emballage : une chaîne de valeur cohérente pour les professionnels.",
    idx_cat_tag:'Catalogue B2B & solutions', idx_cat_h:'Produits & solutions du Groupe', idx_cat_p:'Consultez les références issues de nos filiales, comparez-les et ajoutez-les à votre demande de devis.',
    idx_steps_tag:'Parcours partenaire B2B', idx_steps_h:'De votre besoin à la livraison industrielle', idx_steps_p:'Un parcours simple pour les industriels, distributeurs et donneurs d’ordre.',
    idx_s1_h:'Sélectionnez vos références', idx_s1_p:'Parcourez les solutions de nos 3 filiales, comparez les formats et constituez votre demande.',
    idx_s2_h:'Précisez votre besoin', idx_s2_p:'Indiquez volumes, conditionnements, wilaya et pôle concerné. Votre demande est orientée vers la bonne équipe.',
    idx_s3_h:'Recevez une offre adaptée', idx_s3_p:'Nos équipes vous recontactent avec une proposition commerciale et une organisation logistique depuis Oran.',
    idx_gov_tag:'Gouvernance & Vision', idx_gov_h:'Mot du Président Directeur Général', idx_qual_tag:'Qualité & Engagements', idx_qual_h:'Une exigence industrielle au quotidien',
    idx_news_tag:'Actualité du groupe', idx_news_h:'Dernières nouvelles & événements', idx_contact_tag:'Contact & implantations',
    idx_contact_h:'Vous cherchez un partenaire industriel de premier degré ?', idx_contact_p:"Notre équipe répond aux demandes de devis, d’approvisionnement et de partenariat B2B.",
    idx_form_tag:'Demande rapide', idx_form_h:'Demander un devis',
    ct_eyebrow:'Contact & devis', ct_h1:'Contactez-nous', ct_hero:"Une question, un besoin d’approvisionnement ou une demande de devis ? Nos équipes vous répondent rapidement.",
    ct_info_tag:'Coordonnées', ct_info_h:'Parlons de votre projet', ct_addr:'Adresse', ct_email:'Email', ct_hours:'Horaires', ct_poles:'Pôles concernés',
    ct_form_tag:'Formulaire', ct_form_h:'Laissez-nous vos coordonnées', ct_form_p:'Et nous reviendrons vers vous.',
    car_eyebrow:'Rejoignez-nous', car_h1:'Carrières chez Groupe SALAH', car_jobs_tag:"Offres d'emploi", car_jobs_h:'Postes ouverts', car_sp_tag:'Candidature spontanée', car_sp_h:'Envoyez votre candidature',
    act_eyebrow:'Vie du groupe', act_h1:'Actualité du Groupe', act_hero:'Expositions, nouveautés, visites et moments forts du Groupe SALAH et de ses filiales.',
    grp_eyebrow:'Présentation', grp_h1:'Le Groupe SALAH', grp_pdg_tag:'Mot du PDG', grp_vision_h:'Vision & engagement', grp_lead_tag:'Nos dirigeants', grp_lead_h:'Une gouvernance engagée',
    fil_eyebrow:'3 filiales industrielles', fil_h1:'Nos Filiales', fil_hero:"Trois pôles complémentaires pour répondre aux besoins des industriels : agroalimentaire, gaz CO₂ grade alimentaire et emballage plastique."
  });
  Object.assign(i18n.ar, {
    drawer_title:'طلب عرض السعر', drawer_cta:'تأكيد الطلب ←', drawer_sub:'اختر المنتجات ثم أرسل طلبك.',
    foot_about:'مجموعة صناعية جزائرية مقرها وهران: الصناعات الغذائية (C.D.E.)، الغازات الصناعية (SALAH Gaz)، والتغليف البلاستيكي (SALAH Plast).',
    foot_about_short:'مجموعة صناعية جزائرية مقرها وهران.', foot_group:'المجموعة', foot_solutions:'حلولنا', foot_contact:'تواصل', foot_filiales:'الفروع',
    foot_pres:'التعريف والحوكمة', foot_3f:'فروعنا الثلاثة', foot_news:'الأخبار', foot_jobs:'الوظائف', foot_pres2:'التعريف', foot_filiales_link:'الفروع', foot_quote:'طلب عرض سعر',
    foot_hours:'الأحد – الخميس: 08:30 – 16:30', foot_hours2:'الأحد–الخميس: 08:30–16:30',
    idx_poles_tag:'أقطابنا الصناعية', idx_poles_h:'مجموعة واحدة، ثلاثة فروع متخصصة', idx_poles_p:'تكامل صناعي من وهران لخدمة محترفي الصناعات الغذائية والمشروبات والكيمياء والتوزيع.',
    idx_focus_tag:'الفرع في الواجهة', idx_focus_h:'قدرات صناعية متكاملة', idx_focus_p:'من المنتج الغذائي إلى غاز CO₂ ثم التغليف: سلسلة قيمة متماسكة لخدمة المحترفين.',
    idx_cat_tag:'كتالوج B2B والحلول', idx_cat_h:'منتجات وحلول المجموعة', idx_cat_p:'استعرض مراجع فروعنا، قارن بينها، وأضفها إلى طلب عرض السعر.',
    idx_steps_tag:'مسار الشريك B2B', idx_steps_h:'من احتياجكم إلى التسليم الصناعي', idx_steps_p:'مسار بسيط وواضح للصناعيين والموزعين والزبائن المؤسسيين.',
    idx_s1_h:'اختر المراجع', idx_s1_p:'تصفح حلول فروعنا الثلاثة، قارن الصيغ، وأعدّ طلبك.',
    idx_s2_h:'حدّد احتياجك', idx_s2_p:'اذكر الكميات، التعبئة، الولاية والفرع المعني. سيتم توجيه طلبك إلى الفريق المناسب.',
    idx_s3_h:'استلم عرضاً ملائماً', idx_s3_p:'تتواصل معكم فرقنا بعرض تجاري وتنظيم لوجستي انطلاقاً من وهران.',
    idx_gov_tag:'الحوكمة والرؤية', idx_gov_h:'كلمة الرئيس المدير العام', idx_qual_tag:'الجودة والالتزامات', idx_qual_h:'صرامة صناعية يومية',
    idx_news_tag:'أخبار المجموعة', idx_news_h:'آخر الأخبار والفعاليات', idx_contact_tag:'التواصل والمواقع',
    idx_contact_h:'هل تبحث عن شريك صناعي موثوق؟', idx_contact_p:'فريقنا يجيب على طلبات عروض الأسعار والتموين والشراكات B2B.',
    idx_form_tag:'طلب سريع', idx_form_h:'طلب عرض سعر',
    ct_eyebrow:'تواصل وعرض سعر', ct_h1:'تواصل معنا', ct_hero:'هل لديك سؤال أو حاجة للتموين أو طلب عرض سعر؟ فرقنا ترد عليكم بسرعة.',
    ct_info_tag:'معلومات الاتصال', ct_info_h:'لنتحدث عن مشروعكم', ct_addr:'العنوان', ct_email:'البريد الإلكتروني', ct_hours:'أوقات العمل', ct_poles:'الأقطاب المعنية',
    ct_form_tag:'الاستمارة', ct_form_h:'اتركوا لنا بياناتكم', ct_form_p:'وسنعاود الاتصال بكم.',
    car_eyebrow:'انضم إلينا', car_h1:'الوظائف في مجموعة صلاح', car_jobs_tag:'عروض العمل', car_jobs_h:'المناصب المتاحة', car_sp_tag:'ترشح تلقائي', car_sp_h:'أرسل ترشحك',
    act_eyebrow:'حياة المجموعة', act_h1:'أخبار المجموعة', act_hero:'معارض، مستجدات، زيارات ولحظات بارزة من مجموعة صلاح وفروعها.',
    grp_eyebrow:'تعريف', grp_h1:'مجموعة صلاح', grp_pdg_tag:'كلمة الرئيس المدير العام', grp_vision_h:'الرؤية والالتزام', grp_lead_tag:'مسيرونا', grp_lead_h:'حوكمة ملتزمة',
    fil_eyebrow:'3 فروع صناعية', fil_h1:'فروعنا', fil_hero:'ثلاثة أقطاب متكاملة لتلبية احتياجات الصناعيين: الصناعات الغذائية، CO₂ الغذائي، والتغليف البلاستيكي.'
  });
  Object.assign(i18n.en, {
    drawer_title:'Quote request', drawer_cta:'Submit my request →', drawer_sub:'Select products, then send your request.',
    foot_about:'An Algerian industrial group based in Oran: agri-food (C.D.E.), industrial gases (SALAH Gaz), and plastic packaging (SALAH Plast).',
    foot_about_short:'An Algerian industrial group based in Oran.', foot_group:'The Group', foot_solutions:'Solutions', foot_contact:'Contact', foot_filiales:'Subsidiaries',
    foot_pres:'Overview & Governance', foot_3f:'Our 3 subsidiaries', foot_news:'News', foot_jobs:'Careers', foot_pres2:'Overview', foot_filiales_link:'Subsidiaries', foot_quote:'Request a quote',
    foot_hours:'Sunday – Thursday: 8:30 AM – 4:30 PM', foot_hours2:'Sun–Thu: 8:30 AM–4:30 PM',
    idx_poles_tag:'Our industrial divisions', idx_poles_h:'One group, three specialized subsidiaries', idx_poles_p:'Industrial synergy based in Oran, serving professionals in agri-food, beverages, chemicals, and distribution.',
    idx_focus_tag:'Division spotlight', idx_focus_h:'Complementary industrial capabilities', idx_focus_p:'From food products to CO₂ and packaging: a coherent value chain for professionals.',
    idx_cat_tag:'B2B catalog & solutions', idx_cat_h:'Products & solutions', idx_cat_p:'Browse our subsidiaries’ references, compare them, and add them to your quote request.',
    idx_steps_tag:'B2B partner journey', idx_steps_h:'From your need to industrial delivery', idx_steps_p:'A simple process for manufacturers, distributors, and procurement teams.',
    idx_s1_h:'Select your references', idx_s1_p:'Browse solutions from our 3 subsidiaries, compare formats, and build your request.',
    idx_s2_h:'Define your needs', idx_s2_p:'Specify volumes, packaging, wilaya, and the relevant division. Your request is routed to the right team.',
    idx_s3_h:'Receive a tailored offer', idx_s3_p:'Our teams get back to you with a commercial proposal and logistics plan from Oran.',
    idx_gov_tag:'Governance & Vision', idx_gov_h:'Message from the Chairman & CEO', idx_qual_tag:'Quality & Commitments', idx_qual_h:'Industrial excellence, every day',
    idx_news_tag:'Group news', idx_news_h:'Latest news & events', idx_contact_tag:'Contact & locations',
    idx_contact_h:'Looking for a first-class industrial partner?', idx_contact_p:'Our team handles quote, supply, and B2B partnership requests.',
    idx_form_tag:'Quick request', idx_form_h:'Request a quote',
    ct_eyebrow:'Contact & quote', ct_h1:'Contact us', ct_hero:'Have a question, a supply need, or a quote request? Our teams respond quickly.',
    ct_info_tag:'Contact details', ct_info_h:"Let's discuss your project", ct_addr:'Address', ct_email:'Email', ct_hours:'Business hours', ct_poles:'Relevant divisions',
    ct_form_tag:'Form', ct_form_h:'Leave us your details', ct_form_p:"And we'll get back to you.",
    car_eyebrow:'Join us', car_h1:'Careers at Groupe SALAH', car_jobs_tag:'Job openings', car_jobs_h:'Open positions', car_sp_tag:'Spontaneous application', car_sp_h:'Send your application',
    act_eyebrow:'Group life', act_h1:'Group News', act_hero:'Exhibitions, updates, visits, and key moments from Groupe SALAH and its subsidiaries.',
    grp_eyebrow:'Overview', grp_h1:'Groupe SALAH', grp_pdg_tag:"CEO's message", grp_vision_h:'Vision & commitment', grp_lead_tag:'Our leadership', grp_lead_h:'Committed governance',
    fil_eyebrow:'3 industrial subsidiaries', fil_h1:'Our Subsidiaries', fil_hero:'Three complementary divisions to meet industrial needs: agri-food, food-grade CO₂, and plastic packaging.'
  });
  window.setLang = function (l, btn) { $$('.lang-btn').forEach(b => b.classList.remove('active')); if (btn) btn.classList.add('active'); document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'; $$('[data-i18n]').forEach(el => { const k = el.getAttribute('data-i18n'); if (i18n[l] && i18n[l][k]) el.innerHTML = i18n[l][k]; }); };
})();

  // Activity media (admin managed)
  function renderActivityMedia(){
    const grid = document.getElementById('activity-media-grid');
    if(!grid) return;
    let items = [];
    try { items = JSON.parse(localStorage.getItem('gs_activity_media')||'[]'); } catch(e){}
    if(!Array.isArray(items) || !items.length){
      grid.innerHTML = '<div class="cms-placeholder">Aucun média ajouté pour le moment. Utilisez le panneau admin pour ajouter des photos ou vidéos de l\'activité du groupe.</div>';
      return;
    }
    grid.innerHTML = items.map(item => {
      const title = (item.title||'Activité du groupe').replace(/</g,'&lt;');
      const desc = (item.desc||'').replace(/</g,'&lt;');
      const url = item.url||'';
      const isVideo = (item.type==='video') || /youtube|vimeo|\.mp4($|\?)/i.test(url);
      let media = '';
      if(isVideo){
        if(/youtu\.be|youtube\.com/.test(url)){
          const m = url.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]+)/); const id = m?m[1]:'';
          media = id ? `<iframe src="https://www.youtube.com/embed/${id}" title="${title}" style="width:100%;aspect-ratio:16/9;border:0;" loading="lazy" allowfullscreen></iframe>` : `<a href="${url}" target="_blank" rel="noopener">Voir la vidéo</a>`;
        } else if(/\.mp4($|\?)/i.test(url)) {
          media = `<video controls style="width:100%;aspect-ratio:16/9;background:#000"><source src="${url}"></video>`;
        } else {
          media = `<a class="btn btn-outline" href="${url}" target="_blank" rel="noopener">Voir la vidéo</a>`;
        }
      } else {
        media = `<img src="${url}" alt="${title}" loading="lazy" style="width:100%;aspect-ratio:16/9;object-fit:cover;">`;
      }
      return `<article class="image-card"><div class="img-wrap" style="aspect-ratio:16/9">${media}</div><div class="body"><h3>${title}</h3><p>${desc}</p></div></article>`;
    }).join('');
  }
  renderActivityMedia();


  // PWA
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(()=>{}));
  }
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; const b=document.getElementById('install-app-btn'); if(b) b.style.display='inline-flex'; });
  window.installApp = async function(){ if(!deferredPrompt) return showToast('Utilisez le menu du navigateur pour installer l’application.'); deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt=null; const b=document.getElementById('install-app-btn'); if(b) b.style.display='none'; };
