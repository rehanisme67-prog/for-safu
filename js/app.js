/* Naya saal: the countdown, the couplets, the envelope and its letter, and the film. */
(function () {
  'use strict';

  var CFG = window.NAYA_SAAL || {};
  var POEMS = window.ASHAAR || [];
  var MIDNIGHT = new Date(2027, 0, 1, 0, 0, 0, 0).getTime();   // the viewer's own midnight
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var name = CFG.name || 'jaan';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function noop() {}
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // one heart and one sparkle, drawn wherever the canvases need them
  var HEART = new Path2D('M0 .9C-1.5 -.2 -.7 -1.2 0 -.45C.7 -1.2 1.5 -.2 0 .9Z');
  var SPARK = new Path2D('M0 -1C.12 -.3 .3 -.12 1 0C.3 .12 .12 .3 0 1C-.12 .3 -.3 .12 -1 0C-.3 -.12 -.12 -.3 0 -1Z');
  function stamp(ctx, path, x, y, size, rot, r) {
    var c = Math.cos(rot) * size * r, n = Math.sin(rot) * size * r;
    ctx.setTransform(c, n, -n, c, x * r, y * r);
    ctx.fill(path);
  }

  var poemById = {};
  POEMS.forEach(function (p) { poemById[p.id] = p; });

  $$('[data-fill]').forEach(function (n) {
    var v = CFG[n.dataset.fill];
    if (v) n.textContent = v;
  });
  if (CFG.from) $('#from').textContent = ', from ' + CFG.from;
  if (CFG.letter && CFG.letter.title) $('#env-title').textContent = CFG.letter.title;

  /* ---------- a couplet ---------- */
  function sherNode(p, o) {
    o = o || {};
    var k = o.pace || 1;
    function at(n, s) { n.style.setProperty('--d', (s * k).toFixed(2) + 's'); return n; }
    var a = el('article', 'sher' + (o.reveal ? ' reveal' : '') + (o.film ? ' sher-film' : ''));
    a.style.setProperty('--likh', (2.1 * k).toFixed(2) + 's');
    var ur = el('p', 'sher-ur');
    ur.lang = 'ur'; ur.dir = 'rtl';
    p.ur.forEach(function (line, i) { ur.appendChild(at(el('span', 'misra', line), i ? 2.4 : 0.3)); });
    a.appendChild(ur);
    a.appendChild(at(el('div', 'sher-rule fade'), 4.3));
    var ro = at(el('p', 'sher-roman fade'), 4.5);
    p.roman.forEach(function (line) { ro.appendChild(el('span', '', line)); });
    a.appendChild(ro);
    a.appendChild(at(el('p', 'sher-en fade', p.en), 5.3));
    var by = at(el('footer', 'sher-by fade'), 6);
    by.appendChild(el('span', '', p.poet));
    var pu = el('span', '', p.poetUr);
    pu.lang = 'ur'; pu.dir = 'rtl';
    by.appendChild(pu);
    a.appendChild(by);
    return a;
  }

  /* ---------- music: one song for the pages, one for the film ---------- */
  var soundBtn = $('#sound'), pageSong = $('#bgm'), filmSong = $('#bgm-film');
  var SONGS = CFG.music || {}, LOCKED = CFG.musicLocked || {};
  /* On a public host the songs are kept scrambled (tools/lock-songs.js makes them). The key that opens them is not
     in the site: it travels in the link, after the #, and is remembered on this device. With no key the page uses
     the plain files, and runs silently when those are not there either. */
  var songKey = (function () {
    var k = '';
    try { k = decodeURIComponent((location.hash || '').replace(/^#/, '')); } catch (e) {}
    k = (/^[A-Za-z0-9_-]{22}(?![A-Za-z0-9_-])/.exec(k) || [''])[0];
    try { if (k) localStorage.setItem('naya-saal-key', k); else k = localStorage.getItem('naya-saal-key') || ''; } catch (e) {}
    return /^[A-Za-z0-9_-]{22}$/.test(k) ? k : '';
  })();
  window.addEventListener('hashchange', function () {      // the key was added to a page that was already open
    if (/^#[A-Za-z0-9_-]{22}(?![A-Za-z0-9_-])/.test(location.hash) && location.hash.slice(1, 23) !== songKey) location.reload();
  });
  var useLocked = !!(songKey && window.crypto && crypto.subtle && window.fetch && (LOCKED.page || LOCKED.film));
  var hasPageSong = !!(useLocked ? LOCKED.page || SONGS.page : SONGS.page);
  var hasFilmSong = !!(useLocked ? LOCKED.film || SONGS.film : SONGS.film);
  [pageSong, filmSong].forEach(function (a) { a.preload = 'metadata'; });     // learn early whether the songs are there
  function keyBytes(k) {
    var bin = atob(k.replace(/-/g, '+').replace(/_/g, '/') + '=='), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function silence() {                  // a blink of silence: playing it inside a tap lets the real song start by itself later
    var n = 4000, b = new Uint8Array(44 + n), v = new DataView(b.buffer), i;
    function tag(at, str) { for (var j = 0; j < str.length; j++) b[at + j] = str.charCodeAt(j); }
    tag(0, 'RIFF'); v.setUint32(4, 36 + n, true); tag(8, 'WAVEfmt '); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true);
    v.setUint16(32, 1, true); v.setUint16(34, 8, true); tag(36, 'data'); v.setUint32(40, n, true);
    for (i = 0; i < n; i++) b[44 + i] = 128;
    return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
  }
  function songReady(a, src) {          // an unscrambled song, or the plain file in its place
    a._wait = false;
    a.pause();
    a.loop = a === pageSong;
    a.src = src;
    if (wantMusic && a === nowSong() && !document.hidden && !(inFilm && hasFilmSong && playing === false)) playSong(a);
  }
  function unlock(a, path, plain, tries) {
    a._wait = true;
    function giveUp() {
      if (plain) { songReady(a, plain); return; }
      a._wait = false; a.pause(); a.loop = a === pageSong;
      songGone(a);
    }
    fetch(path).then(function (r) {
      if (!r.ok) throw new Error('missing');
      return r.arrayBuffer();
    }).then(function (buf) {
      return crypto.subtle.importKey('raw', keyBytes(songKey), 'AES-GCM', false, ['decrypt']).then(function (key) {
        return crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(buf, 0, 12) }, key, new Uint8Array(buf, 12));
      }).then(function (song) {
        songReady(a, URL.createObjectURL(new Blob([song], { type: 'audio/mpeg' })));
      }, giveUp);                        // the key does not fit it: trying again would not help
    }, function () {                    // the download failed: try a few more times before giving the song up
      tries = tries || 0;
      if (tries < 3) setTimeout(function () { unlock(a, path, plain, tries + 1); }, 2500);
      else giveUp();
    }).then(null, giveUp);
  }
  function loadSong(a, locked, plain) {
    if (useLocked && locked) unlock(a, locked, plain);
    else if (plain) a.src = plain;
  }
  loadSong(pageSong, LOCKED.page, SONGS.page);
  loadSong(filmSong, LOCKED.film, SONGS.film);
  var wantMusic = false, inFilm = false, filmAt = null;
  var canFade = false;                  // an iPhone ignores volume, so there a song stops at once instead of fading
  (function () {                        // it keeps a new value for a moment before putting the old one back, so look a little later
    var a = document.createElement('audio');
    try { a.volume = 0.5; } catch (e) { return; }
    setTimeout(function () { canFade = a.volume === 0.5; }, 150);
  })();
  function setSound(on) {
    soundBtn.classList.toggle('is-on', on);
    soundBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    soundBtn.setAttribute('aria-label', on ? 'Turn the music off' : 'Turn the music on');
  }
  function anySong() { return hasPageSong || hasFilmSong; }
  function poemsLabel() { return anySong() ? 'Play the poems with music' : 'Play the poems'; }
  function quiet() {                    // no songs to play: the page works without them, so hide what offers music
    soundBtn.hidden = true;
    document.documentElement.classList.add('no-music');
  }
  function songGone(a) {                // a song file that is not there
    if (a === pageSong) hasPageSong = false; else hasFilmSong = false;
    if (anySong()) return;
    wantMusic = false;
    setSound(false);
    quiet();
    if (!mushTimer) mushText.textContent = poemsLabel();
  }
  function nowSong() { return inFilm && hasFilmSong ? filmSong : pageSong; }
  function setVol(a, v) { a._v = v; try { a.volume = clamp(v, 0, 1); } catch (e) {} }
  function ramp(a, to, done) {
    clearInterval(a._f);
    if (a._v == null) a._v = a.volume;
    a._f = setInterval(function () {
      var d = to - a._v;
      setVol(a, Math.abs(d) <= 0.05 ? to : a._v + (d > 0 ? 0.05 : -0.05));
      if (a._v === to) { clearInterval(a._f); if (done) done(); }
    }, 50);
  }
  function playSong(a) {
    if (a._wait) {                      // still being unscrambled: see silence()
      if (!a._hush) { a._hush = silence(); a.loop = true; a.src = a._hush; }
      var q = a.play();
      if (q && q.catch) q.catch(function () {});
      return;
    }
    if (!a.getAttribute('src') || (a === pageSong ? !hasPageSong : !hasFilmSong)) return;
    clearInterval(a._f);
    if (a.paused) setVol(a, 0.05);
    var p = a.play();
    if (p && p.catch) p.catch(function (e) {
      if (e && e.name === 'AbortError') return;
      if (a.error) { songGone(a); if (wantMusic && anySong() && nowSong() !== a) music.on(); return; }
      if (a === nowSong()) { wantMusic = false; setSound(false); }
    });
    ramp(a, a === filmSong ? 0.8 : 0.62);
  }
  function hushSong(a) {
    clearInterval(a._f);
    if (a.paused) return;
    if (!canFade) { a.pause(); return; }
    ramp(a, 0, function () { a.pause(); });
  }
  var music = {
    on: function () {
      if (!anySong()) return;
      wantMusic = true;
      setSound(true);
      hushSong(nowSong() === filmSong ? pageSong : filmSong);
      if (!(inFilm && hasFilmSong && playing === false)) playSong(nowSong());
    },
    off: function () {
      wantMusic = false;
      [pageSong, filmSong].forEach(function (a) { clearInterval(a._f); a.pause(); });
      setSound(false);
    },
    scene: function (film, at) {        // moving between the pages and the film
      inFilm = film;
      if (film && hasFilmSong) {        // start the song where the film is; a film longer than its song wraps round
        var d = filmSong.duration;
        if (!filmSong._wait && isFinite(d) && d > 0) { try { filmSong.currentTime = (at || 0) % d; } catch (e) {} }
        else filmAt = at || 0;          // not loaded yet: placed once its length is known
      }
      if (wantMusic) music.on();
    },
    hold: function (on) {               // the film was paused or resumed
      if (!wantMusic || !inFilm || !hasFilmSong) return;
      if (on) { clearInterval(filmSong._f); filmSong.pause(); } else playSong(filmSong);
    }
  };
  soundBtn.addEventListener('click', function () { if (wantMusic) music.off(); else music.on(); });
  filmSong.addEventListener('loadedmetadata', function () {
    if (filmAt == null || filmSong._wait) return;
    try { filmSong.currentTime = filmAt % filmSong.duration; } catch (e) {}
    filmAt = null;
  });
  filmSong.addEventListener('ended', function () {      // the film outlasted its song: start it again, but leave the closing card quiet
    if (!wantMusic || !inFilm || playing === false || filmSong._wait) return;
    if (scenes && scenes[idx] && scenes[idx].kind === 'end') return;
    try { filmSong.currentTime = 0; } catch (e) {}
    playSong(filmSong);
  });
  [pageSong, filmSong].forEach(function (a) {
    a.addEventListener('error', function () { if (a.getAttribute('src') && !a._wait) songGone(a); });
  });
  if (!anySong()) quiet();
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { pageSong.pause(); filmSong.pause(); }
    else if (wantMusic && !(inFilm && hasFilmSong && playing === false)) playSong(nowSong());
  });

  /* ---------- couplets on the waiting page ---------- */
  var ORDER = ['saal', 'paas', 'raunaq', 'nikamma', 'gulab', 'aankhen', 'inteha', 'ishq', 'dhoop', 'lutf', 'naqaab', 'sitaray'];
  var deck = ORDER.map(function (id) { return poemById[id]; }).filter(Boolean);
  var host = $('#sher-host'), at = 0, mushTimer = 0;
  var mushBtn = $('#mushaira'), mushText = $('#mushaira-text');
  function showSher(i, reveal) {
    if (!deck.length) return;
    at = (i + deck.length) % deck.length;
    host.textContent = '';
    host.appendChild(sherNode(deck[at], { reveal: reveal && !reduce }));
  }
  function stopMushaira() {
    if (!mushTimer) return;
    clearInterval(mushTimer); mushTimer = 0;
    mushBtn.setAttribute('aria-pressed', 'false');
    mushText.textContent = poemsLabel();
  }
  function startMushaira() {
    music.on();
    showSher(at, true);
    mushTimer = setInterval(function () { showSher(at + 1, true); }, 13000);
    mushBtn.setAttribute('aria-pressed', 'true');
    mushText.textContent = 'Pause the poems';
  }
  mushBtn.addEventListener('click', function () { if (mushTimer) stopMushaira(); else startMushaira(); });
  $('#sher-prev').addEventListener('click', function () { stopMushaira(); showSher(at - 1, true); });
  $('#sher-next').addEventListener('click', function () { stopMushaira(); showSher(at + 1, true); });
  showSher(0, true);
  mushText.textContent = poemsLabel();

  /* ---------- the countdown ---------- */
  var cells = { d: $('#cd-d'), h: $('#cd-h'), m: $('#cd-m'), s: $('#cd-s') };
  var struck = false, cdTimer = 0, lastSr = -1;
  function setCell(node, val) {
    var str = String(clamp(val, 0, 99));
    if (str.length < 2) str = '0' + str;
    for (var i = 0; i < 2; i++) {
      var b = node.children[i];
      if (b.textContent !== str[i]) {
        b.textContent = str[i];
        b.classList.remove('tick');
        void b.offsetWidth;
        b.classList.add('tick');
      }
    }
  }
  function parts(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    return { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
  }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function spoken(p) {
    var out = [];
    if (p.d) out.push(plural(p.d, 'day'));
    if (p.h) out.push(plural(p.h, 'hour'));
    if (p.m || !out.length) out.push(plural(p.m, 'minute'));
    return out.length > 1 ? out.slice(0, -1).join(', ') + ' and ' + out[out.length - 1] : out[0];
  }
  function tick() {
    var left = MIDNIGHT - Date.now();
    if (left <= 0) { strike(true); return; }
    var p = parts(left);
    setCell(cells.d, p.d); setCell(cells.h, p.h); setCell(cells.m, p.m); setCell(cells.s, p.s);
    var stamp = p.d * 1440 + p.h * 60 + p.m;
    if (stamp !== lastSr) { lastSr = stamp; $('#cd-sr').textContent = spoken(p) + ' until the new year'; }
  }
  var seal = $('#seal'), sealMsg = $('#seal-msg');
  function strike(live) {
    if (struck) return;
    struck = true;
    clearInterval(cdTimer);
    ['d', 'h', 'm', 's'].forEach(function (k) { setCell(cells[k], 0); });
    $('#mehrab').classList.add('struck');
    $('#cd-label').textContent = 'It’s 2027!';
    $('#cd-foot').textContent = 'نیا سال مبارک';
    $('#cd-sr').textContent = 'It is midnight. Happy New Year.';
    seal.classList.add('is-open');
    seal.setAttribute('aria-disabled', 'false');
    $('#seal-title').textContent = 'Open your letter';
    $('#seal-sub').textContent = 'It’s midnight. Tap to open.';
    sealMsg.textContent = '';
    $('#preview-pill').hidden = true;
    gateBack.hidden = true;
    fire(live ? 9000 : 5000);
    if (document.body.dataset.view !== 'naya') openGate();      // the envelope takes over the screen
  }
  seal.addEventListener('click', function () {
    if (!struck) {
      seal.classList.remove('nope');
      void seal.offsetWidth;
      seal.classList.add('nope');
      sealMsg.textContent = 'Sabr, ' + name + '. ' + spoken(parts(MIDNIGHT - Date.now())) + ' to go.';
      return;
    }
    openGate();
  });

  /* ---------- midnight: the envelope ---------- */
  var gate = $('#lifafa'), env = $('#env'), gateBack = $('#lifafa-back');
  var gateOpen = false, envBusy = false, envTimers = [];
  function openGate() {
    if (gateOpen) return;
    gateOpen = true; envBusy = false;
    stopMushaira();
    env.className = 'env';
    gate.classList.remove('bye');
    gateBack.hidden = struck;
    gate.hidden = false;
    $('#leaves').inert = true;
    document.body.classList.add('gate-open');
    try { env.focus({ preventScroll: true }); } catch (e) {}
  }
  function closeGate() {
    envTimers.forEach(clearTimeout); envTimers = [];
    gateOpen = false;
    gate.hidden = true;
    $('#leaves').inert = false;
    document.body.classList.remove('gate-open');
  }
  function openLetter() {
    $('#leaves').inert = false;
    show('naya');
    try { $('#khat-h').focus({ preventScroll: true }); } catch (e) {}
  }
  env.addEventListener('click', function () {
    if (envBusy) return;
    envBusy = true;
    try { music.on(); } catch (e) {}
    fire(6500);
    if (reduce) { closeGate(); openLetter(); return; }
    env.classList.add('s1');                                              // the seal pops and the flap lifts
    envTimers.push(setTimeout(function () { env.classList.add('s2'); }, 520));      // the letter slides out
    envTimers.push(setTimeout(function () { gate.classList.add('bye'); openLetter(); }, 1650));
    envTimers.push(setTimeout(closeGate, 2300));
  });
  gateBack.addEventListener('click', closeGate);

  /* ---------- the two views ---------- */
  var rendered = false;
  function show(view) {
    var naya = view === 'naya';
    stopMushaira();
    if (naya) renderNaya();
    $('#wait').hidden = naya;
    $('#naya').hidden = !naya;
    document.body.dataset.view = view;
    $('#preview-pill').hidden = !(naya && !struck);
    window.scrollTo(0, 0);
  }
  function isMedia(m) { return m && (m.type === 'photo' || m.type === 'video') && m.src; }
  var MEDIA = (CFG.memories || []).filter(isMedia);

  function renderNaya() {
    if (rendered) return;
    rendered = true;
    var L = CFG.letter || {}, khat = $('#khat-body'), nth = 0;
    $('#khat-h').textContent = L.title || 'For ' + name;
    function para(cls, lines) {            // one paragraph; each entry is its own line, { u: '...' } marks a Roman Urdu line
      var p = el('p', cls);
      [].concat(lines).forEach(function (ln) {
        var u = ln && typeof ln === 'object';
        p.appendChild(el('span', 'ln' + (u ? ' u' : ''), u ? ln.u : ln));
      });
      p.style.setProperty('--d', (0.45 + nth++ * 0.08).toFixed(2) + 's');
      khat.appendChild(p);
      return p;
    }
    if (L.greeting) para('salaam', L.greeting);
    (L.body || []).forEach(function (lines) { para('', lines); });
    if (L.signoff || CFG.from) {
      var sign = para('sign', L.signoff || '');
      if (CFG.from) sign.appendChild(el('span', 'ln naam', CFG.from));
    }

    if (!scenes) scenes = buildScenes();      // the gallery needs to know where each picture sits in the film
    var wall = $('#muraqqa'), shown = 0;
    MEDIA.forEach(function (m, i) {
      if (m.gallery === false) return;
      shown++;
      var b = el('button', 'leaf');
      b.type = 'button';
      b.setAttribute('aria-label', (m.type === 'video' ? 'Play the film from clip ' : 'Play the film from photo ') + shown);
      var im = new Image();
      im.loading = 'lazy'; im.decoding = 'async'; im.alt = m.caption || '';
      if (m.w && m.h) { im.width = m.w; im.height = m.h; }
      im.src = m.type === 'video' ? (m.poster || '') : (m.thumb || m.src);
      b.appendChild(im);
      if (m.type === 'video') {
        var badge = el('span', 'clip');
        badge.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="fill" d="M8 5v14l11-7z"/></svg>';
        b.appendChild(badge);
      }
      b.addEventListener('click', function () { openFilm(sceneOf[i] || 0, b); });
      wall.appendChild(b);
    });
    if (!shown) {
      if (struck) $('#yaadein').hidden = true;
      else $('#yaadein-empty').hidden = false;
    }

    var cover = CFG.poster || (MEDIA.filter(function (m) { return m.type === 'photo'; })[0] || {}).src;
    if (cover) {
      $('#poster-img').style.backgroundImage = 'url("' + cover + '")';
      $('#poster').classList.add('has-img');
    }
    var grid = $('#bayaz-grid');
    POEMS.forEach(function (p) { grid.appendChild(sherNode(p)); });
  }

  /* ---------- the film ---------- */
  var filmEl = $('#film'), stage = $('#film-stage'), barEl = $('#film-bar'), countEl = $('#film-count'), pauseBtn = $('#film-pause');
  var FILM_POEMS = ['paas', 'raunaq', 'ishq', 'aankhen', 'gulab', 'inteha', 'dhoop', 'naqaab', 'lutf', 'nikamma'];
  var KB = ['kb-in', 'kb-left', 'kb-out', 'kb-right'];
  var scenes = null, sceneOf = [], starts = [], total = 0;
  var cache = {}, cur = null, idx = -1, elapsed = 0, playing = false, pending = false, token = 0, raf = 0, last = 0, opener = null, lastCount = '';

  function durOf(sc) {
    if (sc.kind === 'title') return 5.5;
    if (sc.kind === 'poem') return clamp(Number(CFG.poemSeconds) || 9, 4, 30);
    if (sc.kind === 'end') return Infinity;
    var s = Number(sc.item.seconds);
    if (sc.kind === 'video') return clamp(s || 6, 1.2, 20);
    return clamp(s || 5, 0.6, 20);
  }
  function buildScenes() {
    var list = [{ kind: 'title' }], n = 0;
    var mem = CFG.memories || [];
    function poem(id) { return poemById[id] ? { kind: 'poem', poem: poemById[id] } : null; }
    function push(sc) { if (sc) list.push(sc); }
    if (mem.some(function (m) { return m && m.type === 'poem'; })) {
      mem.forEach(function (m) {
        if (m && m.type === 'poem') push(poem(m.id));
        else if (isMedia(m)) { sceneOf[n++] = list.length; list.push({ kind: m.type, item: m, n: n }); }
      });
    } else {
      var q = FILM_POEMS.slice();
      push(poem(q.shift()));
      MEDIA.forEach(function (m, i) {
        if (i && i % 4 === 0 && q.length) push(poem(q.shift()));
        sceneOf[i] = list.length;
        list.push({ kind: m.type, item: m, n: i + 1 });
      });
      if (!MEDIA.length) q.slice(0, 5).forEach(function (id) { push(poem(id)); });
    }
    list.push({ kind: 'end' });
    list.forEach(function (sc) { sc.dur = durOf(sc); });
    var want = Number(CFG.filmSeconds);       // stretch or squeeze the photos so the film ends with its song
    if (want) {
      var flex = 0, fixed = 0;
      list.forEach(function (sc) { if (!isFinite(sc.dur)) return; if (sc.kind === 'photo') flex += sc.dur; else fixed += sc.dur; });
      var k = flex ? clamp((want - fixed) / flex, 0.5, 1.3) : 1;
      list.forEach(function (sc) { if (sc.kind === 'photo') sc.dur = Math.max(0.6, sc.dur * k); });
    }
    total = 0;
    list.forEach(function (sc, i) { starts[i] = total; if (isFinite(sc.dur)) total += sc.dur; });
    return list;
  }

  function stageRatio() { return (stage.clientWidth || 1) / (stage.clientHeight || 1); }

  function makeScene(sc) {
    var S = { dur: sc.dur, xf: 1.2, ready: Promise.resolve(), fit: noop, enter: noop, leave: noop, pause: noop, resume: noop };
    var node;
    if (sc.kind === 'title') {
      node = el('div', 'scene scene-title');
      var card = el('div', 'titlecard' + (reduce ? '' : ' reveal'));
      var t1 = el('p', 'titlecard-ur fade', 'نیا سال مبارک'); t1.lang = 'ur'; t1.dir = 'rtl'; t1.style.setProperty('--d', '.3s');
      var t2 = el('p', 'titlecard-year fade', '2027'); t2.style.setProperty('--d', '1.5s');
      var t3 = el('p', 'titlecard-for fade', 'for ' + name); t3.style.setProperty('--d', '2.4s');
      card.appendChild(t1); card.appendChild(t2); card.appendChild(t3);
      node.appendChild(card);
    } else if (sc.kind === 'poem') {
      node = el('div', 'scene scene-poem');
      node.appendChild(sherNode(sc.poem, { reveal: !reduce, film: true, pace: 0.8 }));
    } else if (sc.kind === 'end') {
      node = el('div', 'scene scene-end');
      if (poemById.sitaray) node.appendChild(sherNode(poemById.sitaray, { reveal: !reduce, film: true, pace: 0.8 }));
      node.appendChild(el('p', 'end-line', 'Here’s to every year after this one, ' + name + '.'));
      var acts = el('div', 'end-actions');
      var again = el('button', 'btn primary', 'Watch again'); again.type = 'button';
      var shut = el('button', 'btn', 'Close'); shut.type = 'button';
      again.addEventListener('click', function () { music.scene(true, 0); setPlaying(true); go(0); });
      shut.addEventListener('click', closeFilm);
      acts.appendChild(again); acts.appendChild(shut);
      node.appendChild(acts);
    } else {
      var it = sc.item, video = sc.kind === 'video';
      var ar = it.w && it.h ? it.w / it.h : 0;
      node = el('div', 'scene scene-media');
      S.xf = it.cut ? 0.12 : Math.min(0.7, sc.dur * 0.3);     // quicker pictures get a quicker fade
      var bg = el('div', 'scene-bg');
      var back = video ? it.poster : (it.thumb || it.src);
      if (back) bg.style.backgroundImage = 'url("' + back + '")';
      var fig = el('figure', 'scene-fg');
      var m;
      if (video) {
        m = document.createElement('video');
        m.muted = !it.sound; m.defaultMuted = !it.sound;
        m.playsInline = true; m.setAttribute('playsinline', '');
        m.loop = true; m.preload = 'auto'; m.disablePictureInPicture = true;
        if (it.poster) m.poster = it.poster;
        if (it.w && it.h) { m.width = it.w; m.height = it.h; }
        m.src = it.src;
        S.ready = new Promise(function (r) {
          if (m.readyState >= 1) return r();
          m.addEventListener('loadedmetadata', r, { once: true });
          m.addEventListener('error', r, { once: true });
        });
        S.enter = function () {
          try { m.currentTime = it.start || 0; } catch (e) {}
          var p = m.play(); if (p && p.catch) p.catch(noop);
        };
        S.leave = function () { m.pause(); m.removeAttribute('src'); m.load(); };
        S.pause = function () { m.pause(); };
        S.resume = function () { var p = m.play(); if (p && p.catch) p.catch(noop); };
      } else {
        m = new Image();
        m.alt = it.caption || ''; m.decoding = 'async'; m.draggable = false;
        if (it.w && it.h) { m.width = it.w; m.height = it.h; }
        m.src = it.src;
        S.ready = m.decode ? m.decode().catch(noop) : new Promise(function (r) { m.onload = m.onerror = r; });
      }
      fig.appendChild(m);
      if (it.caption) fig.appendChild(el('figcaption', '', it.caption));
      node.appendChild(bg); node.appendChild(fig);
      var move = sc.dur + 1;
      fig.style.setProperty('--dur', move.toFixed(2) + 's');
      S.fit = function () {
        var a = ar || (m.naturalWidth && m.naturalHeight ? m.naturalWidth / m.naturalHeight : 1);
        var sr = stageRatio();
        if (Math.abs(Math.log(a / sr)) < 0.2) { node.classList.add('bleed'); }
        else if (!video && !it.cut && !reduce && sc.dur >= 2.4 && a > 1.15 && sr < 0.8) {
          // a wide photo on a tall screen: show it large and travel across it
          var boxW = stage.clientWidth * 0.92 - 16, boxH = stage.clientHeight * 0.46 - 16;
          var over = boxH * a - boxW;
          if (over > 24) {
            node.classList.add('pan');
            var rev = sc.n % 2;
            m.style.setProperty('--pan-a', (rev ? -over : 0).toFixed(1) + 'px');
            m.style.setProperty('--pan-b', (rev ? 0 : -over).toFixed(1) + 'px');
            m.style.setProperty('--dur', move.toFixed(2) + 's');
            return;
          }
        }
        if (reduce) return;
        fig.style.setProperty('--kb', it.cut ? 'kb-cut' : KB[sc.n % KB.length]);
        fig.classList.add('kb');
      };
    }
    S.node = node;
    return S;
  }

  function getScene(i) {
    if (!cache[i]) cache[i] = makeScene(scenes[i]);
    return cache[i];
  }
  function go(i) {
    i = clamp(i, 0, scenes.length - 1);
    var my = ++token, next = getScene(i);
    pending = true;
    Promise.race([next.ready, wait(scenes[i].kind === 'video' ? 500 : 2600)]).then(function () {
      if (my !== token || filmEl.hidden) return;
      var prev = cur, prevIdx = idx;
      cur = next; idx = i; elapsed = 0; pending = false;
      next.node.style.setProperty('--xf', next.xf + 's');
      stage.appendChild(next.node);
      next.fit();
      void next.node.offsetWidth;
      next.node.classList.add('is-in');
      next.enter();
      if (!playing) next.pause();
      if (prev && prev !== next) {
        delete cache[prevIdx];
        setTimeout(function () { prev.leave(); prev.node.remove(); }, next.xf * 1000 + 90);
      }
      for (var k = 1; k <= 3; k++) if (i + k < scenes.length) getScene(i + k);
      paintProgress();
    });
  }
  function fmt(t) { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  function paintProgress() {
    if (!cur) return;
    var t = starts[idx] + (isFinite(cur.dur) ? Math.min(elapsed, cur.dur) : 0);
    barEl.style.transform = 'scaleX(' + (total ? clamp(t / total, 0, 1) : 1).toFixed(4) + ')';
    var txt = fmt(t) + ' / ' + fmt(total);
    if (txt !== lastCount) { lastCount = txt; countEl.textContent = txt; }
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(ts - last, 100);
    last = ts;
    drawDust(dt);
    if (!playing || !cur) return;
    elapsed += dt / 1000;
    paintProgress();
    if (!pending && elapsed >= cur.dur) go(idx + 1);
  }
  function setPlaying(on) {
    playing = on;
    stage.classList.toggle('paused', !on);
    pauseBtn.classList.toggle('is-paused', !on);
    pauseBtn.setAttribute('aria-pressed', on ? 'false' : 'true');
    pauseBtn.setAttribute('aria-label', on ? 'Pause' : 'Play');
    if (cur) { if (on) cur.resume(); else cur.pause(); }
    music.hold(!on);
  }
  var awake = null, awakeAsked = false;
  function keepAwake(on) {
    try {
      if (!on) { if (awake) { awake.release().catch(noop); awake = null; } return; }
      if (awake || awakeAsked || !navigator.wakeLock) return;
      awakeAsked = true;
      navigator.wakeLock.request('screen').then(function (l) {
        awakeAsked = false;
        if (filmEl.hidden) { l.release().catch(noop); return; }
        awake = l;
        l.addEventListener('release', function () { if (awake === l) awake = null; });
      }, function () { awakeAsked = false; });
    } catch (e) { awakeAsked = false; }
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !filmEl.hidden) keepAwake(true); });
  function openFilm(start, from) {
    if (!scenes) scenes = buildScenes();
    opener = from || null;
    filmEl.hidden = false;
    keepAwake(true);
    $('#leaves').inert = true;
    document.body.classList.add('film-open');
    stage.textContent = '';
    cache = {}; cur = null; idx = -1; lastCount = '';
    sizeDust();
    setPlaying(true);
    music.scene(true, starts[start || 0] || 0);
    music.on();
    go(start || 0);
    last = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
    $('#film-close').focus();
  }
  function closeFilm() {
    if (filmEl.hidden) return;
    token++;
    cancelAnimationFrame(raf);
    if (cur) cur.leave();
    Object.keys(cache).forEach(function (k) { cache[k].leave(); });
    cache = {}; cur = null; pending = false;
    stage.textContent = '';
    filmEl.hidden = true;
    keepAwake(false);
    $('#leaves').inert = false;
    document.body.classList.remove('film-open');
    music.scene(false);
    if (opener && opener.focus) opener.focus();
  }
  function step(d) {
    if (!cur || pending) return;
    go(idx + d);
  }
  $('#film-prev').addEventListener('click', function () { step(-1); });
  $('#film-next').addEventListener('click', function () { step(1); });
  $('#film-close').addEventListener('click', closeFilm);
  pauseBtn.addEventListener('click', function () { setPlaying(!playing); });
  $('#play-film').addEventListener('click', function () { openFilm(0, this); });
  $('#poster').addEventListener('click', function () { openFilm(0, this); });

  // tap right or left to move, hold to pause
  var holdTimer = 0, held = false, downOn = false;
  function onControl(t) { return t.closest && t.closest('button, a, .film-top, .end-actions'); }
  filmEl.addEventListener('pointerdown', function (e) {
    if (onControl(e.target)) return;
    downOn = true; held = false;
    clearTimeout(holdTimer);
    holdTimer = setTimeout(function () { if (playing) { held = true; setPlaying(false); } }, 260);
  });
  filmEl.addEventListener('pointerup', function (e) {
    clearTimeout(holdTimer);
    if (!downOn) return;
    downOn = false;
    if (held) { held = false; setPlaying(true); return; }
    if (!playing) { setPlaying(true); return; }
    step(e.clientX < filmEl.clientWidth * 0.3 ? -1 : 1);
  });
  filmEl.addEventListener('pointercancel', function () {
    clearTimeout(holdTimer);
    downOn = false;
    if (held) { held = false; setPlaying(true); }
  });
  filmEl.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('keydown', function (e) {
    if (filmEl.hidden) return;
    if (e.key === 'Escape') { closeFilm(); return; }
    if (e.key === 'ArrowRight') { step(1); return; }
    if (e.key === 'ArrowLeft') { step(-1); return; }
    if ((e.key === ' ' || e.key === 'k') && !(e.target.closest && e.target.closest('button'))) {
      e.preventDefault();
      setPlaying(!playing);
    }
  });

  /* ---------- little hearts drifting over the film ---------- */
  var dust = $('#film-dust'), dctx = dust.getContext('2d'), motes = [], dW = 0, dH = 0, dR = 1;
  function sizeDust() {
    dR = Math.min(window.devicePixelRatio || 1, 2);
    dW = filmEl.clientWidth; dH = filmEl.clientHeight;
    dust.width = Math.round(dW * dR); dust.height = Math.round(dH * dR);
    motes = [];
    if (reduce) return;
    var n = clamp(Math.round(dW * dH / 42000), 9, 26);
    for (var i = 0; i < n; i++) {
      motes.push({ x: Math.random() * dW, y: Math.random() * dH, s: 3.5 + Math.random() * 5.5, vx: (Math.random() - 0.5) * 8, vy: -7 - Math.random() * 12,
        p: Math.random() * 6.28, rot: (Math.random() - 0.5) * 0.7, c: i % 3 ? '#ffffff' : '#ff9fbe' });
    }
  }
  function drawDust(dt) {
    if (!motes.length) return;
    dctx.setTransform(1, 0, 0, 1, 0, 0);
    dctx.clearRect(0, 0, dust.width, dust.height);
    var s = playing ? dt / 1000 : 0;
    for (var i = 0; i < motes.length; i++) {
      var m = motes[i];
      m.x += m.vx * s; m.y += m.vy * s; m.p += s * 1.3;
      if (m.y < -12) { m.y = dH + 12; m.x = Math.random() * dW; }
      if (m.x < -12) m.x = dW + 12; else if (m.x > dW + 12) m.x = -12;
      dctx.globalAlpha = 0.3 + 0.35 * (0.5 + 0.5 * Math.sin(m.p));
      dctx.fillStyle = m.c;
      stamp(dctx, HEART, m.x, m.y, m.s, m.rot + Math.sin(m.p) * 0.2, dR);
    }
    dctx.globalAlpha = 1;
  }

  /* ---------- hearts and sparkles drifting up the page ---------- */
  var sky = $('#sky'), sctx = sky.getContext('2d'), floaters = [], sW = 0, sH = 0, sR = 1;
  var HEART_PINKS = ['#ff8fb4', '#ffffff', '#ff9fbe', '#ffffff', '#f7a8c4'];
  function sizeSky() {
    sR = Math.min(window.devicePixelRatio || 1, 2);
    sW = window.innerWidth; sH = window.innerHeight;
    sky.width = Math.round(sW * sR); sky.height = Math.round(sH * sR);
    var n = clamp(Math.round(sW * sH / 20000), 22, 72);
    floaters = [];
    for (var i = 0; i < n; i++) {
      var spark = i % 5 < 2;
      floaters.push({ spark: spark, x: Math.random() * sW, y: Math.random() * sH, s: spark ? 3 + Math.random() * 5 : 4 + Math.random() * 8,
        vy: spark ? 0 : 7 + Math.random() * 14, sway: 6 + Math.random() * 14, p: Math.random() * 6.28, v: 0.5 + Math.random() * 1.1,
        rot: (Math.random() - 0.5) * 0.7, a: 0.45 + Math.random() * 0.4,
        c: spark ? (i % 2 ? '#ffffff' : '#ffd670') : HEART_PINKS[i % HEART_PINKS.length] });
    }
    drawSky(0, 0);
  }
  function drawSky(t, dt) {
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.clearRect(0, 0, sky.width, sky.height);
    for (var i = 0; i < floaters.length; i++) {
      var f = floaters[i];
      sctx.fillStyle = f.c;
      if (f.spark) {
        var tw = reduce ? 0.8 : 0.5 + 0.5 * Math.sin(f.p + t * f.v * 2);
        sctx.globalAlpha = 0.35 + 0.65 * tw;
        stamp(sctx, SPARK, f.x, f.y, f.s * (0.6 + 0.4 * tw), 0, sR);
      } else {
        f.y -= f.vy * dt;
        if (f.y < -20) { f.y = sH + 20; f.x = Math.random() * sW; }
        sctx.globalAlpha = f.a;
        stamp(sctx, HEART, f.x + Math.sin(f.p + t * f.v * 0.6) * f.sway, f.y, f.s, f.rot + Math.sin(f.p + t * f.v) * 0.18, sR);
      }
    }
    sctx.globalAlpha = 1;
  }
  var skyLast = 0;
  function skyLoop(ts) {
    requestAnimationFrame(skyLoop);
    if (document.hidden || !filmEl.hidden || ts - skyLast < 33) return;
    var dt = skyLast ? Math.min((ts - skyLast) / 1000, 0.1) : 0;
    skyLast = ts;
    drawSky(ts / 1000, dt);
  }
  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { sizeSky(); if (!filmEl.hidden) sizeDust(); }, 160);
  });
  sizeSky();
  if (!reduce) requestAnimationFrame(skyLoop);

  /* ---------- a burst of hearts at midnight ---------- */
  var fw = $('#fw'), fctx = fw.getContext('2d'), sparks = [], fwUntil = 0, fwRaf = 0, fwLast = 0, fwNext = 0, fW = 0, fH = 0, fR = 1;
  var FW_COLOURS = ['#ff5c93', '#ff8fb4', '#ffb5cd', '#ffd670', '#c9a7ff', '#c92a63'];
  function burst() {
    var x = fW * (0.12 + Math.random() * 0.76), y = fH * (0.12 + Math.random() * 0.4);
    var n = 22 + Math.floor(Math.random() * 14), sp = 150 + Math.random() * 170;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * 6.2832 + Math.random() * 0.3, v = sp * (0.45 + Math.random() * 0.7);
      sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0, max: 1.5 + Math.random() * 1.1, s: 4 + Math.random() * 6,
        rot: (Math.random() - 0.5) * 1.2, vr: (Math.random() - 0.5) * 3, c: FW_COLOURS[Math.floor(Math.random() * FW_COLOURS.length)] });
    }
  }
  function fwLoop(ts) {
    var dt = Math.min((ts - fwLast) / 1000, 0.05);
    fwLast = ts;
    fctx.setTransform(1, 0, 0, 1, 0, 0);
    fctx.clearRect(0, 0, fw.width, fw.height);
    if (ts < fwUntil && ts > fwNext) { burst(); fwNext = ts + 300 + Math.random() * 520; }
    for (var i = sparks.length - 1; i >= 0; i--) {
      var s = sparks[i];
      s.life += dt;
      if (s.life >= s.max) { sparks.splice(i, 1); continue; }
      s.vx *= 0.985; s.vy = s.vy * 0.985 + 190 * dt;
      s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt;
      fctx.globalAlpha = Math.min(1, (s.max - s.life) / 0.5);
      fctx.fillStyle = s.c;
      stamp(fctx, HEART, s.x, s.y, s.s, s.rot, fR);
    }
    fctx.globalAlpha = 1;
    if (ts < fwUntil || sparks.length) fwRaf = requestAnimationFrame(fwLoop);
    else { fw.hidden = true; fwRaf = 0; }
  }
  function fire(ms) {
    if (reduce) return;
    fR = Math.min(window.devicePixelRatio || 1, 2);
    fw.hidden = false;
    fW = window.innerWidth; fH = window.innerHeight;
    fw.width = Math.round(fW * fR); fw.height = Math.round(fH * fR);
    fwUntil = performance.now() + ms;
    if (!fwRaf) { fwLast = performance.now(); fwNext = 0; fwRaf = requestAnimationFrame(fwLoop); }
  }

  /* ---------- owner preview: tap the moon five times ---------- */
  var taps = [];
  $('#moon').addEventListener('click', function () {
    var now = Date.now();
    taps = taps.filter(function (t) { return now - t < 2500; });
    taps.push(now);
    if (taps.length >= 5 && !struck) {
      taps = [];
      if (document.body.dataset.view === 'naya') show('wait'); else openGate();
    }
  });
  $('#preview-exit').addEventListener('click', function () { show('wait'); });

  /* ---------- begin ---------- */
  if (Date.now() >= MIDNIGHT) {
    strike(false);          // already 2027: the envelope is waiting
  } else {
    tick();
    cdTimer = setInterval(tick, 250);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && !struck) tick(); });
  }
})();
