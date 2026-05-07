/* =================================================================
   SEED OS · app.js
   Vanilla JS. Sin frameworks. localStorage.
   ================================================================= */
(function () {
  'use strict';

  // ============================================================
  // CONSTANTS
  // ============================================================
  const STORAGE_KEY = 'seedOS:v1';
  const VERSION = '1.0.0';

  const FIN_CATEGORIES = [
    'Pensiones', 'Supervivencia', 'Auto/Suzuki', 'León', 'Kumon/casa',
    'Pía/logística', 'Reparaciones', 'Herramientas/materiales',
    'Hijo de Pía', 'Gasto idiota pero humano', 'Otros'
  ];

  const MIS_CATEGORIES = [
    'Casa/Kumon', 'Auto', 'León', 'Finanzas',
    'Pía/logística', 'Reparaciones', 'Orden', 'Trámites'
  ];

  const PRIORITIES = ['baja', 'media', 'alta', 'emergencia'];

  const SECTOR_DEFAULTS = [
    { name: 'Patio trasero', status: 'caos' },
    { name: 'Cocina', status: 'funcionando' },
    { name: 'Baño', status: 'funcionando' },
    { name: 'Bodega', status: 'caos' },
    { name: 'Acceso', status: 'funcionando' },
    { name: 'Zona herramientas', status: 'caos' },
    { name: 'Zona basura', status: 'caos' },
    { name: 'Zona lavado', status: 'funcionando' },
    { name: 'Zona reparación', status: 'caos' },
    { name: 'Parte delantera (arrendada)', status: 'limpio' }
  ];

  const SECTOR_STATES = ['caos', 'funcionando', 'limpio', 'zona muerta'];

  const ROUTINE_DEFAULTS = [
    'Levantarse 06:00',
    'Llevar a Pía a El Tabo',
    'Alimentar a León',
    'Revisar Kumon/casa',
    'Tarea de reparación u orden',
    'Buscar a Pía 18:00',
    'Cierre del día'
  ];

  const SUZUKI_TYPES = {
    combustible: 'Combustible',
    kilometraje: 'Kilometraje',
    mantencion: 'Mantención',
    limpieza: 'Limpieza',
    papeles: 'Papeles',
    rev_tecnica: 'Revisión técnica',
    permiso: 'Permiso de circulación',
    seguro: 'Seguro',
    mejora: 'Mejora estética',
    observacion: 'Observación'
  };

  const LEON_TYPES = {
    alimentacion: 'Alimentación',
    paseo: 'Paseo',
    higiene: 'Higiene',
    veterinario: 'Veterinario',
    compra: 'Compra',
    observacion: 'Observación'
  };

  const QUOTES = [
    'No hay paz. Pero hay escoba.',
    'El sistema exige una victoria pequeña.',
    'Veinte minutos. Sin épica. Sin excusas.',
    'El caos no duerme, pero tú tampoco organizas tan mal.',
    'Hoy basta con mover una cosa. La civilización partió peor.',
    'Ordenar no arregla la vida. Pero despeja el suelo.',
    'Revisar antes de que la realidad cobre intereses.',
    'Hoy no murió el sistema.',
    'La bodega perdió poder político.',
    'Kumon sigue en pie. Inexplicable, pero positivo.'
  ];

  const COMPLETION_LINES = [
    'Misión completada. El caos retrocede 3 centímetros.',
    'La zona fue recuperada. Probablemente vuelva a caer.',
    'Hecho. La civilización avanza un poco más.',
    'El patio dejó de parecer evidencia penal.',
    'Pendiente menos. Ironía intacta.',
    'Una cosa menos en la lista. Mil más en la vida.',
    'Operación finalizada. Procedimiento sin víctimas.'
  ];

  const FIRE_LINES = [
    'Disponible bajo el umbral. Modo supervivencia.',
    'El dinero respira con dificultad.',
    'Recortar antes de que la realidad cobre intereses.'
  ];

  const LEVELS = [
    { min: 0, n: 'N1', name: 'Ruina administrada' },
    { min: 20, n: 'N2', name: 'Sobreviviente funcional' },
    { min: 40, n: 'N3', name: 'Garage decente' },
    { min: 60, n: 'N4', name: 'Casa operativa' },
    { min: 80, n: 'N5', name: 'Dios menor del orden' }
  ];

  // ============================================================
  // DEFAULT STATE
  // ============================================================
  function defaultState() {
    return {
      version: VERSION,
      config: {
        incomeSeed: 850000,
        incomePia: 1250000,
        pensionHijo1: 180000,
        pensionHijo2: 200000,
        pensionMadre: 80000,
        auto: 'Suzuki Swift',
        perro: 'León',
        direccion: 'Gral. Manuel Baquedano 320, San Antonio, Valparaíso',
        horaLevantarse: '06:00',
        horaBuscarPia: '18:00',
        trabajoPia: 'Profesora en El Tabo',
        payday: 15
      },
      finance: {
        expenses: [
          // Pre-cargado: pensiones como gastos fijos
          { id: uid(), amount: 180000, category: 'Pensiones', payer: 'seed', necessary: true, description: 'Pensión hijo 1', type: 'fijo', date: monthKey(), createdAt: Date.now() },
          { id: uid(), amount: 200000, category: 'Pensiones', payer: 'seed', necessary: true, description: 'Pensión hijo 2', type: 'fijo', date: monthKey(), createdAt: Date.now() },
          { id: uid(), amount: 80000, category: 'Pensiones', payer: 'seed', necessary: true, description: 'Pensión madre', type: 'fijo', date: monthKey(), createdAt: Date.now() }
        ]
      },
      missions: [
        { id: uid(), name: 'Recuperar bodega nivel 1', category: 'Casa/Kumon', priority: 'alta', duration: 30, sector: 'Bodega', date: '', notes: 'Exorcismo nivel 2.', completed: false, createdAt: Date.now() },
        { id: uid(), name: 'Patio trasero: zona radioactiva', category: 'Casa/Kumon', priority: 'media', duration: 45, sector: 'Patio trasero', date: '', notes: '', completed: false, createdAt: Date.now() }
      ],
      routine: {
        date: todayKey(),
        items: ROUTINE_DEFAULTS.map((label, i) => ({ id: 'r' + i, label, done: false }))
      },
      suzuki: {
        entries: [],
        wishlist: []
      },
      leon: { entries: [] },
      inmueble: {
        sectors: SECTOR_DEFAULTS.map(s => ({
          id: uid(), name: s.name, status: s.status, priority: 'media',
          notes: '', tasks: [], progress: s.status === 'limpio' ? 90 : (s.status === 'funcionando' ? 50 : 15),
          nextAction: '', recovered: s.status === 'limpio'
        }))
      },
      stats: {
        streak: 0,
        lastStreakDate: null,
        sectorsRecovered: 0,
        missions20Completed: 0
      },
      ui: {
        currentTab: 'dashboard',
        finTab: 'resumen',
        misFilter: 'activas',
        misCatFilter: '',
        finCatFilter: '',
        finTipoFilter: '',
        quoteIdx: 0
      }
    };
  }

  // ============================================================
  // STATE MANAGEMENT
  // ============================================================
  let STATE = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        STATE = defaultState();
        saveState();
        return;
      }
      const parsed = JSON.parse(raw);
      STATE = mergeDefaults(defaultState(), parsed);
    } catch (e) {
      console.warn('SEED OS: estado corrupto, regenerando.', e);
      STATE = defaultState();
      saveState();
    }
  }

  function mergeDefaults(def, loaded) {
    // Shallow merge: para campos que no existan en loaded, usar default.
    const out = Object.assign({}, def, loaded);
    // Sub-objetos:
    out.config = Object.assign({}, def.config, loaded.config || {});
    out.finance = Object.assign({}, def.finance, loaded.finance || {});
    out.suzuki = Object.assign({}, def.suzuki, loaded.suzuki || {});
    out.leon = Object.assign({}, def.leon, loaded.leon || {});
    out.inmueble = Object.assign({}, def.inmueble, loaded.inmueble || {});
    out.stats = Object.assign({}, def.stats, loaded.stats || {});
    out.ui = Object.assign({}, def.ui, loaded.ui || {});
    out.routine = loaded.routine || def.routine;
    out.missions = loaded.missions || def.missions;
    return out;
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(STATE));
    } catch (e) {
      console.error('SEED OS: no se pudo guardar.', e);
      toast('Error guardando. Revisa espacio del navegador.', true);
    }
  }

  // ============================================================
  // HELPERS
  // ============================================================
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }

  function uid() {
    return 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function todayKey() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function monthKey() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  }

  function fmt(n) {
    if (n == null || isNaN(n)) return '$0';
    const sign = n < 0 ? '-' : '';
    const abs = Math.abs(Math.round(n));
    return sign + '$' + abs.toLocaleString('es-CL');
  }

  function fmtShort(n) {
    if (n == null || isNaN(n)) return '$0';
    const abs = Math.abs(n);
    if (abs >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (abs >= 1000) return (n / 1000).toFixed(0) + 'K';
    return String(n);
  }

  function escapeHTML(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

  function timeAgo(ts) {
    if (!ts) return '—';
    const diff = Date.now() - ts;
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'recién';
    if (m < 60) return 'hace ' + m + ' min';
    const h = Math.floor(m / 60);
    if (h < 24) return 'hace ' + h + ' h';
    const d = Math.floor(h / 24);
    if (d < 30) return 'hace ' + d + ' d';
    const mo = Math.floor(d / 30);
    return 'hace ' + mo + ' mes' + (mo > 1 ? 'es' : '');
  }

  function fmtDate(ts) {
    if (!ts) return '—';
    const d = new Date(ts);
    return d.toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: '2-digit' }) +
      ' · ' + d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
  }

  // ============================================================
  // TOAST
  // ============================================================
  let toastTimer = null;
  function toast(msg, fire) {
    const el = $('#toast');
    const txt = $('#toast-text');
    if (!el || !txt) return;
    txt.textContent = msg;
    el.classList.toggle('is-fire', !!fire);
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  // ============================================================
  // MODAL
  // ============================================================
  function openModal(title, htmlContent, onSetup) {
    const modal = $('#modal');
    $('#modal-title').textContent = title;
    $('#modal-body').innerHTML = htmlContent;
    modal.classList.remove('hidden');
    if (typeof onSetup === 'function') onSetup($('#modal-body'));
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    $('#modal').classList.add('hidden');
    $('#modal-body').innerHTML = '';
    document.body.style.overflow = '';
  }

  function confirmAsync(message, opts) {
    opts = opts || {};
    return new Promise((resolve) => {
      const html = `
        <p style="color:var(--text); font-size:14.5px; line-height:1.5;">${escapeHTML(message)}</p>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:8px;">
          <button class="cta cta--ghost" data-cancel type="button">${escapeHTML(opts.cancel || 'Cancelar')}</button>
          <button class="cta cta--danger" data-ok type="button">${escapeHTML(opts.ok || 'Confirmar')}</button>
        </div>`;
      openModal(opts.title || 'Confirmar', html, (root) => {
        $('[data-ok]', root).addEventListener('click', () => { closeModal(); resolve(true); });
        $('[data-cancel]', root).addEventListener('click', () => { closeModal(); resolve(false); });
      });
    });
  }

  // ============================================================
  // FINANCE CALCULATIONS
  // ============================================================
  function totalPensiones() {
    const c = STATE.config;
    return (c.pensionHijo1 || 0) + (c.pensionHijo2 || 0) + (c.pensionMadre || 0);
  }

  function totalIngresoHogar() {
    return (STATE.config.incomeSeed || 0) + (STATE.config.incomePia || 0);
  }

  // Gastos del mes actual, opcionalmente excluyendo pensiones (porque ya las contamos aparte)
  function gastosDelMes(includepens) {
    const mk = monthKey();
    return STATE.finance.expenses
      .filter(e => (e.date || '').slice(0, 7) === mk)
      .filter(e => includepens ? true : e.category !== 'Pensiones')
      .reduce((s, e) => s + (Number(e.amount) || 0), 0);
  }

  function disponibleHogar() {
    return totalIngresoHogar() - totalPensiones() - gastosDelMes(false);
  }

  function disponibleSeed() {
    const mk = monthKey();
    const gastosSeed = STATE.finance.expenses
      .filter(e => (e.date || '').slice(0, 7) === mk)
      .filter(e => e.payer === 'seed' && e.category !== 'Pensiones')
      .reduce((s, e) => s + (Number(e.amount) || 0), 0);
    return (STATE.config.incomeSeed || 0) - totalPensiones() - gastosSeed;
  }

  function isFireMode() {
    const disp = disponibleHogar();
    const ingreso = totalIngresoHogar();
    if (ingreso === 0) return false;
    return disp < 200000 || (disp / ingreso) < 0.10;
  }

  // ============================================================
  // SYSTEM SCORE / CAOS
  // ============================================================
  function rutinaPct() {
    const r = STATE.routine;
    if (!r || !r.items || !r.items.length) return 0;
    const done = r.items.filter(i => i.done).length;
    return done / r.items.length;
  }

  function sectoresPct() {
    const sec = STATE.inmueble.sectors;
    if (!sec.length) return 0.5;
    const score = sec.reduce((s, x) => {
      if (x.status === 'limpio') return s + 1;
      if (x.status === 'funcionando') return s + 0.6;
      if (x.status === 'caos') return s + 0.1;
      return s + 0.3; // zona muerta
    }, 0);
    return score / sec.length;
  }

  function misionesPct() {
    const ms = STATE.missions;
    if (!ms.length) return 0.5;
    // Penaliza emergencias activas, premia completadas recientes
    const active = ms.filter(m => !m.completed);
    const completed = ms.filter(m => m.completed);
    const emerg = active.filter(m => m.priority === 'emergencia').length;
    const total = ms.length;
    const base = completed.length / total;
    const penalty = Math.min(emerg * 0.15, 0.5);
    return clamp(base - penalty, 0, 1);
  }

  function finanzasPct() {
    if (isFireMode()) return 0.2;
    const disp = disponibleHogar();
    const ingreso = totalIngresoHogar() || 1;
    return clamp(disp / ingreso, 0, 1);
  }

  function caosPct() {
    const r = rutinaPct();
    const s = sectoresPct();
    const m = misionesPct();
    const f = finanzasPct();
    const score = (r * 0.25 + s * 0.30 + m * 0.25 + f * 0.20);
    return clamp(Math.round(score * 100), 0, 100);
  }

  function calcLevel(pct) {
    let current = LEVELS[0];
    let next = null;
    for (let i = 0; i < LEVELS.length; i++) {
      if (pct >= LEVELS[i].min) current = LEVELS[i];
      if (LEVELS[i].min > pct) { next = LEVELS[i]; break; }
    }
    return { current, next };
  }

  // ============================================================
  // STREAK
  // ============================================================
  function updateStreakOnRoutineCheck() {
    const r = STATE.routine;
    const anyDone = r.items.some(i => i.done);
    if (!anyDone) return;
    const today = todayKey();
    if (STATE.stats.lastStreakDate === today) return;
    // Yesterday key:
    const y = new Date(); y.setDate(y.getDate() - 1);
    const yKey = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0');
    if (STATE.stats.lastStreakDate === yKey) {
      STATE.stats.streak += 1;
    } else {
      STATE.stats.streak = 1;
    }
    STATE.stats.lastStreakDate = today;
  }

  function checkStreakBreak() {
    if (!STATE.stats.lastStreakDate) return;
    const last = STATE.stats.lastStreakDate;
    const today = todayKey();
    if (last === today) return;
    const y = new Date(); y.setDate(y.getDate() - 1);
    const yKey = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0');
    if (last !== yKey) {
      STATE.stats.streak = 0; // se cortó
    }
  }

  // ============================================================
  // ROUTINE: ensure today
  // ============================================================
  function ensureTodayRoutine() {
    if (!STATE.routine || STATE.routine.date !== todayKey()) {
      STATE.routine = {
        date: todayKey(),
        items: ROUTINE_DEFAULTS.map((label, i) => ({ id: 'r' + i, label, done: false }))
      };
      saveState();
    }
  }

  // ============================================================
  // NAVIGATION
  // ============================================================
  function navTo(tab) {
    if (!tab) return;
    if (tab === 'garage') {
      $('#drawer').classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      return;
    }
    // Hide all views, show target
    $$('.view').forEach(v => v.classList.add('hidden'));
    const target = $('.view[data-view="' + tab + '"]');
    if (!target) return;
    target.classList.remove('hidden');
    STATE.ui.currentTab = tab;
    saveState();

    // Tab bar active state
    $$('.tab').forEach(t => t.classList.remove('is-active'));
    const mainTabs = ['dashboard', 'misiones', 'finanzas', 'rutina'];
    if (mainTabs.includes(tab)) {
      const btn = $('.tab[data-tab="' + tab + '"]');
      if (btn) btn.classList.add('is-active');
    } else {
      // suzuki/leon/inmueble/config => garage tab visually active
      $('#tab-garage').classList.add('is-active');
    }

    // Close drawer if open
    $('#drawer').classList.add('hidden');
    document.body.style.overflow = '';

    // Update HUD subtitle
    const subs = {
      dashboard: 'Estado del sistema',
      misiones: 'Misiones · objetivos',
      finanzas: 'Dinero real',
      rutina: 'Rutina diaria',
      suzuki: 'Suzuki · vehículo',
      leon: 'León · husky',
      inmueble: 'Kumon · sectores',
      config: 'Configuración'
    };
    $('#hud-sub').textContent = subs[tab] || '';

    // Re-render the relevant view content
    renderView(tab);

    // Scroll top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderView(tab) {
    switch (tab) {
      case 'dashboard': renderDashboard(); break;
      case 'finanzas': renderFinanzas(); break;
      case 'misiones': renderMisiones(); break;
      case 'rutina': renderRutina(); break;
      case 'suzuki': renderSuzuki(); break;
      case 'leon': renderLeon(); break;
      case 'inmueble': renderInmueble(); break;
      case 'config': renderConfig(); break;
    }
  }

  function renderAll() {
    renderHeader();
    renderView(STATE.ui.currentTab || 'dashboard');
  }

  // ============================================================
  // RENDER: HEADER
  // ============================================================
  function renderHeader() {
    const fire = isFireMode();
    const pill = $('#system-pill');
    const lbl = $('#system-pill-label');
    if (fire) {
      pill.classList.add('is-fire');
      lbl.textContent = 'MODO INCENDIO';
    } else {
      pill.classList.remove('is-fire');
      lbl.textContent = 'EN LÍNEA';
    }
  }

  // ============================================================
  // RENDER: DASHBOARD
  // ============================================================
  function renderDashboard() {
    // Time / date
    const now = new Date();
    $('#hero-time').textContent = now.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
    $('#hero-date').textContent = now.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });

    // Hero tag rotates
    const tags = [
      'el sistema te espera.',
      'caos detectado, procede.',
      'la máquina está lista.',
      'las zonas no se rinden solas.'
    ];
    const idx = (STATE.ui.quoteIdx || 0) % tags.length;
    $('#hero-tag').textContent = tags[idx];
    $('#hero-quote').textContent = QUOTES[idx % QUOTES.length];

    // Caos gauge
    const pct = caosPct();
    $('#gauge-pct').textContent = pct + '%';
    const arc = $('#gauge-arc');
    const total = 282.7;
    arc.style.strokeDashoffset = total - (total * pct / 100);
    // Needle: -90deg at 0%, +90deg at 100%
    const angle = -90 + (pct * 1.8);
    $('#gauge-needle').setAttribute('transform', 'rotate(' + angle + ' 100 100)');

    // Level
    const lv = calcLevel(pct);
    $('#level-num').textContent = lv.current.n;
    $('#level-name').textContent = lv.current.name;
    let levelFillPct = 0;
    if (lv.next) {
      const span = lv.next.min - lv.current.min;
      levelFillPct = ((pct - lv.current.min) / span) * 100;
      $('#level-hint').textContent = (lv.next.min - pct) + '% para ' + lv.next.name;
    } else {
      levelFillPct = 100;
      $('#level-hint').textContent = 'Cima alcanzada. El caos te teme.';
    }
    $('#level-fill').style.width = clamp(levelFillPct, 0, 100) + '%';

    // Stats
    $('#stat-streak').textContent = STATE.stats.streak;
    const sectorsRecov = STATE.inmueble.sectors.filter(s => s.status === 'limpio' || s.status === 'funcionando').length;
    $('#stat-sectors').textContent = sectorsRecov;
    $('#stat-missions').textContent = STATE.missions.filter(m => !m.completed).length;

    // Fire alert
    const alertEl = $('#fire-alert');
    if (isFireMode()) {
      alertEl.classList.remove('hidden');
      $('#fire-msg').textContent = FIRE_LINES[Math.floor(Math.random() * FIRE_LINES.length)];
    } else {
      alertEl.classList.add('hidden');
    }

    // Money snapshot
    const ingreso = totalIngresoHogar();
    const pens = totalPensiones();
    const disp = disponibleHogar();
    const gastos = gastosDelMes(false);
    $('#m-hogar').textContent = fmt(ingreso);
    $('#m-pensiones').textContent = '-' + fmt(pens);
    $('#m-disponible').textContent = fmt(disp);
    $('#m-seed').textContent = fmt(disponibleSeed());
    const gastoPct = ingreso > 0 ? clamp((gastos / ingreso) * 100, 0, 100) : 0;
    const bar = $('#m-bar');
    bar.style.width = gastoPct + '%';
    bar.parentElement.classList.toggle('bar--warn', gastoPct > 60);
    bar.parentElement.classList.toggle('bar--fire', gastoPct > 85);
    $('#m-sub').textContent = fmt(gastos) + ' gastado este mes';

    // System cards
    renderSysCard('suzuki');
    renderSysCard('leon');
    renderSysCard('kumon');
    renderSysCard('rutina');

    // Next mission
    const next = nextMission();
    const nm = $('#next-mission');
    if (!next) {
      nm.innerHTML = '<div class="empty">Sin misiones activas. Ojo: el caos no se autodescarta.</div>';
    } else {
      nm.innerHTML = renderMissionItem(next, true);
      bindMissionItemEvents(nm);
    }
  }

  function nextMission() {
    const open = STATE.missions.filter(m => !m.completed);
    if (!open.length) return null;
    const order = { emergencia: 0, alta: 1, media: 2, baja: 3 };
    open.sort((a, b) => (order[a.priority] - order[b.priority]) || (a.createdAt - b.createdAt));
    return open[0];
  }

  function renderSysCard(which) {
    if (which === 'suzuki') {
      const status = computeSuzukiStatus();
      const card = $('.syscard[data-goto="suzuki"]');
      $('#suzuki-status').textContent = status.label;
      $('#suzuki-line').textContent = status.line;
      $('#suzuki-bar').style.width = status.pct + '%';
      card.classList.remove('is-warn', 'is-danger');
      if (status.level === 'warn') card.classList.add('is-warn');
      if (status.level === 'danger') card.classList.add('is-danger');
    }
    if (which === 'leon') {
      const status = computeLeonStatus();
      const card = $('.syscard[data-goto="leon"]');
      $('#leon-status').textContent = status.label;
      $('#leon-line').textContent = status.line;
      $('#leon-bar').style.width = status.pct + '%';
      card.classList.remove('is-warn', 'is-danger');
      if (status.level === 'warn') card.classList.add('is-warn');
      if (status.level === 'danger') card.classList.add('is-danger');
    }
    if (which === 'kumon') {
      const sec = STATE.inmueble.sectors;
      const total = sec.length || 1;
      const ok = sec.filter(s => s.status === 'limpio').length;
      const fn = sec.filter(s => s.status === 'funcionando').length;
      const caos = sec.filter(s => s.status === 'caos').length;
      const pct = Math.round(((ok + fn * 0.6) / total) * 100);
      let label = 'Estable';
      let line = 'Kumon no debe colapsar.';
      let level = 'ok';
      if (caos > total / 2) { label = 'Caos extendido'; line = 'Demasiadas zonas radioactivas.'; level = 'danger'; }
      else if (caos > 2) { label = 'Riesgo medio'; line = 'Algunas zonas piden auxilio.'; level = 'warn'; }
      const card = $('.syscard[data-goto="inmueble"]');
      $('#kumon-status').textContent = label;
      $('#kumon-line').textContent = line;
      $('#kumon-bar').style.width = pct + '%';
      card.classList.remove('is-warn', 'is-danger');
      if (level === 'warn') card.classList.add('is-warn');
      if (level === 'danger') card.classList.add('is-danger');
    }
    if (which === 'rutina') {
      const r = STATE.routine;
      const done = r.items.filter(i => i.done).length;
      const tot = r.items.length;
      const pct = tot > 0 ? Math.round((done / tot) * 100) : 0;
      const card = $('.syscard[data-goto="rutina"]');
      $('#rutina-status').textContent = done + ' / ' + tot;
      let line = 'Sin marcar.';
      if (pct === 100) line = 'Día completo. Inexplicable, pero positivo.';
      else if (pct >= 60) line = 'Avanzando. La rutina cede.';
      else if (pct >= 20) line = 'Apenas. Pero contar cuenta.';
      $('#rutina-line').textContent = line;
      $('#rutina-bar').style.width = pct + '%';
      card.classList.remove('is-warn', 'is-danger');
      if (pct < 30 && tot > 0) card.classList.add('is-warn');
    }
  }

  function computeSuzukiStatus() {
    const entries = STATE.suzuki.entries;
    if (!entries.length) {
      return { label: 'Sin datos', line: 'Aún no hay registros. La máquina existe.', pct: 50, level: 'warn' };
    }
    // Days since last fuel/maintenance
    const lastFuel = entries.filter(e => e.type === 'combustible').sort((a, b) => b.createdAt - a.createdAt)[0];
    const lastMant = entries.filter(e => e.type === 'mantencion').sort((a, b) => b.createdAt - a.createdAt)[0];
    const daysFuel = lastFuel ? Math.floor((Date.now() - lastFuel.createdAt) / 86400000) : 999;
    const daysMant = lastMant ? Math.floor((Date.now() - lastMant.createdAt) / 86400000) : 999;
    let pct = 100;
    let level = 'ok';
    let label = 'Operativo';
    let line = 'La máquina vive.';
    if (daysFuel > 14 || daysMant > 180) { pct = 60; level = 'warn'; label = 'Revisar pronto'; line = 'Combustible o mantención al límite.'; }
    if (daysFuel > 30 || daysMant > 365) { pct = 30; level = 'danger'; label = 'Modo peligro'; line = 'La máquina exige atención.'; }
    if (daysFuel > 90 && daysMant > 365) { pct = 10; level = 'danger'; label = 'Abandonado'; line = 'Abandonado por la civilización.'; }
    return { label, line, pct, level };
  }

  function computeLeonStatus() {
    const entries = STATE.leon.entries;
    if (!entries.length) {
      return { label: 'Sin datos', line: 'León no se alimenta con buenas intenciones.', pct: 40, level: 'warn' };
    }
    const lastFood = entries.filter(e => e.type === 'alimentacion').sort((a, b) => b.createdAt - a.createdAt)[0];
    const lastWalk = entries.filter(e => e.type === 'paseo').sort((a, b) => b.createdAt - a.createdAt)[0];
    const hoursFood = lastFood ? Math.floor((Date.now() - lastFood.createdAt) / 3600000) : 999;
    const hoursWalk = lastWalk ? Math.floor((Date.now() - lastWalk.createdAt) / 3600000) : 999;
    let pct = 100;
    let level = 'ok';
    let label = 'Bestia satisfecha';
    let line = 'La bestia no iniciará juicio moral.';
    if (hoursFood > 14 || hoursWalk > 30) { pct = 60; level = 'warn'; label = 'Atención requerida'; line = 'León exige movimiento o comida.'; }
    if (hoursFood > 24) { pct = 30; level = 'danger'; label = 'Hambriento'; line = 'León no perdona el ayuno.'; }
    return { label, line, pct, level };
  }

  // ============================================================
  // RENDER: FINANZAS
  // ============================================================
  function renderFinanzas() {
    const tab = STATE.ui.finTab || 'resumen';
    $$('[data-fin-tab]').forEach(b => b.classList.toggle('is-active', b.dataset.finTab === tab));
    $$('[data-fin-pane]').forEach(p => p.classList.toggle('hidden', p.dataset.finPane !== tab));

    if (tab === 'resumen') renderFinanzasResumen();
    if (tab === 'gastos') renderFinanzasGastos();
    if (tab === 'ingresos') renderFinanzasIngresos();

    // Populate filter cat
    const sel = $('#f-filter-cat');
    if (sel && sel.options.length <= 1) {
      FIN_CATEGORIES.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c; opt.textContent = c;
        sel.appendChild(opt);
      });
    }
  }

  function renderFinanzasResumen() {
    $('#f-seed').textContent = fmt(STATE.config.incomeSeed);
    $('#f-pia').textContent = fmt(STATE.config.incomePia);
    $('#f-total').textContent = fmt(totalIngresoHogar());
    $('#f-pens').textContent = '-' + fmt(totalPensiones());
    $('#f-gastos').textContent = '-' + fmt(gastosDelMes(false));
    $('#f-disp').textContent = fmt(disponibleHogar());
    const ingreso = totalIngresoHogar() || 1;
    const gastoPct = clamp((gastosDelMes(false) / ingreso) * 100, 0, 100);
    const bar = $('#f-disp-bar');
    bar.style.width = gastoPct + '%';
    bar.parentElement.classList.toggle('bar--warn', gastoPct > 60);
    bar.parentElement.classList.toggle('bar--fire', gastoPct > 85);

    // Distribution
    const mk = monthKey();
    const monthExp = STATE.finance.expenses.filter(e => (e.date || '').slice(0, 7) === mk);
    const totals = {};
    monthExp.forEach(e => { totals[e.category] = (totals[e.category] || 0) + Number(e.amount); });
    const cats = Object.keys(totals).sort((a, b) => totals[b] - totals[a]);
    const total = Object.values(totals).reduce((s, n) => s + n, 0) || 1;
    const dist = $('#f-distribution');
    if (!cats.length) {
      dist.innerHTML = '<div class="list-empty"><div class="list-empty__title">Sin gastos este mes.</div><div class="list-empty__sub">Improbable. Pero posible.</div></div>';
    } else {
      dist.innerHTML = cats.map(c => {
        const pct = (totals[c] / total) * 100;
        return `<div class="dist__row">
          <span class="dist__label">${escapeHTML(c)}</span>
          <div class="dist__bar"><div class="dist__fill" style="width:${pct.toFixed(1)}%"></div></div>
          <span class="dist__val">${fmt(totals[c])}</span>
        </div>`;
      }).join('');
    }

    // Payer
    const paySeed = monthExp.filter(e => e.payer === 'seed').reduce((s, e) => s + Number(e.amount), 0);
    const payPia = monthExp.filter(e => e.payer === 'pia').reduce((s, e) => s + Number(e.amount), 0);
    const payAmb = monthExp.filter(e => e.payer === 'ambos').reduce((s, e) => s + Number(e.amount), 0);
    $('#f-pay-seed').textContent = fmt(paySeed);
    $('#f-pay-pia').textContent = fmt(payPia);
    $('#f-pay-amb').textContent = fmt(payAmb);
  }

  function renderFinanzasGastos() {
    const cat = STATE.ui.finCatFilter;
    const tipo = STATE.ui.finTipoFilter;
    let list = STATE.finance.expenses.slice();
    if (cat) list = list.filter(e => e.category === cat);
    if (tipo) list = list.filter(e => e.type === tipo);
    list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

    const container = $('#gastos-list');
    if (!list.length) {
      container.innerHTML = '<div class="list-empty"><div class="list-empty__title">No hay gastos registrados.</div><div class="list-empty__sub">Imposible. Pero el sistema lo permite.</div></div>';
      return;
    }
    container.innerHTML = list.map(e => `
      <article class="item" data-id="${e.id}">
        <div class="item__main">
          <div class="item__title">${escapeHTML(e.description || e.category)}</div>
          <div class="item__meta">
            <span class="tag tag--accent">${escapeHTML(e.category)}</span>
            <span class="tag">${escapeHTML(e.type === 'fijo' ? 'Fijo' : 'Variable')}</span>
            <span class="tag">${e.payer === 'seed' ? 'Seed' : (e.payer === 'pia' ? 'Pía' : 'Ambos')}</span>
            ${e.necessary ? '<span class="tag">Necesario</span>' : '<span class="tag tag--neg">Evitable</span>'}
          </div>
        </div>
        <div class="item__actions">
          <span class="item__amount">${fmt(e.amount)}</span>
          <div style="display:flex; gap:6px;">
            <button class="iconbtn" data-edit-gasto type="button" aria-label="Editar">✎</button>
            <button class="iconbtn iconbtn--danger" data-del-gasto type="button" aria-label="Eliminar">✕</button>
          </div>
        </div>
      </article>
    `).join('');

    container.querySelectorAll('[data-edit-gasto]').forEach(b => {
      b.addEventListener('click', () => {
        const id = b.closest('.item').dataset.id;
        openGastoModal(id);
      });
    });
    container.querySelectorAll('[data-del-gasto]').forEach(b => {
      b.addEventListener('click', async () => {
        const id = b.closest('.item').dataset.id;
        const ok = await confirmAsync('¿Eliminar este gasto? La acción no se revierte.', { ok: 'Eliminar' });
        if (!ok) return;
        STATE.finance.expenses = STATE.finance.expenses.filter(x => x.id !== id);
        saveState();
        toast('Gasto eliminado.');
        renderAll();
      });
    });
  }

  function renderFinanzasIngresos() {
    $('#i-seed').textContent = fmt(STATE.config.incomeSeed);
    $('#i-pia').textContent = fmt(STATE.config.incomePia);
    $('#i-tot').textContent = fmt(totalIngresoHogar());
    $('#p-h1').textContent = fmt(STATE.config.pensionHijo1);
    $('#p-h2').textContent = fmt(STATE.config.pensionHijo2);
    $('#p-mad').textContent = fmt(STATE.config.pensionMadre);
    $('#p-tot').textContent = fmt(totalPensiones());
  }

  function openGastoModal(editId) {
    const editing = editId ? STATE.finance.expenses.find(x => x.id === editId) : null;
    const today = todayKey();
    const html = `
      <div class="form">
        <label class="field">
          <span>Descripción</span>
          <input type="text" name="description" value="${escapeHTML(editing ? editing.description : '')}" placeholder="ej. Bencina · supermercado" />
        </label>
        <label class="field">
          <span>Monto (CLP)</span>
          <input type="number" name="amount" min="0" step="100" value="${editing ? editing.amount : ''}" required />
        </label>
        <label class="field">
          <span>Categoría</span>
          <select name="category" required>
            ${FIN_CATEGORIES.map(c => `<option value="${c}" ${editing && editing.category === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </label>
        <div class="field">
          <span>Tipo</span>
          <div class="radios">
            <label><input type="radio" name="type" value="fijo" ${(!editing || editing.type === 'fijo') ? 'checked' : ''}/>Fijo</label>
            <label><input type="radio" name="type" value="variable" ${editing && editing.type === 'variable' ? 'checked' : ''}/>Variable</label>
          </div>
        </div>
        <div class="field">
          <span>Pagado por</span>
          <div class="radios">
            <label><input type="radio" name="payer" value="seed" ${(!editing || editing.payer === 'seed') ? 'checked' : ''}/>Seed</label>
            <label><input type="radio" name="payer" value="pia" ${editing && editing.payer === 'pia' ? 'checked' : ''}/>Pía</label>
            <label><input type="radio" name="payer" value="ambos" ${editing && editing.payer === 'ambos' ? 'checked' : ''}/>Ambos</label>
          </div>
        </div>
        <label class="checkfield">
          <input type="checkbox" name="necessary" ${(!editing || editing.necessary) ? 'checked' : ''}/>
          <span>Fue necesario (no impulsivo)</span>
        </label>
        <label class="field">
          <span>Fecha (mes)</span>
          <input type="month" name="date" value="${editing ? (editing.date || monthKey()) : monthKey()}" />
        </label>
        <button class="cta" data-save type="button">${editing ? 'GUARDAR CAMBIOS' : 'AGREGAR GASTO'}</button>
      </div>
    `;
    openModal(editing ? 'Editar gasto' : 'Nuevo gasto', html, (root) => {
      $('[data-save]', root).addEventListener('click', () => {
        const description = root.querySelector('[name=description]').value.trim();
        const amount = Number(root.querySelector('[name=amount]').value);
        const category = root.querySelector('[name=category]').value;
        const type = root.querySelector('[name=type]:checked').value;
        const payer = root.querySelector('[name=payer]:checked').value;
        const necessary = root.querySelector('[name=necessary]').checked;
        const date = root.querySelector('[name=date]').value || monthKey();

        if (!amount || amount <= 0) { toast('Monto inválido.', true); return; }

        if (editing) {
          Object.assign(editing, { description, amount, category, type, payer, necessary, date });
        } else {
          STATE.finance.expenses.push({
            id: uid(), description, amount, category, type, payer, necessary, date, createdAt: Date.now()
          });
        }
        saveState();
        closeModal();
        toast(editing ? 'Gasto actualizado.' : 'Gasto registrado.');
        renderAll();
      });
    });
  }

  // ============================================================
  // RENDER: MISIONES
  // ============================================================
  function renderMisiones() {
    const filter = STATE.ui.misFilter || 'activas';
    $$('[data-mis-filter]').forEach(b => b.classList.toggle('is-active', b.dataset.misFilter === filter));

    const catSel = $('#mis-cat');
    if (catSel && catSel.options.length <= 1) {
      MIS_CATEGORIES.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c; opt.textContent = c;
        catSel.appendChild(opt);
      });
    }
    if (catSel) catSel.value = STATE.ui.misCatFilter || '';

    let list = STATE.missions.slice();
    if (filter === 'activas') list = list.filter(m => !m.completed);
    if (filter === 'completadas') list = list.filter(m => m.completed);
    if (filter === 'emergencia') list = list.filter(m => !m.completed && m.priority === 'emergencia');
    if (STATE.ui.misCatFilter) list = list.filter(m => m.category === STATE.ui.misCatFilter);

    const order = { emergencia: 0, alta: 1, media: 2, baja: 3 };
    list.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return (order[a.priority] - order[b.priority]) || (b.createdAt - a.createdAt);
    });

    const container = $('#missions-list');
    if (!list.length) {
      container.innerHTML = '<div class="list-empty"><div class="list-empty__title">Sin misiones acá.</div><div class="list-empty__sub">El caos se autoinvita igual.</div></div>';
      return;
    }
    container.innerHTML = list.map(m => renderMissionItem(m, false)).join('');
    bindMissionItemEvents(container);
  }

  function renderMissionItem(m, compact) {
    const prioClass = 'tag--prio-' + m.priority;
    return `
      <article class="item" data-id="${m.id}">
        <div class="item__main">
          <div class="item__title ${m.completed ? 'is-done' : ''}">${escapeHTML(m.name)}</div>
          <div class="item__meta">
            <span class="tag tag--accent">${escapeHTML(m.category)}</span>
            <span class="tag ${prioClass}">${escapeHTML(m.priority)}</span>
            ${m.duration ? `<span class="tag">${m.duration} min</span>` : ''}
            ${m.sector ? `<span class="tag">${escapeHTML(m.sector)}</span>` : ''}
            ${m.date ? `<span class="tag">${escapeHTML(m.date)}</span>` : ''}
          </div>
          ${m.notes && !compact ? `<div class="item__notes">${escapeHTML(m.notes)}</div>` : ''}
        </div>
        <div class="item__actions">
          <button class="iconbtn" data-toggle-mis type="button" aria-label="${m.completed ? 'Reabrir' : 'Completar'}">
            ${m.completed ? '↺' : '✓'}
          </button>
          <div style="display:flex; gap:6px;">
            <button class="iconbtn" data-edit-mis type="button" aria-label="Editar">✎</button>
            <button class="iconbtn iconbtn--danger" data-del-mis type="button" aria-label="Eliminar">✕</button>
          </div>
        </div>
      </article>
    `;
  }

  function bindMissionItemEvents(root) {
    root.querySelectorAll('[data-toggle-mis]').forEach(b => {
      b.addEventListener('click', () => {
        const id = b.closest('.item').dataset.id;
        const m = STATE.missions.find(x => x.id === id);
        if (!m) return;
        m.completed = !m.completed;
        if (m.completed) m.completedAt = Date.now();
        saveState();
        if (m.completed) {
          toast(COMPLETION_LINES[Math.floor(Math.random() * COMPLETION_LINES.length)]);
        } else {
          toast('Misión reabierta. El caos respira.');
        }
        renderAll();
      });
    });
    root.querySelectorAll('[data-edit-mis]').forEach(b => {
      b.addEventListener('click', () => {
        const id = b.closest('.item').dataset.id;
        openMissionModal(id);
      });
    });
    root.querySelectorAll('[data-del-mis]').forEach(b => {
      b.addEventListener('click', async () => {
        const id = b.closest('.item').dataset.id;
        const ok = await confirmAsync('¿Eliminar esta misión?', { ok: 'Eliminar' });
        if (!ok) return;
        STATE.missions = STATE.missions.filter(m => m.id !== id);
        saveState();
        toast('Misión descartada.');
        renderAll();
      });
    });
  }

  function openMissionModal(editId) {
    const editing = editId ? STATE.missions.find(m => m.id === editId) : null;
    const html = `
      <div class="form">
        <label class="field">
          <span>Nombre de la misión</span>
          <input type="text" name="name" required value="${escapeHTML(editing ? editing.name : '')}" placeholder="ej. Bodega: exorcismo nivel 2"/>
        </label>
        <div class="field-row">
          <label class="field">
            <span>Categoría</span>
            <select name="category">
              ${MIS_CATEGORIES.map(c => `<option value="${c}" ${editing && editing.category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span>Prioridad</span>
            <select name="priority">
              ${PRIORITIES.map(p => `<option value="${p}" ${editing && editing.priority === p ? 'selected' : (!editing && p === 'media' ? 'selected' : '')}>${p}</option>`).join('')}
            </select>
          </label>
        </div>
        <div class="field-row">
          <label class="field">
            <span>Duración (min)</span>
            <input type="number" name="duration" min="5" step="5" value="${editing ? (editing.duration || 20) : 20}"/>
          </label>
          <label class="field">
            <span>Fecha objetivo</span>
            <input type="date" name="date" value="${editing ? (editing.date || '') : ''}"/>
          </label>
        </div>
        <label class="field">
          <span>Sector / zona</span>
          <input type="text" name="sector" value="${escapeHTML(editing ? (editing.sector || '') : '')}" placeholder="ej. Patio trasero"/>
        </label>
        <label class="field">
          <span>Notas</span>
          <textarea name="notes" placeholder="Lo justo. No la biografía.">${escapeHTML(editing ? (editing.notes || '') : '')}</textarea>
        </label>
        <button class="cta" data-save type="button">${editing ? 'GUARDAR CAMBIOS' : 'CREAR MISIÓN'}</button>
      </div>
    `;
    openModal(editing ? 'Editar misión' : 'Nueva misión', html, (root) => {
      $('[data-save]', root).addEventListener('click', () => {
        const name = root.querySelector('[name=name]').value.trim();
        if (!name) { toast('Falta el nombre.', true); return; }
        const data = {
          name,
          category: root.querySelector('[name=category]').value,
          priority: root.querySelector('[name=priority]').value,
          duration: Number(root.querySelector('[name=duration]').value) || 20,
          date: root.querySelector('[name=date]').value || '',
          sector: root.querySelector('[name=sector]').value.trim(),
          notes: root.querySelector('[name=notes]').value.trim()
        };
        if (editing) {
          Object.assign(editing, data);
        } else {
          STATE.missions.push(Object.assign({ id: uid(), completed: false, createdAt: Date.now() }, data));
        }
        saveState();
        closeModal();
        toast(editing ? 'Misión actualizada.' : 'Misión registrada.');
        renderAll();
      });
    });
  }

  // ============================================================
  // RENDER: RUTINA
  // ============================================================
  function renderRutina() {
    ensureTodayRoutine();
    const r = STATE.routine;
    const fechaEl = $('#rutina-fecha');
    if (fechaEl) {
      const d = new Date();
      fechaEl.textContent = d.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    }
    const list = $('#checklist');
    list.innerHTML = r.items.map(it => `
      <li class="check ${it.done ? 'is-done' : ''}" data-id="${it.id}">
        <span class="check__box" aria-hidden="true"></span>
        <span class="check__label">${escapeHTML(it.label)}</span>
      </li>
    `).join('');
    list.querySelectorAll('.check').forEach(li => {
      li.addEventListener('click', () => {
        const id = li.dataset.id;
        const item = STATE.routine.items.find(x => x.id === id);
        if (!item) return;
        item.done = !item.done;
        if (item.done) updateStreakOnRoutineCheck();
        saveState();
        if (item.done) toast(COMPLETION_LINES[Math.floor(Math.random() * COMPLETION_LINES.length)]);
        renderAll();
      });
    });

    const done = r.items.filter(i => i.done).length;
    const tot = r.items.length;
    const pct = tot > 0 ? (done / tot) * 100 : 0;
    $('#rutina-bar-big').style.width = pct + '%';
    let hint = 'Sin marcar. El día sigue dando opciones.';
    if (pct === 100) hint = 'Día cerrado. Hoy no murió el sistema.';
    else if (pct >= 60) hint = 'La rutina cede. Sin épica.';
    else if (pct >= 20) hint = 'Algo es algo. La civilización partió peor.';
    $('#rutina-hint').textContent = hint;
  }

  function resetRutina() {
    STATE.routine = {
      date: todayKey(),
      items: ROUTINE_DEFAULTS.map((label, i) => ({ id: 'r' + i, label, done: false }))
    };
    saveState();
  }

  // ============================================================
  // RENDER: SUZUKI
  // ============================================================
  function renderSuzuki() {
    $('#suzuki-title').textContent = (STATE.config.auto || 'SUZUKI').toUpperCase();
    const status = computeSuzukiStatus();
    $('#suzuki-state-text').textContent = status.label.toLowerCase();

    // Dials
    const lastFuel = STATE.suzuki.entries.filter(e => e.type === 'combustible').sort((a, b) => b.createdAt - a.createdAt)[0];
    const lastKm = STATE.suzuki.entries.filter(e => e.type === 'kilometraje').sort((a, b) => b.createdAt - a.createdAt)[0];
    const lastRT = STATE.suzuki.entries.filter(e => e.type === 'rev_tecnica').sort((a, b) => b.createdAt - a.createdAt)[0];
    const lastPC = STATE.suzuki.entries.filter(e => e.type === 'permiso').sort((a, b) => b.createdAt - a.createdAt)[0];
    $('#suzuki-km').textContent = lastKm ? Number(lastKm.value).toLocaleString('es-CL') : '—';
    $('#suzuki-fuel').textContent = lastFuel ? timeAgo(lastFuel.createdAt) : '—';
    $('#suzuki-rt').textContent = lastRT ? (lastRT.value || timeAgo(lastRT.createdAt)) : '—';
    $('#suzuki-pc').textContent = lastPC ? (lastPC.value || timeAgo(lastPC.createdAt)) : '—';

    // Log
    const log = $('#suzuki-log');
    if (!STATE.suzuki.entries.length) {
      log.innerHTML = '<div class="list-empty"><div class="list-empty__title">Sin registros aún.</div><div class="list-empty__sub">La máquina existe. No hay constancia.</div></div>';
    } else {
      const sorted = STATE.suzuki.entries.slice().sort((a, b) => b.createdAt - a.createdAt);
      log.innerHTML = sorted.map(e => `
        <article class="item" data-id="${e.id}">
          <div class="item__main">
            <div class="item__title">${escapeHTML(SUZUKI_TYPES[e.type] || e.type)}</div>
            <div class="item__meta">
              ${e.value ? `<span class="tag tag--accent">${escapeHTML(String(e.value))}</span>` : ''}
              <span class="tag">${fmtDate(e.createdAt)}</span>
            </div>
            ${e.notes ? `<div class="item__notes">${escapeHTML(e.notes)}</div>` : ''}
          </div>
          <div class="item__actions">
            <button class="iconbtn iconbtn--danger" data-del-sz type="button">✕</button>
          </div>
        </article>
      `).join('');
      log.querySelectorAll('[data-del-sz]').forEach(b => {
        b.addEventListener('click', async () => {
          const id = b.closest('.item').dataset.id;
          const ok = await confirmAsync('¿Eliminar registro?', { ok: 'Eliminar' });
          if (!ok) return;
          STATE.suzuki.entries = STATE.suzuki.entries.filter(x => x.id !== id);
          saveState(); toast('Registro eliminado.'); renderAll();
        });
      });
    }

    // Wishlist
    const wl = $('#wishlist');
    if (!STATE.suzuki.wishlist.length) {
      wl.innerHTML = '<div class="list-empty"><div class="list-empty__title">Sin autos azules anotados.</div><div class="list-empty__sub">Anota uno. La fantasía es legal.</div></div>';
    } else {
      wl.innerHTML = STATE.suzuki.wishlist.map(w => `
        <article class="item" data-id="${w.id}">
          <div class="item__main">
            <div class="item__title">${escapeHTML(w.name)}</div>
            ${w.notes ? `<div class="item__notes">${escapeHTML(w.notes)}</div>` : ''}
          </div>
          <div class="item__actions">
            <button class="iconbtn iconbtn--danger" data-del-wl type="button">✕</button>
          </div>
        </article>
      `).join('');
      wl.querySelectorAll('[data-del-wl]').forEach(b => {
        b.addEventListener('click', async () => {
          const id = b.closest('.item').dataset.id;
          const ok = await confirmAsync('¿Eliminar de la wishlist?', { ok: 'Eliminar' });
          if (!ok) return;
          STATE.suzuki.wishlist = STATE.suzuki.wishlist.filter(x => x.id !== id);
          saveState(); toast('Borrado.'); renderAll();
        });
      });
    }
  }

  function openSuzukiAddModal(type) {
    const label = SUZUKI_TYPES[type] || type;
    const isNumeric = (type === 'combustible' || type === 'kilometraje');
    const html = `
      <div class="form">
        <label class="field">
          <span>${isNumeric ? (type === 'combustible' ? 'Monto / litros' : 'Kilometraje actual') : 'Detalle'}</span>
          <input type="${isNumeric ? 'number' : 'text'}" name="value" placeholder="${type === 'combustible' ? 'ej. 25000 (CLP) o 30 (L)' : (type === 'kilometraje' ? 'ej. 124500' : 'ej. vencimiento, taller, etc.')}"/>
        </label>
        <label class="field">
          <span>Notas</span>
          <textarea name="notes" placeholder="Opcional."></textarea>
        </label>
        <button class="cta" data-save type="button">REGISTRAR</button>
      </div>
    `;
    openModal('+ ' + label, html, (root) => {
      $('[data-save]', root).addEventListener('click', () => {
        const value = root.querySelector('[name=value]').value.trim();
        const notes = root.querySelector('[name=notes]').value.trim();
        STATE.suzuki.entries.push({ id: uid(), type, value, notes, createdAt: Date.now() });
        saveState();
        closeModal();
        toast(label + ' registrado.');
        renderAll();
      });
    });
  }

  function openWishlistModal() {
    const html = `
      <div class="form">
        <label class="field">
          <span>Auto / referencia</span>
          <input type="text" name="name" required placeholder="ej. Subaru Impreza WRX azul perla"/>
        </label>
        <label class="field">
          <span>Notas</span>
          <textarea name="notes" placeholder="Por qué te gusta. Datos. Fantasía."></textarea>
        </label>
        <button class="cta" data-save type="button">AGREGAR</button>
      </div>
    `;
    openModal('Wishlist · auto azul', html, (root) => {
      $('[data-save]', root).addEventListener('click', () => {
        const name = root.querySelector('[name=name]').value.trim();
        if (!name) { toast('Falta el nombre.', true); return; }
        const notes = root.querySelector('[name=notes]').value.trim();
        STATE.suzuki.wishlist.push({ id: uid(), name, notes, createdAt: Date.now() });
        saveState();
        closeModal();
        toast('Sumado a la wishlist.');
        renderAll();
      });
    });
  }

  // ============================================================
  // RENDER: LEÓN
  // ============================================================
  function renderLeon() {
    $('#leon-title').textContent = (STATE.config.perro || 'León').toUpperCase();
    const status = computeLeonStatus();
    $('#leon-state-text').textContent = status.label.toLowerCase();

    const lastFood = STATE.leon.entries.filter(e => e.type === 'alimentacion').sort((a, b) => b.createdAt - a.createdAt)[0];
    const lastWalk = STATE.leon.entries.filter(e => e.type === 'paseo').sort((a, b) => b.createdAt - a.createdAt)[0];
    const lastVet = STATE.leon.entries.filter(e => e.type === 'veterinario').sort((a, b) => b.createdAt - a.createdAt)[0];
    $('#leon-feed').textContent = lastFood ? timeAgo(lastFood.createdAt) : '—';
    $('#leon-walk').textContent = lastWalk ? timeAgo(lastWalk.createdAt) : '—';
    $('#leon-vet').textContent = lastVet ? timeAgo(lastVet.createdAt) : '—';

    const log = $('#leon-log');
    if (!STATE.leon.entries.length) {
      log.innerHTML = '<div class="list-empty"><div class="list-empty__title">Sin registros aún.</div><div class="list-empty__sub">León existe. Probablemente.</div></div>';
      return;
    }
    const sorted = STATE.leon.entries.slice().sort((a, b) => b.createdAt - a.createdAt);
    log.innerHTML = sorted.map(e => `
      <article class="item" data-id="${e.id}">
        <div class="item__main">
          <div class="item__title">${escapeHTML(LEON_TYPES[e.type] || e.type)}</div>
          <div class="item__meta">
            <span class="tag">${fmtDate(e.createdAt)}</span>
          </div>
          ${e.notes ? `<div class="item__notes">${escapeHTML(e.notes)}</div>` : ''}
        </div>
        <div class="item__actions">
          <button class="iconbtn iconbtn--danger" data-del-leon type="button">✕</button>
        </div>
      </article>
    `).join('');
    log.querySelectorAll('[data-del-leon]').forEach(b => {
      b.addEventListener('click', async () => {
        const id = b.closest('.item').dataset.id;
        const ok = await confirmAsync('¿Eliminar registro?', { ok: 'Eliminar' });
        if (!ok) return;
        STATE.leon.entries = STATE.leon.entries.filter(x => x.id !== id);
        saveState(); toast('Registro eliminado.'); renderAll();
      });
    });
  }

  function openLeonAddModal(type) {
    const label = LEON_TYPES[type] || type;
    const html = `
      <div class="form">
        <label class="field">
          <span>Notas</span>
          <textarea name="notes" placeholder="Opcional. La bestia entiende menos texto."></textarea>
        </label>
        <button class="cta" data-save type="button">REGISTRAR</button>
      </div>
    `;
    openModal('+ ' + label, html, (root) => {
      $('[data-save]', root).addEventListener('click', () => {
        const notes = root.querySelector('[name=notes]').value.trim();
        STATE.leon.entries.push({ id: uid(), type, notes, createdAt: Date.now() });
        saveState();
        closeModal();
        toast(label + ' registrado.');
        renderAll();
      });
    });
  }

  // ============================================================
  // RENDER: INMUEBLE
  // ============================================================
  function renderInmueble() {
    const list = $('#sectors-list');
    if (!STATE.inmueble.sectors.length) {
      list.innerHTML = '<div class="list-empty"><div class="list-empty__title">Sin sectores.</div><div class="list-empty__sub">Agrega uno. El caos no se ordena solo.</div></div>';
      return;
    }
    list.innerHTML = STATE.inmueble.sectors.map(s => {
      const statusKey = s.status.replace(' ', '-');
      const prio = s.priority || 'media';
      return `
        <article class="sector" data-id="${s.id}">
          <div class="sector__head">
            <div>
              <div class="sector__name">${escapeHTML(s.name)}</div>
              <div style="margin-top:6px; display:flex; gap:6px; flex-wrap:wrap;">
                <span class="status-tag status-tag--${statusKey}">${escapeHTML(s.status)}</span>
                <span class="tag tag--prio-${prio}">${escapeHTML(prio)}</span>
              </div>
            </div>
            <div style="display:flex; gap:6px;">
              <button class="iconbtn" data-edit-sector type="button" aria-label="Editar">✎</button>
              <button class="iconbtn iconbtn--danger" data-del-sector type="button" aria-label="Eliminar">✕</button>
            </div>
          </div>
          <div class="sector__progress">
            <div class="sector__bar"><div class="sector__fill" style="width:${clamp(s.progress || 0, 0, 100)}%"></div></div>
            <span class="sector__progress-num">${clamp(s.progress || 0, 0, 100)}%</span>
          </div>
          ${s.nextAction ? `<div class="sector__notes"><strong style="color:var(--accent); font-family:var(--font-mono); font-size:10.5px; letter-spacing:0.16em;">PRÓXIMA ACCIÓN ▸</strong> ${escapeHTML(s.nextAction)}</div>` : ''}
          ${s.notes ? `<div class="sector__notes">${escapeHTML(s.notes)}</div>` : ''}
        </article>
      `;
    }).join('');

    list.querySelectorAll('[data-edit-sector]').forEach(b => {
      b.addEventListener('click', () => openSectorModal(b.closest('.sector').dataset.id));
    });
    list.querySelectorAll('[data-del-sector]').forEach(b => {
      b.addEventListener('click', async () => {
        const id = b.closest('.sector').dataset.id;
        const ok = await confirmAsync('¿Eliminar sector? Las tareas asociadas no se borran.', { ok: 'Eliminar' });
        if (!ok) return;
        STATE.inmueble.sectors = STATE.inmueble.sectors.filter(s => s.id !== id);
        saveState(); toast('Sector eliminado.'); renderAll();
      });
    });
  }

  function openSectorModal(editId) {
    const editing = editId ? STATE.inmueble.sectors.find(s => s.id === editId) : null;
    const html = `
      <div class="form">
        <label class="field">
          <span>Nombre del sector</span>
          <input type="text" name="name" required value="${escapeHTML(editing ? editing.name : '')}" placeholder="ej. Bodega"/>
        </label>
        <div class="field-row">
          <label class="field">
            <span>Estado</span>
            <select name="status">
              ${SECTOR_STATES.map(st => `<option value="${st}" ${editing && editing.status === st ? 'selected' : (!editing && st === 'caos' ? 'selected' : '')}>${st}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span>Prioridad</span>
            <select name="priority">
              ${PRIORITIES.map(p => `<option value="${p}" ${editing && editing.priority === p ? 'selected' : (!editing && p === 'media' ? 'selected' : '')}>${p}</option>`).join('')}
            </select>
          </label>
        </div>
        <label class="field">
          <span>Progreso (0–100)</span>
          <input type="number" name="progress" min="0" max="100" value="${editing ? (editing.progress || 0) : 0}"/>
        </label>
        <label class="field">
          <span>Próxima acción concreta</span>
          <input type="text" name="nextAction" value="${escapeHTML(editing ? (editing.nextAction || '') : '')}" placeholder="ej. sacar 5 cajas a la basura"/>
        </label>
        <label class="field">
          <span>Notas</span>
          <textarea name="notes" placeholder="Lo justo. No la biografía.">${escapeHTML(editing ? (editing.notes || '') : '')}</textarea>
        </label>
        <button class="cta" data-save type="button">${editing ? 'GUARDAR CAMBIOS' : 'AGREGAR SECTOR'}</button>
      </div>
    `;
    openModal(editing ? 'Editar sector' : 'Nuevo sector', html, (root) => {
      $('[data-save]', root).addEventListener('click', () => {
        const name = root.querySelector('[name=name]').value.trim();
        if (!name) { toast('Falta el nombre.', true); return; }
        const data = {
          name,
          status: root.querySelector('[name=status]').value,
          priority: root.querySelector('[name=priority]').value,
          progress: clamp(Number(root.querySelector('[name=progress]').value) || 0, 0, 100),
          nextAction: root.querySelector('[name=nextAction]').value.trim(),
          notes: root.querySelector('[name=notes]').value.trim()
        };
        if (editing) {
          Object.assign(editing, data);
        } else {
          STATE.inmueble.sectors.push(Object.assign({ id: uid(), tasks: [], recovered: false }, data));
        }
        saveState();
        closeModal();
        toast(editing ? 'Sector actualizado.' : 'Sector agregado.');
        renderAll();
      });
    });
  }

  // ============================================================
  // RENDER: CONFIG
  // ============================================================
  function renderConfig() {
    const f = $('#config-form');
    const c = STATE.config;
    f.elements['incomeSeed'].value = c.incomeSeed;
    f.elements['incomePia'].value = c.incomePia;
    f.elements['payday'].value = c.payday;
    f.elements['pensionHijo1'].value = c.pensionHijo1;
    f.elements['pensionHijo2'].value = c.pensionHijo2;
    f.elements['pensionMadre'].value = c.pensionMadre;
    f.elements['auto'].value = c.auto;
    f.elements['perro'].value = c.perro;
    f.elements['trabajoPia'].value = c.trabajoPia;
    f.elements['horaLevantarse'].value = c.horaLevantarse;
    f.elements['horaBuscarPia'].value = c.horaBuscarPia;
    f.elements['direccion'].value = c.direccion;
  }

  // ============================================================
  // 20-MIN TIMER
  // ============================================================
  let timerInterval = null;
  let timerEnd = 0;

  function startTimer20() {
    const dur = 20 * 60 * 1000;
    timerEnd = Date.now() + dur;
    $('#timer').classList.remove('hidden');
    $('#timer').classList.remove('is-done');
    updateTimerDisplay();
    timerInterval = setInterval(updateTimerDisplay, 1000);
  }

  function updateTimerDisplay() {
    const remaining = Math.max(0, timerEnd - Date.now());
    const m = Math.floor(remaining / 60000);
    const s = Math.floor((remaining % 60000) / 1000);
    $('#timer-count').textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    if (remaining <= 0) finishTimer();
  }

  function finishTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    $('#timer').classList.add('is-done');
    $('#timer-count').textContent = 'OK';
    STATE.stats.missions20Completed = (STATE.stats.missions20Completed || 0) + 1;
    saveState();
    toast('Veinte minutos. Hecho. Misión completada.');
    setTimeout(() => {
      $('#timer').classList.add('hidden');
      $('#timer').classList.remove('is-done');
      renderAll();
    }, 2400);
  }

  function stopTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = null;
    $('#timer').classList.add('hidden');
    toast('Misión abortada. La realidad llamó.');
  }

  // ============================================================
  // ONE-THING MODE
  // ============================================================
  function openOneThing() {
    const m = nextMission();
    if (!m) {
      const html = `
        <p style="color:var(--text); font-size:14.5px;">No hay misiones activas. El caos no presenta oferta.</p>
        <button class="cta" id="ot-create" type="button">CREAR MISIÓN</button>
      `;
      openModal('Una sola cosa', html, (root) => {
        $('#ot-create', root).addEventListener('click', () => { closeModal(); navTo('misiones'); openMissionModal(); });
      });
      return;
    }
    const html = `
      <div style="text-align:center; padding:8px 0;">
        <div style="font-family:var(--font-mono); font-size:10.5px; letter-spacing:0.18em; color:var(--text-dim); text-transform:uppercase;">PRIORIDAD ${escapeHTML(m.priority).toUpperCase()}</div>
        <h3 style="font-family:var(--font-display); font-size:24px; margin:10px 0; color:var(--accent); letter-spacing:0.02em;">${escapeHTML(m.name)}</h3>
        <div style="display:flex; gap:6px; justify-content:center; flex-wrap:wrap; margin-bottom:14px;">
          <span class="tag tag--accent">${escapeHTML(m.category)}</span>
          ${m.duration ? `<span class="tag">${m.duration} min</span>` : ''}
          ${m.sector ? `<span class="tag">${escapeHTML(m.sector)}</span>` : ''}
        </div>
        ${m.notes ? `<p style="color:var(--text-dim); font-size:13px; max-width:42ch; margin:0 auto 14px;">${escapeHTML(m.notes)}</p>` : ''}
        <p style="color:var(--text-dim); font-style:italic; font-size:13px;">El sistema exige una victoria pequeña.</p>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:8px;">
        <button class="cta cta--ghost" id="ot-skip" type="button">CERRAR</button>
        <button class="cta" id="ot-done" type="button">COMPLETAR</button>
      </div>
      <button class="cta cta--small" id="ot-timer" type="button" style="margin-top:10px; width:100%;">INICIAR 20 MIN</button>
    `;
    openModal('Una sola cosa', html, (root) => {
      $('#ot-skip', root).addEventListener('click', closeModal);
      $('#ot-done', root).addEventListener('click', () => {
        m.completed = true;
        m.completedAt = Date.now();
        saveState();
        closeModal();
        toast(COMPLETION_LINES[Math.floor(Math.random() * COMPLETION_LINES.length)]);
        renderAll();
      });
      $('#ot-timer', root).addEventListener('click', () => {
        closeModal();
        startTimer20();
      });
    });
  }

  // ============================================================
  // CONFIG SAVE
  // ============================================================
  function saveConfig(e) {
    e.preventDefault();
    const f = e.target;
    const c = STATE.config;
    c.incomeSeed = Number(f.elements['incomeSeed'].value) || 0;
    c.incomePia = Number(f.elements['incomePia'].value) || 0;
    c.payday = Number(f.elements['payday'].value) || 15;
    c.pensionHijo1 = Number(f.elements['pensionHijo1'].value) || 0;
    c.pensionHijo2 = Number(f.elements['pensionHijo2'].value) || 0;
    c.pensionMadre = Number(f.elements['pensionMadre'].value) || 0;
    c.auto = f.elements['auto'].value.trim() || 'Suzuki Swift';
    c.perro = f.elements['perro'].value.trim() || 'León';
    c.trabajoPia = f.elements['trabajoPia'].value.trim();
    c.horaLevantarse = f.elements['horaLevantarse'].value || '06:00';
    c.horaBuscarPia = f.elements['horaBuscarPia'].value || '18:00';
    c.direccion = f.elements['direccion'].value.trim();
    saveState();
    toast('Configuración guardada.');
    renderAll();
  }

  async function resetAll() {
    const ok1 = await confirmAsync('Esto borra TODOS los datos: gastos, misiones, registros, sectores, configuración. ¿Seguro?', { ok: 'BORRAR TODO' });
    if (!ok1) return;
    const ok2 = await confirmAsync('Última confirmación. No hay vuelta atrás.', { ok: 'SÍ, BORRAR' });
    if (!ok2) return;
    localStorage.removeItem(STORAGE_KEY);
    STATE = defaultState();
    saveState();
    toast('Sistema reseteado. Bienvenido al caos original.');
    renderAll();
  }

  // ============================================================
  // EVENT WIRING
  // ============================================================
  function bindEvents() {
    // Tab bar
    $$('.tab').forEach(t => {
      t.addEventListener('click', () => navTo(t.dataset.tab));
    });

    // Drawer items
    $$('.drawer__item').forEach(it => {
      it.addEventListener('click', () => navTo(it.dataset.tab));
    });
    $('#drawer-close').addEventListener('click', () => {
      $('#drawer').classList.add('hidden');
      document.body.style.overflow = '';
    });
    $('#drawer').addEventListener('click', (e) => {
      if (e.target === $('#drawer')) {
        $('#drawer').classList.add('hidden');
        document.body.style.overflow = '';
      }
    });

    // data-goto buttons (dashboard cards / panels)
    document.addEventListener('click', (e) => {
      const goto = e.target.closest('[data-goto]');
      if (goto) navTo(goto.dataset.goto);
    });

    // Modal close
    $$('[data-modal-close]').forEach(el => el.addEventListener('click', closeModal));

    // Dashboard buttons
    $('#btn-20min').addEventListener('click', startTimer20);
    $('#btn-one-thing').addEventListener('click', openOneThing);

    // Timer stop
    $('#timer-stop').addEventListener('click', stopTimer);

    // Finanzas tabs
    $$('[data-fin-tab]').forEach(b => {
      b.addEventListener('click', () => {
        STATE.ui.finTab = b.dataset.finTab;
        saveState();
        renderFinanzas();
      });
    });
    $('#btn-add-gasto').addEventListener('click', () => openGastoModal());
    $('#f-filter-cat').addEventListener('change', (e) => { STATE.ui.finCatFilter = e.target.value; saveState(); renderFinanzasGastos(); });
    $('#f-filter-tipo').addEventListener('change', (e) => { STATE.ui.finTipoFilter = e.target.value; saveState(); renderFinanzasGastos(); });

    // Misiones
    $('#btn-add-mision').addEventListener('click', () => openMissionModal());
    $$('[data-mis-filter]').forEach(b => {
      b.addEventListener('click', () => {
        STATE.ui.misFilter = b.dataset.misFilter;
        saveState();
        renderMisiones();
      });
    });
    $('#mis-cat').addEventListener('change', (e) => { STATE.ui.misCatFilter = e.target.value; saveState(); renderMisiones(); });

    // Rutina
    $('#btn-rutina-reset').addEventListener('click', async () => {
      const ok = await confirmAsync('¿Reiniciar rutina del día? Se desmarcan todos los ítems.', { ok: 'Reiniciar' });
      if (!ok) return;
      resetRutina();
      toast('Rutina reiniciada.');
      renderAll();
    });

    // Suzuki
    $$('[data-suzuki-add]').forEach(b => {
      b.addEventListener('click', () => openSuzukiAddModal(b.dataset.suzukiAdd));
    });
    $('#btn-add-wish').addEventListener('click', openWishlistModal);

    // León
    $$('[data-leon-add]').forEach(b => {
      b.addEventListener('click', () => openLeonAddModal(b.dataset.leonAdd));
    });

    // Inmueble
    $('#btn-add-sector').addEventListener('click', () => openSectorModal());

    // Config
    $('#config-form').addEventListener('submit', saveConfig);
    $('#btn-reset').addEventListener('click', resetAll);

    // Live clock for dashboard
    setInterval(() => {
      if (STATE.ui.currentTab === 'dashboard') {
        const now = new Date();
        const t = $('#hero-time');
        if (t) t.textContent = now.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
      }
    }, 30000);

    // Esc to close modal/drawer
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!$('#modal').classList.contains('hidden')) closeModal();
        else if (!$('#drawer').classList.contains('hidden')) {
          $('#drawer').classList.add('hidden'); document.body.style.overflow = '';
        }
      }
    });
  }

  // ============================================================
  // SERVICE WORKER
  // ============================================================
  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js')
        .catch(err => console.warn('SW registration failed:', err));
    });
  }

  // ============================================================
  // INIT
  // ============================================================
  function init() {
    loadState();
    ensureTodayRoutine();
    checkStreakBreak();
    saveState();
    bindEvents();
    navTo(STATE.ui.currentTab || 'dashboard');
    renderAll();
    registerSW();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
