/* =========================================================
   Adventskalender für Niki – Logik, Animationen, Sound
   ========================================================= */
(() => {
  'use strict';

  const K = window.KALENDER;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  const REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STORE_KEY = 'niki-advent-' + K.jahr;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const paras = t => esc(t).split(/\n\s*\n/).map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- Datum & Fortschritt ---------- */

  // Nur zum Testen: ?tag=5 tut so, als wäre der 5. Dezember. ?reset löscht geöffnete Türchen.
  const TEST_DAY = params.has('tag') ? clamp(parseInt(params.get('tag'), 10) || 0, 0, 24) : null;
  if (params.has('reset')) { try { localStorage.removeItem(STORE_KEY); } catch (e) { /* egal */ } }

  function unlockedUpTo() {
    if (TEST_DAY !== null) return TEST_DAY;
    const d = new Date();
    const y = d.getFullYear(), m = d.getMonth(), day = d.getDate();
    if (y > K.jahr) return 24;
    if (y < K.jahr || m < 11) return 0;
    return Math.min(day, 24);
  }

  let opened = new Set();
  try { opened = new Set(JSON.parse(localStorage.getItem(STORE_KEY) || '[]')); } catch (e) { opened = new Set(); }
  const saveOpened = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify([...opened])); } catch (e) { /* privat-modus */ } };
  const markOpened = day => { if (!opened.has(day)) { opened.add(day); saveOpened(); } };

  /* ---------- Aussehen der Geschenke ---------- */

  const PALETTE = [
    { box: '#1f3a6b', rib: '#dfe4ee', pat: 'pat-dots' },      // 0 nachtblau / silber
    { box: '#eef1f6', rib: '#2f5d4a', pat: 'pat-dark-dots' }, // 1 weiß / grün
    { box: '#8fb9a0', rib: '#ffffff', pat: 'pat-stripes' },   // 2 salbei / weiß
    { box: '#1b1d24', rib: '#c9d1de', pat: 'pat-sprinkle' },  // 3 schwarz / silber
    { box: '#f2c6d3', rib: '#ffffff', pat: 'pat-dots' },      // 4 pastellrosa / weiß
    { box: '#cbbfe8', rib: '#f4f6fb', pat: '' },              // 5 lavendel / weiß
    { box: '#bfe6d6', rib: '#e79bb3', pat: 'pat-stripes' },   // 6 mint / rosé
    { box: '#2f5d4a', rib: '#e6c372', pat: 'pat-sprinkle' },  // 7 tannengrün / gold
    { box: '#bcd6f2', rib: '#ffffff', pat: 'pat-dots' },      // 8 babyblau / weiß
    { box: '#c9d1de', rib: '#1f3a6b', pat: 'pat-stripes' },   // 9 silber / nachtblau
    { box: '#8e2a3a', rib: '#e6c372', pat: 'pat-sprinkle' },  // 10 bordeaux / gold
    { box: '#f7f3ea', rib: '#d4af37', pat: 'pat-dark-dots' }  // 11 creme / gold (Finale)
  ];
  const DAY_STYLE = { 1: 0, 2: 4, 3: 7, 4: 1, 5: 6, 6: 10, 7: 2, 8: 5, 9: 9, 10: 0, 11: 3, 12: 8, 13: 4, 14: 7, 15: 1, 16: 6, 17: 10, 18: 3, 19: 2, 20: 5, 21: 8, 22: 9, 23: 4, 24: 11 };
  const CROSS = new Set([2, 5, 6, 8, 10, 11, 14, 17, 20, 23, 24]);
  const BIG = new Set([6, 10, 14, 24]);
  const ORDER = [7, 15, 1, 22, 10, 3, 18, 24, 12, 5, 20, 8, 14, 2, 17, 11, 6, 21, 9, 16, 4, 23, 13, 19];
  const pal = day => PALETTE[DAY_STYLE[day]] || PALETTE[0];

  const HEART_PATH = 'M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.6 4.5c2.1 0 3.6 1.2 4.4 2.6.8-1.4 2.3-2.6 4.4-2.6 3.6 0 5.7 3.8 4.2 7.2C19.5 16.4 12 21 12 21z';

  const BOW = `<svg class="g-bow" viewBox="0 0 100 60" aria-hidden="true">
    <g class="bow-t"><path class="rib" d="M46 34 L33 58 L40 55.5 L43.5 60 L53 37 Z"/><path class="rib" d="M54 34 L67 58 L60 55.5 L56.5 60 L47 37 Z"/><path class="shade" d="M46 34 L33 58 L40 55.5 Z"/></g>
    <g class="bow-l"><path class="rib" d="M50 33 C 38 10, 8 4, 9 24 C 10 40, 34 40, 50 33 Z"/><path class="shade" d="M50 33 C 40 22, 22 16, 20 26 C 22 33, 38 35, 50 33 Z"/><path class="shine" d="M16 18 C 20 12, 30 12, 36 17 C 28 15, 22 16, 16 18 Z"/></g>
    <g class="bow-r"><path class="rib" d="M50 33 C 62 10, 92 4, 91 24 C 90 40, 66 40, 50 33 Z"/><path class="shade" d="M50 33 C 60 22, 78 16, 80 26 C 78 33, 62 35, 50 33 Z"/><path class="shine" d="M84 18 C 80 12, 70 12, 64 17 C 72 15, 78 16, 84 18 Z"/></g>
    <g class="bow-k"><rect class="rib" x="42" y="25" width="16" height="15" rx="5"/><rect class="shade" x="42" y="34" width="16" height="6" rx="3"/></g>
  </svg>`;

  const SEAL = `<span class="g-seal ready" role="button" aria-label="Siegel brechen">
    <span class="seal-half l"><svg viewBox="0 0 24 24"><path d="${HEART_PATH}"/></svg></span>
    <span class="seal-half r"><svg viewBox="0 0 24 24"><path d="${HEART_PATH}"/></svg></span>
  </span>`;

  const giftHTML = (day, num = true) => `<span class="gift">
      <span class="g-shadow"></span><span class="g-glow"></span>
      <span class="g-body"></span><span class="g-inside"></span><span class="g-heart">♥</span>
      <span class="g-lid"></span>${BOW}
      ${num ? `<span class="g-num">${day}</span>` : ''}
    </span>`;

  const PENGUIN = `<svg class="penguin" viewBox="0 0 140 150" aria-hidden="true">
    <ellipse cx="70" cy="143" rx="40" ry="6" fill="rgba(26,43,85,.15)"/>
    <g class="peng-body">
      <path d="M36 72 C 18 90, 16 110, 24 120 C 30 106, 36 94, 42 84 Z" fill="#1b1d24"/>
      <g class="flip-r"><path d="M104 72 C 122 80, 132 96, 128 110 C 120 100, 110 92, 98 84 Z" fill="#1b1d24"/></g>
      <ellipse cx="70" cy="90" rx="38" ry="50" fill="#1b1d24"/>
      <ellipse cx="70" cy="98" rx="26" ry="38" fill="#fbf7ef"/>
      <ellipse cx="58" cy="139" rx="11" ry="4.5" fill="#f2a33a"/><ellipse cx="82" cy="139" rx="11" ry="4.5" fill="#f2a33a"/>
      <circle cx="70" cy="48" r="30" fill="#1b1d24"/>
      <ellipse cx="70" cy="56" rx="20" ry="17" fill="#fbf7ef"/>
      <circle cx="61" cy="50" r="4" fill="#1b1d24"/><circle cx="79" cy="50" r="4" fill="#1b1d24"/>
      <circle cx="62.4" cy="48.6" r="1.4" fill="#fff"/><circle cx="80.4" cy="48.6" r="1.4" fill="#fff"/>
      <ellipse cx="56" cy="59" rx="4.5" ry="2.6" fill="#f4a6bd" opacity=".85"/><ellipse cx="84" cy="59" rx="4.5" ry="2.6" fill="#f4a6bd" opacity=".85"/>
      <path d="M64 57 L76 57 L70 65 Z" fill="#f2a33a"/>
      <path d="M43 72 Q70 84 97 72 L97 80 Q70 92 43 80 Z" fill="#2f5d4a"/>
      <path d="M84 78 L93 103 L82 100 Z" fill="#2f5d4a"/>
      <path d="M46 36 Q70 -2 94 36 Z" fill="#8fb9a0"/>
      <rect x="43" y="31" width="54" height="9" rx="4.5" fill="#eef1f6"/>
      <circle cx="70" cy="9" r="6.5" fill="#fff"/>
    </g>
  </svg>`;

  /* =========================================================
     SOUND – Spieluhr-Melodie & Effekte (alles live erzeugt)
     ========================================================= */
  const Sound = (() => {
    let ctx = null, master, music, sfx, conv, noiseBuf;
    let on = (() => { try { return localStorage.getItem('niki-sound') !== 'off'; } catch (e) { return true; } })();
    let timer = null, loopStart = 0, idx = 0, lastScratch = 0;
    const MUSIC_VOL = 0.2, SFX_VOL = 0.55;

    const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
    const freq = n => { const m = n.match(/^([A-G]#?)(\d)$/); const midi = 12 * (+m[2] + 1) + NOTE[m[1]]; return 440 * Math.pow(2, (midi - 69) / 12); };

    // Eigene kleine Spieluhr-Melodie (3/4-Takt)
    const BPM = 84, BEAT = 60 / BPM;
    const MELODY = [
      ['E5', 1], ['G5', 1], ['C6', 1], ['B5', 1.5], ['A5', .5], ['G5', 1],
      ['A5', 1], ['C6', 1], ['E6', 1], ['D6', 2], ['C6', 1],
      ['A5', 1], ['F5', 1], ['A5', 1], ['C6', 1.5], ['B5', .5], ['A5', 1],
      ['G5', 1], ['B5', 1], ['D6', 1], ['G5', 3],
      ['E5', 1], ['G5', 1], ['C6', 1], ['B5', 1.5], ['G5', .5], ['E5', 1],
      ['F5', 1], ['A5', 1], ['C6', 1], ['D6', 1], ['C6', 1], ['A5', 1],
      ['G5', 1], ['E5', 1], ['C6', 1], ['D6', 1.5], ['B5', .5], ['G5', 1],
      ['A5', 1], ['B5', 1], ['D6', 1], ['C6', 3]
    ];
    const CHORDS = { C: ['C3', 'G3', 'E4'], Am: ['A2', 'E3', 'C4'], F: ['F2', 'C3', 'A3'], G: ['G2', 'D3', 'B3'], Em: ['E3', 'B3', 'G4'], Dm: ['D3', 'A3', 'F4'] };
    const PROG = ['C', 'C', 'Am', 'Am', 'F', 'F', 'G', 'G', 'C', 'Em', 'F', 'Dm', 'C', 'G', 'G', 'C'];
    const EVENTS = (() => {
      const ev = []; let t = 0;
      MELODY.forEach(([n, d]) => { ev.push({ t, f: freq(n), vol: .42, dur: 1.9 }); t += d; });
      PROG.forEach((c, bar) => {
        const tones = CHORDS[c];
        tones.forEach((n, k) => ev.push({ t: bar * 3 + k, f: freq(n), vol: k === 0 ? .3 : .17, dur: 2.2 }));
      });
      return ev.sort((a, b) => a.t - b.t);
    })();
    const LOOP_BEATS = 48;

    function impulse(sec, decay) {
      const rate = ctx.sampleRate, len = Math.floor(rate * sec), b = ctx.createBuffer(2, len, rate);
      for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
      return b;
    }

    function init() {
      if (ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination);
      conv = ctx.createConvolver(); conv.buffer = impulse(2.4, 2.4);
      const wet = ctx.createGain(); wet.gain.value = .32; conv.connect(wet); wet.connect(master);
      music = ctx.createGain(); music.gain.value = on ? MUSIC_VOL : 0; music.connect(master); music.connect(conv);
      sfx = ctx.createGain(); sfx.gain.value = on ? SFX_VOL : 0; sfx.connect(master); sfx.connect(conv);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      document.addEventListener('visibilitychange', () => {
        if (!ctx) return;
        if (document.hidden) ctx.suspend(); else if (on) ctx.resume();
      });
      return true;
    }

    function tone(f, t, vol, dur, dest, type = 'sine') {
      const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain();
      o.type = type; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 4.02;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
      g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(vol * .18, t + .004); g2.gain.exponentialRampToValueAtTime(.0004, t + dur * .3);
      o.connect(g); o2.connect(g2); g.connect(dest); g2.connect(dest);
      o.start(t); o2.start(t); o.stop(t + dur + .05); o2.stop(t + dur + .05);
    }

    function noise(t, dur, vol, filterType, f, q = 1, fEnd) {
      const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
      const fl = ctx.createBiquadFilter(); fl.type = filterType; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
      if (fEnd) fl.frequency.exponentialRampToValueAtTime(fEnd, t + dur);
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
      s.connect(fl); fl.connect(g); g.connect(sfx);
      s.start(t, Math.random() * .5); s.stop(t + dur + .05);
    }

    function schedule() {
      const ahead = ctx.currentTime + .5;
      while (loopStart + EVENTS[idx].t * BEAT < ahead) {
        const e = EVENTS[idx];
        tone(e.f, loopStart + e.t * BEAT, e.vol, e.dur, music);
        idx++;
        if (idx >= EVENTS.length) { idx = 0; loopStart += LOOP_BEATS * BEAT; }
      }
    }
    function startMusic() {
      if (timer || !ctx) return;
      music.gain.cancelScheduledValues(ctx.currentTime);
      music.gain.setTargetAtTime(MUSIC_VOL, ctx.currentTime, .3);
      loopStart = ctx.currentTime + .2; idx = 0;
      schedule(); timer = setInterval(schedule, 120);
      updateBtn();
    }
    function stopMusic() { clearInterval(timer); timer = null; updateBtn(); }

    function updateBtn() {
      const b = $('#soundBtn'); if (!b) return;
      b.classList.toggle('muted', !on);
      b.classList.toggle('playing', on && !!timer);
    }

    const ready = () => ctx && on;

    return {
      unlock() {
        if (!init()) return;
        if (ctx.state !== 'running') ctx.resume();
        // iOS: einmal einen stillen Ton abspielen
        const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0);
        if (on) startMusic();
      },
      toggle() {
        on = !on;
        try { localStorage.setItem('niki-sound', on ? 'on' : 'off'); } catch (e) { /* egal */ }
        if (!init()) return;
        const t = ctx.currentTime;
        music.gain.cancelScheduledValues(t); sfx.gain.cancelScheduledValues(t);
        music.gain.setTargetAtTime(on ? MUSIC_VOL : 0, t, .15);
        sfx.gain.setTargetAtTime(on ? SFX_VOL : 0, t, .05);
        if (on) { ctx.resume(); startMusic(); } else { setTimeout(() => { if (!on) stopMusic(); }, 600); }
        updateBtn();
      },
      pauseMusic() { if (on && timer) { stopMusic(); music.gain.setTargetAtTime(0, ctx.currentTime, .2); } },
      resumeMusic() { if (on && ctx && !timer) startMusic(); },
      updateBtn,
      chime() {
        if (!ready()) return; const t = ctx.currentTime;
        ['C6', 'E6', 'G6', 'C7', 'E7'].forEach((n, i) => tone(freq(n), t + i * .075, .35, 1.6, sfx));
        this.bells(t + .05);
      },
      bells(t0) {
        if (!ready()) return; const t = t0 || ctx.currentTime;
        for (let k = 0; k < 6; k++) noise(t + k * .1 + rand(0, .03), .14, .3, 'bandpass', rand(6000, 8000), 2.5);
      },
      pop(v = 1) {
        if (!ready()) return; const t = ctx.currentTime;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(130, t + .14);
        g.gain.setValueAtTime(.5 * v, t); g.gain.exponentialRampToValueAtTime(.001, t + .2);
        o.connect(g); g.connect(sfx); o.start(t); o.stop(t + .25);
        noise(t, .05, .2 * v, 'highpass', 2000);
      },
      crack(v = 1) {
        if (!ready()) return; const t = ctx.currentTime;
        noise(t, .09, .7 * v, 'highpass', 1400, .8); noise(t + .05, .07, .4 * v, 'bandpass', 2600, 1.2);
      },
      swish(v = 1) { if (!ready()) return; noise(ctx.currentTime, .38, .28 * v, 'bandpass', 600, 1.4, 3800); },
      boop() {
        if (!ready()) return; const t = ctx.currentTime;
        tone(freq('E5'), t, .3, .35, sfx, 'triangle'); tone(freq('C5'), t + .14, .3, .5, sfx, 'triangle');
      },
      win() { if (!ready()) return; const t = ctx.currentTime; ['C6', 'E6', 'G6', 'C7'].forEach((n, i) => tone(freq(n), t + i * .08, .32, 1.2, sfx)); },
      wrong() {
        if (!ready()) return; const t = ctx.currentTime;
        const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle';
        o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(200, t + .28);
        g.gain.setValueAtTime(.22, t); g.gain.exponentialRampToValueAtTime(.001, t + .35);
        o.connect(g); g.connect(sfx); o.start(t); o.stop(t + .4);
      },
      scratch() {
        if (!ready()) return; const now = performance.now(); if (now - lastScratch < 70) return; lastScratch = now;
        noise(ctx.currentTime, .05, .08, 'bandpass', rand(2500, 4000), 1.5);
      },
      boom() { if (!ready()) return; const t = ctx.currentTime; noise(t, .7, .35, 'lowpass', 500, .7, 120); noise(t + .1, .5, .12, 'highpass', 5000); },
      fanfare() {
        if (!ready()) return; const t = ctx.currentTime;
        ['C5', 'E5', 'G5', 'C6', 'E6', 'G6', 'C7'].forEach((n, i) => tone(freq(n), t + i * .09, .3, 2.2, sfx));
        ['C4', 'G4', 'E5'].forEach(n => tone(freq(n), t + .7, .25, 3, sfx));
        this.bells(t + .6);
      }
    };
  })();

  /* =========================================================
     EFFEKTE – Konfetti, Sterne, Herzen, Schnee, Glitzer, Feuerwerk
     ========================================================= */
  const FX = (() => {
    const cv = $('#fx'), ctx = cv.getContext('2d');
    let W = 0, H = 0, parts = [], rockets = [], raf = 0, rainSpec = null, fwUntil = 0, nextRocket = 0;
    const COLORS = {
      konfetti: ['#ffffff', '#d9dee8', '#8fe3c3', '#f2c6d3', '#ffd98a', '#bcd6f2', '#5aa080', '#cbbfe8'],
      sterne: ['#ffe6a3', '#ffffff', '#d9dee8', '#ffd36b'],
      herzen: ['#ff9fbf', '#ff6f9a', '#ffffff', '#f2c6d3', '#e8456f'],
      schnee: ['#ffffff', '#e6f1fb', '#cfe3ff'],
      glitzer: ['#ffe6a3', '#ffd36b', '#fff6d8', '#ffffff']
    };
    const FW = ['#ffe6a3', '#ffffff', '#ff9fbf', '#8fe3c3', '#bcd6f2', '#ffd36b', '#cbbfe8'];
    const PHYS = {
      konfetti: { g: .15, drag: .985 }, sterne: { g: .07, drag: .975 }, herzen: { g: -.03, drag: .968 },
      schnee: { g: .035, drag: .97 }, glitzer: { g: .05, drag: .955 }, spark: { g: .045, drag: .983 }
    };

    function resize() { W = innerWidth; H = innerHeight; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
    addEventListener('resize', resize); resize();

    function make(type, x, y, vx, vy, color) {
      const size = { konfetti: rand(7, 12), sterne: rand(6, 12), herzen: rand(9, 16), schnee: rand(6, 11), glitzer: rand(4, 8), spark: rand(1.4, 2.6) }[type];
      return { type, x, y, vx, vy, size, life: 0, max: type === 'spark' ? rand(55, 90) : rand(80, 140), rot: rand(0, 6.28), vr: rand(-.15, .15), tw: rand(0, 6.28), color: color || pick(COLORS[type] || FW) };
    }

    function burst(type, x, y, n = 60) {
      if (REDUCED) n = Math.round(n / 3);
      for (let i = 0; i < n; i++) {
        const a = rand(0, Math.PI * 2), s = rand(2, 9);
        parts.push(make(type, x, y, Math.cos(a) * s, Math.sin(a) * s - rand(1, 4)));
      }
      start();
    }
    function rain(type, ms = 2600) { rainSpec = { type, end: performance.now() + ms }; start(); }
    function fireworks(ms = 12000) { fwUntil = performance.now() + (REDUCED ? 3000 : ms); nextRocket = 0; start(); }
    function stopFireworks() { fwUntil = 0; rockets = []; parts = parts.filter(p => p.type !== 'spark'); }

    function star(r) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); }
    function heart(s) { ctx.beginPath(); ctx.moveTo(0, s * .35); ctx.bezierCurveTo(-s * 1.1, -s * .3, -s * .45, -s * 1.05, 0, -s * .38); ctx.bezierCurveTo(s * .45, -s * 1.05, s * 1.1, -s * .3, 0, s * .35); ctx.closePath(); }
    function flake(r) { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, c = Math.cos(a), s = Math.sin(a); ctx.moveTo(0, 0); ctx.lineTo(c * r, s * r); ctx.moveTo(c * r * .55, s * r * .55); ctx.lineTo(Math.cos(a + .6) * r * .8, Math.sin(a + .6) * r * .8); ctx.moveTo(c * r * .55, s * r * .55); ctx.lineTo(Math.cos(a - .6) * r * .8, Math.sin(a - .6) * r * .8); } }
    function sparkle(r) { ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(0, 0, r, 0); ctx.quadraticCurveTo(0, 0, 0, r); ctx.quadraticCurveTo(0, 0, -r, 0); ctx.quadraticCurveTo(0, 0, 0, -r); ctx.closePath(); }

    function explode(x, y) {
      const c1 = pick(FW), c2 = pick(FW);
      if (Math.random() < .45) {
        const n = 64, sc = rand(.24, .32);
        for (let i = 0; i < n; i++) {
          const t = i / n * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3), hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          parts.push(make('spark', x, y, hx * sc, hy * sc, i % 2 ? c1 : '#ff9fbf'));
        }
      } else {
        const n = 70;
        for (let i = 0; i < n; i++) {
          const a = i / n * Math.PI * 2, s = rand(3.2, 6.2);
          parts.push(make('spark', x, y, Math.cos(a) * s, Math.sin(a) * s, i % 3 ? c1 : c2));
        }
      }
      for (let i = 0; i < 14; i++) parts.push(make('glitzer', x, y, rand(-3, 3), rand(-3, 3)));
      Sound.boom();
    }

    function frame(now) {
      raf = 0;
      const fw = now < fwUntil;
      if (fw || rockets.length) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'source-over';
      } else ctx.clearRect(0, 0, W, H);

      if (rainSpec) {
        if (now > rainSpec.end) rainSpec = null;
        else if (Math.random() < (REDUCED ? .35 : .8)) {
          const up = rainSpec.type === 'herzen';
          const p = make(rainSpec.type, rand(0, W), up ? H + 12 : -12, rand(-.6, .6), up ? -rand(2, 3.5) : rand(2.5, 4.5));
          p.rain = true; p.max = 900;
          parts.push(p);
        }
      }

      if (fw && now > nextRocket) {
        const ty = rand(H * .1, H * .42), g = .12;
        rockets.push({ x: rand(W * .15, W * .85), y: H + 8, vx: rand(-1, 1), vy: -Math.sqrt(2 * g * (H + 8 - ty)), c: pick(FW) });
        nextRocket = now + rand(380, 820);
      }

      ctx.globalCompositeOperation = 'lighter';
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.vy += .12; r.x += r.vx; r.y += r.vy;
        ctx.fillStyle = r.c; ctx.beginPath(); ctx.arc(r.x, r.y, 2.4, 0, 7); ctx.fill();
        if (Math.random() < .6) parts.push(make('spark', r.x, r.y, rand(-.4, .4), rand(.5, 1.5), '#ffe6a3'));
        if (r.vy >= -.6) { explode(r.x, r.y); rockets.splice(i, 1); }
      }

      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i], ph = PHYS[p.type];
        p.life++;
        if (p.rain) { p.vx *= .99; p.vy = p.vy * .995 + ph.g * .3; if (p.type === 'herzen') p.vy = Math.min(p.vy, -1.6); else p.vy = Math.max(p.vy, 1.8); }
        else { p.vx *= ph.drag; p.vy = p.vy * ph.drag + ph.g; }
        if (p.type === 'konfetti') { p.tw += .12; p.vx += Math.sin(p.tw) * .1; }
        if (p.type === 'schnee') { p.tw += .05; p.vx += Math.sin(p.tw) * .04; }
        p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        const a = p.rain ? clamp(p.life / 10, 0, 1) * .9 : p.life < 8 ? p.life / 8 : clamp(1 - (p.life - p.max * .6) / (p.max * .4), 0, 1);
        if (p.life > p.max || p.y > H + 40 || p.y < (p.rain ? -80 : -60)) { parts.splice(i, 1); continue; }
        ctx.globalAlpha = a;
        if (p.type === 'spark') {
          ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill();
          continue;
        }
        ctx.globalCompositeOperation = p.type === 'glitzer' ? 'lighter' : 'source-over';
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        switch (p.type) {
          case 'konfetti': ctx.scale(1, Math.cos(p.tw * 1.3)); ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * .6); break;
          case 'sterne': star(p.size); ctx.fillStyle = p.color; ctx.fill(); break;
          case 'herzen': ctx.rotate(-p.rot * .85); heart(p.size); ctx.fillStyle = p.color; ctx.fill(); break;
          case 'schnee': flake(p.size); ctx.strokeStyle = p.color; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; ctx.stroke(); break;
          case 'glitzer': p.tw += .3; sparkle(p.size * (.55 + .45 * Math.abs(Math.sin(p.tw)))); ctx.fillStyle = p.color; ctx.fill(); break;
        }
        ctx.restore();
        ctx.globalCompositeOperation = 'lighter';
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';

      if (parts.length || rockets.length || rainSpec || now < fwUntil) raf = requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, W, H);
    }
    function start() { if (!raf) raf = requestAnimationFrame(frame); }

    return { burst, rain, fireworks, stopFireworks };
  })();

  const centerOf = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  /* =========================================================
     HIMMEL – Sterne, Sternschnuppen & Schneefall
     ========================================================= */
  function startSky() {
    const sc = $('#stars'), sctx = sc.getContext('2d');
    const nc = $('#snow'), nctx = nc.getContext('2d');
    const dpr = Math.min(DPR, 1.5);
    let W, H, stars = [], flakes = [], shoot = null, nextShoot = performance.now() + 4000, last = 0, raf = 0;

    function resize() {
      W = innerWidth; H = innerHeight;
      [sc, nc].forEach(c => { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); });
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0); nctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const ns = clamp(Math.round(W * H / 5200), 60, 260);
      stars = Array.from({ length: ns }, () => ({ x: rand(0, W), y: Math.pow(Math.random(), 1.5) * H * .9, r: rand(.3, 1.35), a: rand(.35, 1), sp: rand(.4, 1.8), ph: rand(0, 6.28), big: Math.random() < .06 }));
      let nf = clamp(Math.round(W * H / 8500), 40, 170); if (REDUCED) nf = Math.round(nf / 3);
      flakes = Array.from({ length: nf }, () => newFlake(true));
    }
    function newFlake(anywhere) {
      const r = Math.pow(Math.random(), 2) * 2.8 + .7;
      return { x: rand(0, W), y: anywhere ? rand(-H, H) : rand(-30, -5), r, vy: .25 + r * .32, ph: rand(0, 6.28), amp: rand(.2, .9), a: rand(.55, .95) };
    }

    function draw(now) {
      raf = 0;
      if (document.hidden) return;
      if (now - last < 30) { raf = requestAnimationFrame(draw); return; }
      const dt = clamp((now - last) / 16.7, .5, 3); last = now;

      sctx.clearRect(0, 0, W, H);
      for (const s of stars) {
        const tw = .55 + .45 * Math.sin(now * .001 * s.sp + s.ph);
        sctx.globalAlpha = s.a * tw; sctx.fillStyle = '#fff';
        if (s.big) {
          sctx.beginPath(); sctx.arc(s.x, s.y, s.r * 1.4, 0, 7); sctx.fill();
          sctx.globalAlpha *= .5; sctx.fillRect(s.x - s.r * 5, s.y - .4, s.r * 10, .8); sctx.fillRect(s.x - .4, s.y - s.r * 5, .8, s.r * 10);
        } else sctx.fillRect(s.x - s.r / 2, s.y - s.r / 2, s.r * 1.4, s.r * 1.4);
      }
      if (!shoot && now > nextShoot && !REDUCED) shoot = { x: rand(W * .2, W), y: rand(0, H * .3), vx: -rand(9, 14), vy: rand(3, 5), life: 0 };
      if (shoot) {
        shoot.life += dt; shoot.x += shoot.vx * dt; shoot.y += shoot.vy * dt;
        const g = sctx.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * 9, shoot.y - shoot.vy * 9);
        g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        sctx.globalAlpha = clamp(1 - shoot.life / 50, 0, 1); sctx.strokeStyle = g; sctx.lineWidth = 2;
        sctx.beginPath(); sctx.moveTo(shoot.x, shoot.y); sctx.lineTo(shoot.x - shoot.vx * 9, shoot.y - shoot.vy * 9); sctx.stroke();
        if (shoot.life > 50 || shoot.x < -100) { shoot = null; nextShoot = now + rand(6000, 13000); }
      }
      sctx.globalAlpha = 1;

      nctx.clearRect(0, 0, W, H); nctx.fillStyle = '#fff';
      const wind = Math.sin(now * .00013) * .35;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.ph += .012 * dt; f.y += f.vy * dt; f.x += (Math.sin(f.ph) * f.amp * .5 + wind) * dt;
        if (f.y > H + 6) flakes[i] = newFlake(false);
        else if (f.x > W + 6) f.x = -6; else if (f.x < -6) f.x = W + 6;
        nctx.globalAlpha = f.a; nctx.beginPath(); nctx.arc(f.x, f.y, f.r, 0, 7); nctx.fill();
      }
      nctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    }
    const go = () => { if (!raf) raf = requestAnimationFrame(draw); };
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); });
    resize(); go();
  }

  /* ---------- Lichterkette ---------- */
  function buildLights() {
    const svg = $('#lights'); const W = document.documentElement.clientWidth; const H = 110;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H);
    const COLS = ['#ffe9b0', '#ffcf6b', '#ffb3c8', '#b5f5d8', '#bfe3ff'];
    let defs = '<defs>' + COLS.map((c, i) => `<radialGradient id="lg${i}"><stop offset="0" stop-color="${c}" stop-opacity=".85"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('') + '</defs>';
    const swags = W < 560 ? 2 : W < 1100 ? 3 : 4, seg = W / swags;
    let wire = '', bulbs = '', k = 0;
    for (let s = 0; s < swags; s++) {
      const x0 = s * seg, x1 = x0 + seg, sag = 34 + (s % 2) * 8, cx = (x0 + x1) / 2, cy = 4 + 2 * sag;
      wire += `M${x0.toFixed(1)},4 Q${cx.toFixed(1)},${cy} ${x1.toFixed(1)},4 `;
      const n = Math.max(4, Math.round(seg / 46));
      for (let j = 0; j < n; j++) {
        const t = (j + .5) / n, u = 1 - t;
        const x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * 4 + 2 * u * t * cy + t * t * 4;
        const ci = k++ % COLS.length, d = rand(1.2, 2.6).toFixed(2), dl = (-rand(0, 3)).toFixed(2);
        bulbs += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
          <circle cx="0" cy="11" r="17" fill="url(#lg${ci})" class="bulb-glow" style="--d:${d}s;--dl:${dl}s"/>
          <rect x="-3" y="-1" width="6" height="6" rx="1.2" fill="#3b465f"/>
          <ellipse cx="0" cy="11" rx="4.6" ry="7" fill="${COLS[ci]}" class="bulb" style="--d:${d}s;--dl:${dl}s"/>
          <ellipse cx="-1.4" cy="8.5" rx="1.2" ry="2.4" fill="#fff" opacity=".7"/></g>`;
      }
    }
    svg.innerHTML = defs + `<path class="wire" d="${wire}"/>` + bulbs;
  }

  /* ---------- Winterdorf unten ---------- */
  function buildVillage() {
    const tree = (x, y, h, c = '#1f4d3a') => {
      const w = h * .42;
      return `<g transform="translate(${x} ${y})"><rect x="${-h * .04}" y="-2" width="${h * .08}" height="${h * .12}" fill="#4a3426"/>
        <path d="M0 ${-h} L${w * .7} ${-h * .55} L${-w * .7} ${-h * .55} Z M0 ${-h * .78} L${w * .9} ${-h * .28} L${-w * .9} ${-h * .28} Z M0 ${-h * .52} L${w} 0 L${-w} 0 Z" fill="${c}"/>
        <path d="M0 ${-h} L${w * .3} ${-h * .8} L0 ${-h * .84} L${-w * .3} ${-h * .8} Z" fill="#f4f8ff"/>
        <path d="M${-w * .62} ${-h * .3} Q0 ${-h * .2} ${w * .62} ${-h * .3} L${w * .5} ${-h * .25} Q0 ${-h * .16} ${-w * .5} ${-h * .25} Z" fill="#f4f8ff" opacity=".9"/></g>`;
    };
    $('#village').innerHTML = `
      <defs>
        <linearGradient id="vSnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f9ff"/><stop offset="1" stop-color="#d3def0"/></linearGradient>
        <linearGradient id="vSnow2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9d6ec"/><stop offset="1" stop-color="#a9bad8"/></linearGradient>
        <radialGradient id="vGlow"><stop offset="0" stop-color="#ffc56b" stop-opacity=".75"/><stop offset="1" stop-color="#ffc56b" stop-opacity="0"/></radialGradient>
      </defs>
      <path d="M0 200 Q 180 140 400 185 T 800 170 T 1200 180 V300 H0Z" fill="url(#vSnow2)" opacity=".75"/>
      ${tree(250, 190, 60, '#21405a')}${tree(300, 186, 44, '#21405a')}${tree(880, 178, 62, '#21405a')}${tree(940, 182, 46, '#21405a')}${tree(160, 196, 50, '#21405a')}${tree(1040, 182, 54, '#21405a')}
      <circle cx="610" cy="205" r="150" fill="url(#vGlow)" class="win"/>
      <path d="M0 245 Q 260 200 540 232 T 1000 222 T 1200 232 V300 H0Z" fill="url(#vSnow)"/>
      <g>
        <rect x="548" y="168" width="124" height="72" fill="#5a3a2a"/>
        <path d="M548 182 H672 M548 196 H672 M548 210 H672 M548 224 H672" stroke="#4a2f22" stroke-width="2"/>
        <rect x="644" y="112" width="16" height="40" fill="#4f3d3a"/>
        <rect x="641" y="108" width="22" height="7" rx="3" fill="#f4f8ff"/>
        <circle cx="652" cy="98" r="7" fill="#dfe7f4" class="smoke s1"/><circle cx="652" cy="98" r="7" fill="#dfe7f4" class="smoke s2"/><circle cx="652" cy="98" r="7" fill="#dfe7f4" class="smoke s3"/>
        <path d="M534 172 L610 118 L686 172 Z" fill="#3a2a22"/>
        <path d="M530 174 L610 114 L690 174 L682 178 L610 124 L538 178 Z" fill="#f4f8ff"/>
        <rect x="560" y="186" width="30" height="26" rx="3" fill="#ffcf7a" class="win"/>
        <rect x="630" y="186" width="30" height="26" rx="3" fill="#ffcf7a" class="win w2"/>
        <path d="M575 186 V212 M560 199 H590 M645 186 V212 M630 199 H660" stroke="#5a3a2a" stroke-width="2.5"/>
        <rect x="598" y="196" width="24" height="44" rx="3" fill="#3a2a22"/>
        <circle cx="610" cy="210" r="7" fill="none" stroke="#2f5d4a" stroke-width="3.5"/><circle cx="610" cy="216" r="2" fill="#c04a5e"/>
        <path d="M556 186 H592 V184 Q574 180 556 184 Z M626 186 H662 V184 Q644 180 626 184 Z" fill="#f4f8ff"/>
      </g>
      <g transform="translate(712 214) scale(.36)">
        <ellipse cx="70" cy="90" rx="38" ry="50" fill="#1b1d24"/><ellipse cx="70" cy="98" rx="26" ry="38" fill="#fbf7ef"/>
        <circle cx="70" cy="48" r="30" fill="#1b1d24"/><ellipse cx="70" cy="56" rx="20" ry="17" fill="#fbf7ef"/>
        <circle cx="61" cy="50" r="4" fill="#1b1d24"/><circle cx="79" cy="50" r="4" fill="#1b1d24"/>
        <path d="M64 57 L76 57 L70 65 Z" fill="#f2a33a"/><path d="M43 72 Q70 84 97 72 L97 80 Q70 92 43 80 Z" fill="#2f5d4a"/>
        <ellipse cx="58" cy="139" rx="11" ry="4.5" fill="#f2a33a"/><ellipse cx="82" cy="139" rx="11" ry="4.5" fill="#f2a33a"/>
      </g>
      <g transform="translate(512 234)">
        <path d="M30 -14 Q 42 -26 38 -34" stroke="#b98a5e" stroke-width="5" fill="none" stroke-linecap="round"/>
        <ellipse cx="16" cy="-12" rx="20" ry="11" fill="#c99a6b"/>
        <rect x="2" y="-6" width="6" height="12" rx="3" fill="#c99a6b"/><rect x="24" y="-6" width="6" height="12" rx="3" fill="#c99a6b"/>
        <circle cx="-2" cy="-24" r="11" fill="#c99a6b"/><ellipse cx="-11" cy="-21" rx="5" ry="9" fill="#8a6142" transform="rotate(20 -11 -21)"/>
        <ellipse cx="-10" cy="-20" rx="6" ry="4" fill="#e8cfae"/><circle cx="-14" cy="-21" r="2" fill="#1b1d24"/><circle cx="-3" cy="-27" r="1.8" fill="#1b1d24"/>
        <path d="M-8 -14 Q0 -10 8 -14" stroke="#2f5d4a" stroke-width="4" fill="none"/>
      </g>
      ${tree(400, 250, 92)}${tree(470, 248, 64)}${tree(790, 246, 96)}${tree(860, 250, 66)}${tree(120, 262, 100)}${tree(1110, 258, 96)}`;
  }

  /* =========================================================
     KALENDER
     ========================================================= */
  const calendar = $('#calendar');

  function buildCalendar() {
    calendar.classList.add('pre');
    calendar.innerHTML = ORDER.map((day, i) => {
      const p = pal(day);
      const cls = ['door', BIG.has(day) ? 'big' : '', CROSS.has(day) ? 'cross' : '', p.pat].filter(Boolean).join(' ');
      return `<button class="${cls}" data-day="${day}" style="--box:${p.box};--rib:${p.rib};--fd:${(-rand(0, 5.5)).toFixed(2)}s;--ed:${(i * .055).toFixed(2)}s">
        <span class="tilt">${giftHTML(day)}<span class="today-badge">Heute!</span></span></button>`;
    }).join('');
    calendar.addEventListener('click', e => {
      const b = e.target.closest('.door'); if (b) onDoor(+b.dataset.day, b);
    });
    refreshDoors();
  }

  function refreshDoors() {
    const up = unlockedUpTo();
    $$('.door', calendar).forEach(b => {
      const d = +b.dataset.day, isOpen = opened.has(d), locked = d > up;
      b.classList.toggle('opened', isOpen);
      b.classList.toggle('locked', locked);
      b.classList.toggle('today', d === up && !isOpen);
      b.setAttribute('aria-label', `Türchen ${d}` + (locked ? ' – noch zu' : isOpen ? ' – schon geöffnet' : ' – bereit zum Öffnen'));
    });
    const line = $('#todayLine');
    if (up === 0) line.textContent = `Am 1. Dezember geht's los, ${K.kosename}! ❄️`;
    else if (up === 24 && opened.has(24)) line.textContent = `Frohe Weihnachten, ${K.kosename}! 🎄💙`;
    else if (up === 24) line.textContent = 'Heiligabend! Das große Türchen wartet 🎁';
    else if (!opened.has(up)) line.textContent = `Heute ist der ${up}. Dezember – Türchen ${up} wartet ✨`;
    else line.textContent = `Bis morgen, ${K.kosename}! Dann wartet Türchen ${up + 1} 💙`;
    const count = [...opened].filter(d => d >= 1 && d <= 24).length;
    $('#progressBar').style.width = (count / 24 * 100).toFixed(1) + '%';
  }

  function revealCalendar() {
    calendar.classList.remove('pre');
    const doors = $$('.door', calendar);
    doors.forEach(d => d.classList.add('enter'));
    setTimeout(() => doors.forEach(d => d.classList.remove('enter')), 3200);
  }

  function onDoor(day, el) {
    Sound.unlock();
    const up = unlockedUpTo();
    if (day > up) {
      el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
      Sound.boop(); showLocked(day, up);
      return;
    }
    openDoor(day, el);
  }

  /* =========================================================
     FENSTER
     ========================================================= */
  const modal = $('#modal'), inner = $('#modalInner');
  let session = 0, cleanups = [], lastDoorEl = null, justOpened = 0;

  function openModal() { modal.hidden = false; document.documentElement.classList.add('lock'); }
  function closeModal() {
    session++;
    cleanups.forEach(f => { try { f(); } catch (e) { /* egal */ } }); cleanups = [];
    modal.hidden = true; inner.innerHTML = '';
    document.documentElement.classList.remove('lock');
    document.body.classList.remove('finale-mode');
    FX.stopFireworks();
    Sound.resumeMusic();
    refreshDoors();
    if (justOpened && lastDoorEl) {
      const [x, y] = centerOf(lastDoorEl);
      setTimeout(() => FX.burst('glitzer', x, y, 26), 150);
    }
    justOpened = 0;
  }
  $('#modalClose').addEventListener('click', closeModal);
  $('#modalBackdrop').addEventListener('click', closeModal);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
  inner.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(); });

  function showLocked(day, up) {
    session++; openModal();
    let n = day - up;
    if (up === 0) {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      n = Math.max(1, Math.round((new Date(K.jahr, 11, day) - today) / 864e5));
    }
    inner.innerHTML = `<article class="card locked-card">
      ${PENGUIN}
      <div class="locked-text">${esc(K.zuFrueh).replace(/ &lt;/g, '&nbsp;&lt;')}</div>
      <div class="countdown">${n === 1 ? 'Nur noch 1× schlafen 🌙' : `Noch ${n}× schlafen 🌙`}</div>
      <div class="card-actions"><button class="btn" data-close>Okay 🐧</button></div>
    </article>`;
  }

  async function openDoor(day, el) {
    const t = K.tuerchen[day]; if (!t) return;
    const my = ++session;
    lastDoorEl = el || null;
    openModal();

    if (opened.has(day)) { showCard(day, true); return; }
    if (t.oeffnen === 'rubbeln') { showCard(day, false, true); return; }

    const p = pal(day), mode = ['schleife', 'siegel', 'deckel'].includes(t.oeffnen) ? t.oeffnen : 'deckel';
    const boxCls = ['bigbox', p.pat, mode === 'deckel' ? 'cross' : 'no-body-rib no-lid-rib'].filter(Boolean).join(' ');
    const hint = { schleife: 'Zieh an der Schleife 🎀', siegel: 'Brich das Siegel 💌', deckel: 'Tipp auf den Deckel ✨' }[mode];

    inner.innerHTML = `<div class="stage">
      <h2 class="stage-title">Türchen ${day}</h2>
      <div class="stage-box">
        <div class="${boxCls}" style="--box:${p.box};--rib:${p.rib}">
          <div class="rays"></div>
          <span class="gift">
            <span class="g-shadow"></span>
            <span class="g-body"></span>
            <span class="g-inside"></span>
            ${mode !== 'deckel' ? '<span class="bb-rib-v"></span><span class="bb-rib-h"></span>' : ''}
            <span class="g-lid">${BOW}</span>
            ${mode === 'siegel' ? SEAL : ''}
          </span>
        </div>
      </div>
      <p class="stage-hint">${hint}</p>
    </div>`;

    const stageBox = $('.stage-box', inner), box = $('.bigbox', inner);
    let started = false, downY = null;
    const go = () => { if (started) return; started = true; ritual(day, mode, box, my); };
    stageBox.addEventListener('click', go);
    stageBox.addEventListener('pointerdown', e => { downY = e.clientY; });
    stageBox.addEventListener('pointermove', e => { if (downY !== null && mode === 'schleife' && downY - e.clientY > 24) go(); });
    stageBox.addEventListener('pointerup', () => { downY = null; });
  }

  async function ritual(day, mode, box, my) {
    const t = K.tuerchen[day];
    const hintEl = $('.stage-hint', inner); if (hintEl) hintEl.classList.add('gone');
    const alive = () => my === session;

    if (mode === 'schleife') {
      Sound.swish(); box.classList.add('untie');
      await wait(560); if (!alive()) return;
      Sound.swish(.6); box.classList.add('ribbons-off');
      await wait(420); if (!alive()) return;
      Sound.pop(); box.classList.add('lid-fly');
      await wait(380);
    } else if (mode === 'siegel') {
      const seal = $('.g-seal', box); seal.classList.remove('ready');
      box.classList.add('wobble'); Sound.crack(.6);
      await wait(380); if (!alive()) return;
      seal.classList.add('cracked'); Sound.crack();
      const [sx, sy] = centerOf(seal); FX.burst('glitzer', sx, sy, 24);
      await wait(420); if (!alive()) return;
      box.classList.add('ribbons-off');
      await wait(380); if (!alive()) return;
      Sound.pop(); box.classList.add('lid-fly');
      await wait(380);
    } else {
      box.classList.add('wobble'); Sound.pop(.5);
      await wait(320); if (!alive()) return;
      Sound.pop(); box.classList.add('lid-hinge');
      await wait(620);
    }
    if (!alive()) return;

    box.classList.add('opened'); Sound.chime();
    const r = box.getBoundingClientRect();
    FX.burst(t.effekt || 'glitzer', r.left + r.width / 2, r.top + r.height * .32, 80);
    await wait(950); if (!alive()) return;
    box.classList.add('sink');
    await wait(330); if (!alive()) return;
    markOpened(day); justOpened = day;
    showCard(day, false);
    if (t.typ !== 'finale') FX.rain(t.effekt || 'glitzer', 2200);
  }


  /* ---------- Inhalt der Karten ---------- */

  const sign = () => `<p class="card-sign">${esc(K.unterschrift)}</p>`;
  const ticketHTML = (t, label, scratch) => `<div class="ticket">
      <div class="ticket-inner">
        <div class="ticket-label">${label}</div>
        <div class="ticket-prize">${esc(t.gewinn)}</div>
        <p class="ticket-text">${esc(t.text)}</p>
        <div class="ticket-valid">gültig: für immer ♾</div>
      </div>
      ${scratch ? '<canvas class="scratch-cover" aria-label="Rubbelfeld"></canvas>' : ''}
    </div>`;

  const ICON_YT = '<svg viewBox="0 0 24 24"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .6 12a31 31 0 0 0 .4 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .4-4.8 31 31 0 0 0-.4-4.8zM9.7 15.1V8.9l5.8 3.1z"/></svg>';
  const ICON_SP = '<svg viewBox="0 0 24 24"><path d="M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22zm5 15.9a.7.7 0 0 1-.9.2c-2.6-1.6-5.9-2-9.7-1.1a.7.7 0 1 1-.3-1.3c4.2-1 7.9-.5 10.7 1.2.3.2.4.6.2 1zm1.3-3a.9.9 0 0 1-1.2.3c-3-1.8-7.5-2.4-11-1.3a.9.9 0 1 1-.5-1.7c4-1.2 9-.6 12.4 1.5.4.2.5.8.3 1.2zm.1-3.1C14.8 8.6 8.9 8.4 5.5 9.4a1 1 0 1 1-.6-2c3.9-1.2 10.4-1 14.5 1.5a1 1 0 0 1-1 1.8z"/></svg>';

  function renderContent(day, t) {
    switch (t.typ) {
      case 'liste':
        return `<div class="card-text">${paras(t.text || '')}</div>
          <ul class="love-list">${(t.punkte || []).map((x, i) => `<li style="--i:${i}">${esc(x)}</li>`).join('')}</ul>${sign()}`;
      case 'spruch':
        return `<blockquote class="quote">${esc(t.spruch)}</blockquote><div class="card-text">${paras(t.text || '')}</div>${sign()}`;
      case 'lied': {
        const artist = (t.kuenstler || '').split('·')[0].trim();
        const q = encodeURIComponent(`${t.song} ${artist}`);
        return `<div class="vinyl-wrap"><div class="vinyl"></div>
            <span class="note" style="left:-6px;top:30px;--x:-30px;--dl:0s">♪</span>
            <span class="note" style="right:-4px;top:20px;--x:34px;--dl:1.1s">♫</span>
            <span class="note" style="right:10px;bottom:10px;--x:24px;--dl:2.1s">♪</span></div>
          <p class="song-title">${esc(t.song)}</p><p class="song-artist">${esc(t.kuenstler || '')}</p>
          <div class="card-text">${paras(t.text || '')}</div>
          <div class="card-actions">
            <a class="btn yt" data-ext href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">${ICON_YT}YouTube</a>
            <a class="btn sp" data-ext href="https://open.spotify.com/search/${q}" target="_blank" rel="noopener">${ICON_SP}Spotify</a>
          </div>`;
      }
      case 'gutschein':
        return ticketHTML(t, 'Gutschein', false) + sign();
      case 'rubbellos':
        return ticketHTML(t, 'Gutschein', true) + `<p class="hint-small">Rubbel mit dem Finger über das Silberfeld ✨</p>`;
      case 'geschenk': {
        const p = pal(day);
        return `<div class="mini-gift cross ${p.pat}" style="--box:${p.box};--rib:${p.rib}">${giftHTML(day, false)}</div>
          <div class="card-text">${paras(t.text || '')}</div>${sign()}`;
      }
      case 'quiz':
        return `<div class="card-text">${paras(t.text || '')}</div><div class="quiz"></div>`;
      case 'puzzle':
        return `<div class="card-text">${paras(t.text || '')}</div><div class="puzzle" aria-label="Puzzle"></div>
          <p class="globe-msg puzzle-msg">${esc(t.geschafft || '')}</p>`;
      case 'schneekugel':
        return `<div class="card-text">${paras(t.text || '')}</div>
          <div class="globe-wrap"><div class="globe">${GLOBE_SCENE}<canvas></canvas></div><div class="globe-base">für ${esc(K.kosename)}</div></div>
          <div class="shake-meter"><span></span></div>
          <p class="globe-msg">${esc(t.nachricht || '')}</p>`;
      default:
        return `<div class="card-text">${paras(t.text || '')}</div>${sign()}`;
    }
  }

  function showCard(day, already = false, wrapped = false) {
    const t = K.tuerchen[day];
    if (t.typ === 'finale') { showFinale(); return; }
    inner.innerHTML = `<article class="card type-${t.typ}${wrapped ? ' wrapped' : ''}">
      <span class="card-tag">Türchen ${day}</span>
      <h2 class="card-title">${esc(t.titel)}</h2>
      <div class="card-content">${renderContent(day, t)}</div>
      <div class="card-actions"><button class="btn light" data-close>Zurück zum Kalender</button></div>
    </article>`;
    const card = $('.card', inner), my = session;

    $$('[data-ext]', card).forEach(a => a.addEventListener('click', () => Sound.pauseMusic()));

    if (t.typ === 'rubbellos') {
      const cv = $('.scratch-cover', card);
      requestAnimationFrame(() => makeScratch(cv, 'silver', null, () => {
        Sound.win(); const [x, y] = centerOf(cv.parentElement); FX.burst(t.effekt || 'konfetti', x, y, 70);
      }));
    }
    if (t.typ === 'quiz') setupQuiz(card, t);
    if (t.typ === 'puzzle') setupPuzzle(card, t, my);
    if (t.typ === 'schneekugel') setupGlobe(card, t);

    if (wrapped) {
      const cv = document.createElement('canvas'); cv.className = 'scratch-cover'; card.appendChild(cv);
      requestAnimationFrame(() => makeScratch(cv, 'wrap', { ...pal(day), day }, () => {
        markOpened(day); justOpened = day;
        Sound.chime(); const [x, y] = centerOf(card); FX.burst(t.effekt || 'herzen', x, y, 80); FX.rain(t.effekt || 'herzen', 2000);
        card.classList.remove('wrapped');
      }));
    }
  }

  /* ---------- Rubbeln ---------- */
  function makeScratch(canvas, kind, p, onDone) {
    const host = canvas.parentElement;
    const w = Math.max(1, host.offsetWidth), h = Math.max(1, host.offsetHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);

    if (kind === 'silver') {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#eef1f6'); g.addColorStop(.3, '#b9c2d2'); g.addColorStop(.55, '#f4f6fa'); g.addColorStop(.8, '#a9b3c5'); g.addColorStop(1, '#dfe4ec');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = .18; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6;
      for (let x = -h; x < w; x += 18) { ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke(); }
      ctx.globalAlpha = 1;
      for (let i = 0; i < 70; i++) { ctx.fillStyle = `rgba(255,255,255,${rand(.4, .95)})`; ctx.beginPath(); ctx.arc(rand(0, w), rand(0, h), rand(.6, 1.8), 0, 7); ctx.fill(); }
      ctx.fillStyle = '#5d6a86'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.round(clamp(w * .075, 18, 28))}px Nunito, sans-serif`;
      ctx.fillText('✨ Hier rubbeln ✨', w / 2, h / 2);
    } else {
      ctx.fillStyle = p.box; ctx.fillRect(0, 0, w, h);
      const light = ['#eef1f6', '#f2c6d3', '#cbbfe8', '#bfe6d6', '#bcd6f2', '#c9d1de', '#f7f3ea'].includes(p.box);
      ctx.fillStyle = light ? 'rgba(26,43,85,.12)' : 'rgba(255,255,255,.28)';
      for (let y = 0; y < h + 20; y += 22) for (let x = (y / 22) % 2 ? 11 : 0; x < w + 20; x += 22) { ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); }
      ctx.fillStyle = p.rib; ctx.fillRect(w / 2 - 16, 0, 32, h); ctx.fillRect(0, h * .42 - 16, w, 32);
      ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(w / 2 + 10, 0, 6, h); ctx.fillRect(0, h * .42 + 10, w, 6);
      const tx = w / 2, ty = h * .42;
      if (window.Path2D) {
        const k = clamp(w / 210, 1.3, 2.1);
        ctx.save(); ctx.translate(tx - 50 * k, ty - 32 * k); ctx.scale(k, k);
        ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
        const B = [
          ['rib', 'M46 34 L33 58 L40 55.5 L43.5 60 L53 37 Z'], ['rib', 'M54 34 L67 58 L60 55.5 L56.5 60 L47 37 Z'],
          ['rib', 'M50 33 C 38 10, 8 4, 9 24 C 10 40, 34 40, 50 33 Z'], ['rib', 'M50 33 C 62 10, 92 4, 91 24 C 90 40, 66 40, 50 33 Z'],
          ['shade', 'M50 33 C 40 22, 22 16, 20 26 C 22 33, 38 35, 50 33 Z'], ['shade', 'M50 33 C 60 22, 78 16, 80 26 C 78 33, 62 35, 50 33 Z'],
          ['shine', 'M16 18 C 20 12, 30 12, 36 17 C 28 15, 22 16, 16 18 Z'], ['shine', 'M84 18 C 80 12, 70 12, 64 17 C 72 15, 78 16, 84 18 Z']
        ];
        B.forEach(([kind, d]) => {
          ctx.fillStyle = kind === 'rib' ? p.rib : kind === 'shade' ? 'rgba(0,0,0,.2)' : 'rgba(255,255,255,.35)';
          if (kind !== 'rib') ctx.shadowColor = 'transparent';
          ctx.fill(new Path2D(d));
        });
        ctx.fillStyle = p.rib; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(42, 25, 16, 15, 5); else ctx.rect(42, 25, 16, 15); ctx.fill();
        ctx.restore();
      }
      ctx.font = '900 13px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const tag = `TÜRCHEN ${p.day || ''}`.trim(), tw = ctx.measureText(tag).width + 28;
      ctx.fillStyle = 'rgba(255,253,248,.95)'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(tx - tw / 2, 22, tw, 28, 14); else ctx.rect(tx - tw / 2, 22, tw, 28); ctx.fill();
      ctx.fillStyle = '#6b7896'; ctx.fillText(tag, tx, 36.5);
      const lw = Math.min(w - 40, 290), lh = 70, ly = h * .74;
      ctx.fillStyle = 'rgba(255,253,248,.95)';
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(tx - lw / 2, ly - lh / 2, lw, lh, 18); else ctx.rect(tx - lw / 2, ly - lh / 2, lw, lh); ctx.fill();
      ctx.fillStyle = '#1a2b55'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `700 ${Math.round(clamp(w * .075, 22, 30))}px "Dancing Script", cursive`;
      ctx.fillText('Rubbel das Papier frei ✨', tx, ly - 2);
    }

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = clamp(w * .1, 28, 46);
    ctx.strokeStyle = '#000'; ctx.fillStyle = '#000';
    let down = false, last = null, moves = 0, done = false;
    const pos = e => { const b = canvas.getBoundingClientRect(); return { x: (e.clientX - b.left) * (w / b.width), y: (e.clientY - b.top) * (h / b.height) }; };
    const check = () => {
      if (done) return;
      const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let clear = 0, total = 0;
      for (let i = 3; i < d.length; i += 4 * 23) { total++; if (d[i] < 60) clear++; }
      if (clear / total > (kind === 'wrap' ? .42 : .48)) {
        done = true; canvas.classList.add('done');
        setTimeout(() => canvas.remove(), 900);
        onDone && onDone();
      }
    };
    canvas.addEventListener('pointerdown', e => {
      e.preventDefault(); Sound.unlock(); down = true; last = pos(e);
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* egal */ }
      ctx.beginPath(); ctx.arc(last.x, last.y, ctx.lineWidth / 2, 0, 7); ctx.fill();
    });
    canvas.addEventListener('pointermove', e => {
      if (!down || done) return;
      const pnt = pos(e);
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(pnt.x, pnt.y); ctx.stroke();
      last = pnt; Sound.scratch();
      if (++moves % 7 === 0) check();
    });
    const up = () => { if (down) { down = false; check(); } };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  }

  /* ---------- Quiz ---------- */
  function setupQuiz(card, t) {
    const box = $('.quiz', card), qs = t.fragen || [];
    const scored = qs.filter(f => f.richtig >= 0).length;
    let i = 0, score = 0;
    function render() {
      const f = qs[i];
      box.innerHTML = `<div class="quiz-step">Frage ${i + 1} von ${qs.length}</div>
        <div class="quiz-q">${esc(f.frage)}</div>
        <div class="quiz-opts">${f.antworten.map((a, j) => `<button class="quiz-opt" data-j="${j}">${esc(a)}</button>`).join('')}</div>
        <p class="quiz-info"></p><div class="quiz-next"></div>`;
      $$('.quiz-opt', box).forEach(b => b.addEventListener('click', () => answer(+b.dataset.j, b)));
    }
    function answer(j, btn) {
      const f = qs[i], opts = $$('.quiz-opt', box);
      opts.forEach(o => { o.disabled = true; });
      const trick = f.richtig < 0, ok = trick || j === f.richtig;
      if (trick) opts.forEach(o => o.classList.add('right'));
      else { opts[f.richtig].classList.add('right'); if (!ok) btn.classList.add('wrong'); }
      if (ok && !trick) score++;
      if (ok) { Sound.win(); const [x, y] = centerOf(btn); FX.burst(trick ? 'herzen' : 'konfetti', x, y, 30); } else Sound.wrong();
      $('.quiz-info', box).textContent = (trick ? '' : ok ? 'Richtig! ' : `Nicht ganz – richtig ist: ${f.antworten[f.richtig]}. `) + (f.info || '');
      const next = $('.quiz-next', box), last = i >= qs.length - 1;
      next.innerHTML = `<button class="btn" style="margin-top:14px">${last ? 'Ergebnis zeigen 🏆' : 'Nächste Frage →'}</button>`;
      next.firstElementChild.addEventListener('click', () => { i++; if (i < qs.length) render(); else result(); });
    }
    function result() {
      box.innerHTML = `<div class="quiz-score">${score} von ${scored}</div>
        <div class="card-text"><p>${score === scored ? 'Perfekt! Du kennst uns einfach zu gut. 🏆' : 'Gar nicht schlecht, Mausi! 😄'}</p>
        <p>Aber ganz ehrlich: Für mich bist du sowieso 100 von 100. 💙</p></div>`;
      Sound.fanfare(); FX.rain('konfetti', 2600);
    }
    render();
  }

  /* ---------- Puzzle ---------- */
  let puzzleURL = null;
  async function makePuzzleImage() {
    if (puzzleURL) return puzzleURL;
    try { await document.fonts.load('700 80px "Dancing Script"'); } catch (e) { /* egal */ }
    const S = 600, c = document.createElement('canvas'); c.width = c.height = S;
    const g = c.getContext('2d');
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const sky = g.createLinearGradient(0, 0, 0, S);
    sky.addColorStop(0, '#061030'); sky.addColorStop(.55, '#14305e'); sky.addColorStop(1, '#22457a');
    g.fillStyle = sky; g.fillRect(0, 0, S, S);
    [[140, 120, 'rgba(86,236,174,.42)'], [330, 90, 'rgba(64,205,224,.32)'], [470, 150, 'rgba(158,126,255,.32)']].forEach(([x, y, col]) => {
      const gr = g.createRadialGradient(x, y, 10, x, y, 230); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, S, S);
    });
    for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(255,255,255,${.3 + rnd() * .7})`; g.beginPath(); g.arc(rnd() * S, rnd() * S * .78, rnd() * 1.8 + .3, 0, 7); g.fill(); }
    const mg = g.createRadialGradient(500, 92, 30, 500, 92, 90); mg.addColorStop(0, 'rgba(255,246,220,.5)'); mg.addColorStop(1, 'rgba(255,246,220,0)');
    g.fillStyle = mg; g.fillRect(380, 0, 220, 200);
    g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(500, 92, 40, 0, 7); g.fill();
    g.fillStyle = 'rgba(200,190,160,.35)'; [[488, 80, 8], [512, 102, 6], [495, 108, 4]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    g.fillStyle = '#e4ecf8'; g.beginPath(); g.moveTo(0, 505); g.quadraticCurveTo(150, 450, 300, 495); g.quadraticCurveTo(450, 540, 600, 475); g.lineTo(600, 600); g.lineTo(0, 600); g.fill();
    const tree = (x, y, h) => {
      g.fillStyle = '#1f4d3a';
      [[0, .55, .36], [.3, .8, .46], [.55, 1, .55]].forEach(([a, b, wd]) => { g.beginPath(); g.moveTo(x, y - h + a * h); g.lineTo(x + h * wd, y - h + b * h); g.lineTo(x - h * wd, y - h + b * h); g.fill(); });
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + h * .12, y - h + h * .18); g.lineTo(x - h * .12, y - h + h * .18); g.fill();
    };
    tree(60, 520, 110); tree(135, 525, 70); tree(470, 515, 120); tree(548, 500, 80);
    const cx = 300, cy = 330, s = 235;
    g.save(); g.shadowColor = 'rgba(255,140,180,.7)'; g.shadowBlur = 40;
    const hg = g.createLinearGradient(cx, cy - s * .8, cx, cy + s * .4); hg.addColorStop(0, '#ffb3c8'); hg.addColorStop(1, '#d93d6a');
    g.fillStyle = hg; g.beginPath(); g.moveTo(cx, cy + s * .42);
    g.bezierCurveTo(cx - s * 1.05, cy - s * .2, cx - s * .5, cy - s * 1.0, cx, cy - s * .42);
    g.bezierCurveTo(cx + s * .5, cy - s * 1.0, cx + s * 1.05, cy - s * .2, cx, cy + s * .42); g.fill();
    g.restore(); g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.85)'; g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(80,0,30,.45)'; g.shadowBlur = 10;
    g.font = '700 66px "Dancing Script", cursive'; g.fillText('Hab dich lieb', cx, 288);
    g.font = '700 80px "Dancing Script", cursive'; g.fillText('Mausi <3', cx, 368);
    g.shadowBlur = 0;
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2.2; g.lineCap = 'round';
    [[70, 300, 14], [540, 300, 12], [90, 160, 10], [400, 440, 9], [200, 450, 11]].forEach(([x, y, r]) => {
      g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke();
    });
    return (puzzleURL = c.toDataURL('image/jpeg', .9));
  }

  async function setupPuzzle(card, t, my) {
    const wrap = $('.puzzle', card), msg = $('.puzzle-msg', card);
    const url = await makePuzzleImage(); if (my !== session) return;
    let order;
    do { order = [...Array(9).keys()].sort(() => Math.random() - .5); } while (order.every((v, k) => v === k) || order.filter((v, k) => v === k).length > 3);
    const tiles = [...Array(9).keys()].map(id => {
      const d = document.createElement('button');
      d.className = 'tile'; d.setAttribute('aria-label', 'Puzzleteil');
      d.style.backgroundImage = `url(${url})`;
      d.style.backgroundPosition = `${(id % 3) * 50}% ${Math.floor(id / 3) * 50}%`;
      d.dataset.id = id; wrap.appendChild(d); return d;
    });
    const place = () => order.forEach((id, pos) => { tiles[id].style.transform = `translate(${(pos % 3) * 100}%, ${Math.floor(pos / 3) * 100}%)`; });
    place();
    let sel = null, solved = false;
    wrap.addEventListener('click', e => {
      const tile = e.target.closest('.tile'); if (!tile || solved) return;
      const id = +tile.dataset.id;
      if (sel === null) { sel = id; tile.classList.add('sel'); Sound.pop(.35); return; }
      if (sel === id) { tile.classList.remove('sel'); sel = null; return; }
      const a = order.indexOf(sel), b = order.indexOf(id);
      [order[a], order[b]] = [order[b], order[a]];
      tiles[sel].classList.remove('sel'); sel = null; place(); Sound.swish(.4);
      if (order.every((v, k) => v === k)) {
        solved = true;
        setTimeout(() => {
          wrap.classList.add('solved'); Sound.fanfare();
          const [x, y] = centerOf(wrap); FX.burst('herzen', x, y, 70); FX.rain('konfetti', 2200);
          msg.classList.add('show');
        }, 420);
      }
    });
  }

  /* ---------- Schneekugel ---------- */
  const GLOBE_SCENE = `<svg class="scene" viewBox="0 0 200 200" aria-hidden="true">
      <g fill="#fff" opacity=".75"><circle cx="40" cy="52" r="1.2"/><circle cx="150" cy="42" r="1"/><circle cx="96" cy="30" r="1.4"/><circle cx="166" cy="82" r="1"/><circle cx="30" cy="96" r="1"/><circle cx="120" cy="60" r="1"/></g>
      <path d="M0 146 Q 50 128 100 138 T 200 134 V200 H0Z" fill="#eef3fb"/>
      <path d="M0 162 Q 60 150 110 158 T 200 156 V200 H0Z" fill="#d9e4f4"/>
      <g transform="translate(166 142)"><rect x="-2.5" y="-4" width="5" height="9" fill="#5a3a2a"/>
        <path d="M0 -50 L18 -18 L-18 -18 Z M0 -38 L22 -3 L-22 -3 Z" fill="#2f5d4a"/><path d="M0 -50 L7 -38 L0 -41 L-7 -38Z" fill="#fff"/>
        <circle cx="0" cy="-52" r="3.2" fill="#ffd36b"/><circle cx="-8" cy="-22" r="2.2" fill="#ff9fbf"/><circle cx="10" cy="-10" r="2.2" fill="#bcd6f2"/><circle cx="5" cy="-30" r="2" fill="#fff"/></g>
      <g transform="translate(34 86) scale(.42)">
        <path d="M36 72 C 18 90, 16 110, 24 120 C 30 106, 36 94, 42 84 Z" fill="#1b1d24"/><path d="M104 72 C 122 90, 124 110, 116 120 C 110 106, 104 94, 98 84 Z" fill="#1b1d24"/>
        <ellipse cx="70" cy="90" rx="38" ry="50" fill="#1b1d24"/><ellipse cx="70" cy="98" rx="26" ry="38" fill="#fbf7ef"/>
        <circle cx="70" cy="48" r="30" fill="#1b1d24"/><ellipse cx="70" cy="56" rx="20" ry="17" fill="#fbf7ef"/>
        <circle cx="61" cy="50" r="4" fill="#1b1d24"/><circle cx="79" cy="50" r="4" fill="#1b1d24"/>
        <ellipse cx="56" cy="59" rx="4.5" ry="2.6" fill="#f4a6bd"/><ellipse cx="84" cy="59" rx="4.5" ry="2.6" fill="#f4a6bd"/>
        <path d="M64 57 L76 57 L70 65 Z" fill="#f2a33a"/><path d="M43 72 Q70 84 97 72 L97 80 Q70 92 43 80 Z" fill="#2f5d4a"/>
        <ellipse cx="58" cy="139" rx="11" ry="4.5" fill="#f2a33a"/><ellipse cx="82" cy="139" rx="11" ry="4.5" fill="#f2a33a"/>
      </g>
      <g transform="translate(106 116)">
        <path d="M20 26 C 36 24, 38 4, 28 2" stroke="#9aa3b5" stroke-width="5" fill="none" stroke-linecap="round"/>
        <ellipse cx="9" cy="20" rx="15" ry="13" fill="#c9ced9"/><ellipse cx="7" cy="23" rx="7" ry="8" fill="#eef1f6"/>
        <path d="M-6 -2 L-5 -15 L3 -6 Z M15 -2 L14 -15 L6 -6 Z" fill="#c9ced9"/><path d="M-4 -4 L-4 -11 L1 -6 Z M13 -4 L13 -11 L8 -6 Z" fill="#f4a6bd"/>
        <circle cx="4.5" cy="3" r="11" fill="#c9ced9"/>
        <circle cx="0.5" cy="2" r="1.7" fill="#1b1d24"/><circle cx="8.5" cy="2" r="1.7" fill="#1b1d24"/><path d="M3.5 6 L5.5 6 L4.5 7.4Z" fill="#f4a6bd"/>
      </g>
      <path d="M100 98 C 92 90, 84 98, 100 108 C 116 98, 108 90, 100 98 Z" fill="#ff8fb1" style="transform-box:fill-box;transform-origin:center;animation:beat 1.4s ease-in-out infinite"/>
    </svg>`;

  function setupGlobe(card, t) {
    const wrap = $('.globe-wrap', card), globe = $('.globe', wrap), cv = $('canvas', globe);
    const msg = $('.globe-msg', card), meter = $('.shake-meter span', card);
    const S = globe.offsetWidth || 240, dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(S * dpr); cv.height = Math.round(S * dpr);
    const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    const R = S / 2, ground = y => S * .72;
    const flakes = Array.from({ length: 150 }, () => ({ x: rand(S * .15, S * .85), y: rand(S * .6, S * .72), vx: 0, vy: 0, r: rand(.9, 2.4) }));
    let energy = 0, revealed = false, raf = 0, alive = true;
    const NEED = 260;

    function stir(power, dx = 0, dy = 0) {
      for (const f of flakes) { f.vx += rand(-1, 1) * power + dx * power * .4; f.vy += -rand(.2, 1.3) * power + dy * power * .3; }
      energy += power * 4;
      meter.style.width = clamp(energy / NEED * 100, 0, 100) + '%';
      if (!revealed && energy >= NEED) {
        revealed = true; msg.classList.add('show'); Sound.chime();
        const [x, y] = centerOf(globe); FX.burst('schnee', x, y, 50);
      }
    }
    function loop() {
      if (!alive) return;
      ctx.clearRect(0, 0, S, S);
      ctx.fillStyle = '#fff';
      for (const f of flakes) {
        f.vy += .022; f.vx *= .972; f.vy *= .972;
        f.x += f.vx; f.y += f.vy;
        const dx = f.x - R, dy = f.y - R, d = Math.hypot(dx, dy), max = R - 6;
        if (d > max) { const k = max / d; f.x = R + dx * k; f.y = R + dy * k; f.vx *= -.4; f.vy *= -.4; }
        const gy = ground(f.x);
        if (f.y > gy) { f.y = gy - rand(0, 2); f.vy = 0; f.vx *= .6; }
        ctx.globalAlpha = .9; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill();
      }
      raf = requestAnimationFrame(loop);
    }
    loop();
    setTimeout(() => stir(1.2), 400);

    let asked = false, down = null;
    const askMotion = () => {
      if (asked) return; asked = true;
      const DME = window.DeviceMotionEvent;
      if (DME && typeof DME.requestPermission === 'function') DME.requestPermission().catch(() => { /* egal */ });
    };
    globe.addEventListener('pointerdown', e => {
      askMotion(); Sound.unlock(); down = { x: e.clientX, y: e.clientY };
      try { globe.setPointerCapture(e.pointerId); } catch (err) { /* egal */ }
    });
    globe.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y, d = Math.hypot(dx, dy);
      if (d > 6) { stir(clamp(d / 10, .5, 4), dx / d, dy / d); down = { x: e.clientX, y: e.clientY }; Sound.swish(.25); }
    });
    const up = () => { if (down) { stir(1.6); wrap.classList.remove('shook'); void wrap.offsetWidth; wrap.classList.add('shook'); } down = null; };
    globe.addEventListener('pointerup', up); globe.addEventListener('pointercancel', () => { down = null; });

    let lastAcc = null, lastShake = 0;
    const onMotion = e => {
      const a = e.accelerationIncludingGravity || e.acceleration; if (!a || a.x === null) return;
      if (lastAcc) {
        const delta = Math.abs(a.x - lastAcc.x) + Math.abs(a.y - lastAcc.y) + Math.abs(a.z - lastAcc.z);
        if (delta > 14) {
          stir(clamp(delta / 8, 1, 5), clamp(-(a.x - lastAcc.x) / 10, -1, 1), clamp((a.y - lastAcc.y) / 10, -1, 1));
          const now = performance.now();
          if (now - lastShake > 300) { lastShake = now; Sound.swish(.4); wrap.classList.remove('shook'); void wrap.offsetWidth; wrap.classList.add('shook'); }
        }
      }
      lastAcc = { x: a.x, y: a.y, z: a.z };
    };
    window.addEventListener('devicemotion', onMotion);
    cleanups.push(() => { alive = false; cancelAnimationFrame(raf); window.removeEventListener('devicemotion', onMotion); });
  }

  /* ---------- Finale (Türchen 24) ---------- */
  function showFinale() {
    const t = K.tuerchen[24];
    document.body.classList.add('finale-mode');
    const title = 'Frohe Weihnachten,';
    const letters = [...title].map((c, i) => c === ' ' ? ' ' : `<span class="ch" style="animation-delay:${(.3 + i * .065).toFixed(2)}s">${esc(c)}</span>`).join('');
    const nameDelay = .3 + title.length * .065 + .15;
    const cardDelay = nameDelay + 1.2;
    const ps = (t.text || '').split(/\n\s*\n/);
    const signDelay = cardDelay + .5 + ps.length * .6 + .4;
    const signTxt = esc(K.unterschrift).replace('&lt;3', '<span class="beat">&lt;3</span>');
    inner.innerHTML = `<div class="finale"><div class="finale-wrap">
      <h2 class="finale-title">${letters}</h2>
      <div class="finale-name" style="animation-delay:${nameDelay.toFixed(2)}s, 0s">${esc(K.name)}</div>
      <article class="card" style="animation-delay:${cardDelay.toFixed(2)}s">
        <span class="card-tag">Türchen 24</span>
        <div class="card-text" style="margin-top:14px">${ps.map((p, i) => `<p style="animation-delay:${(cardDelay + .5 + i * .6).toFixed(2)}s">${esc(p).replace(/\n/g, '<br>')}</p>`).join('')}</div>
        <p class="card-sign" style="--sd:${signDelay.toFixed(2)}s">${signTxt}</p>
        <div class="card-actions">
          <button class="btn" data-fw>Nochmal Feuerwerk 🎆</button>
          <button class="btn light" data-close>Zurück zum Kalender</button>
        </div>
      </article></div></div>`;
    Sound.fanfare();
    FX.fireworks(13000);
    $('[data-fw]', inner).addEventListener('click', () => { FX.fireworks(9000); Sound.fanfare(); });
  }

  /* =========================================================
     INTRO
     ========================================================= */
  function runIntro() {
    const intro = $('#intro'), env = $('#envelope');
    let done = false;
    env.addEventListener('click', async () => {
      if (done) return; done = true;
      Sound.unlock(); Sound.crack(.5);
      env.classList.add('open');
      $('#introHint').style.visibility = 'hidden';
      setTimeout(() => env.classList.add('flap-back'), 420);
      setTimeout(() => { Sound.chime(); const r = env.getBoundingClientRect(); FX.burst('glitzer', r.left + r.width / 2, r.top + r.height * .2, 70); }, 950);
      await wait(2300);
      intro.classList.add('hide');
      document.body.classList.add('started');
      Sound.updateBtn();
      revealCalendar();
      setTimeout(() => intro.remove(), 1300);
    });
  }

  /* =========================================================
     START
     ========================================================= */
  $('#soundBtn').addEventListener('click', () => { Sound.toggle(); });
  Sound.updateBtn();
  buildLights(); buildVillage(); buildCalendar(); startSky(); runIntro();
  let lt; addEventListener('resize', () => { clearTimeout(lt); lt = setTimeout(buildLights, 200); });
})();
