/* Seitenweiter Schneefall + Weihnachtsmann – Schenk & Plomer
   Leichtgewichtiger Canvas-Overlay. Respektiert prefers-reduced-motion.
   Extras: dichter Schneefall; ab und zu fliegt der Weihnachtsmann mit Rentieren
   durchs Bild – klickt man ihn an, explodiert er in Geschenke & Funken.
   Läuft bis einschließlich Januar; danach einfach <script src="/snow.js"> entfernen. */
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function start() {
    if (document.getElementById('sp-snow')) return;

    /* ---------- Canvas (Schnee + Explosionen) ---------- */
    var canvas = document.createElement('canvas');
    canvas.id = 'sp-snow';
    canvas.style.cssText =
      'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9998;';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);

    var ctx = canvas.getContext('2d');
    var w, h, dpr, flakes;
    var particles = [];
    var rings = [];

    // Zeigerposition – Schnee weicht der Maus / dem Finger aus
    var mx = -9999, my = -9999, hasPointer = false;
    var REPEL = 95;
    function setPointer(x, y) { mx = x; my = y; hasPointer = true; }
    window.addEventListener('mousemove', function (e) { setPointer(e.clientX, e.clientY); }, { passive: true });
    window.addEventListener('mouseout', function (e) { if (!e.relatedTarget) hasPointer = false; }, { passive: true });
    window.addEventListener('touchmove', function (e) {
      if (e.touches && e.touches[0]) setPointer(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    window.addEventListener('touchend', function () { hasPointer = false; }, { passive: true });

    function count() {
      // Dichter Schneefall, an die Fläche gekoppelt, auf Mobil weniger
      var base = (w * h) / 11000;
      return Math.round(Math.min(w < 768 ? 110 : 240, base));
    }

    function makeFlake() {
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2.8 + 0.8,          // Radius
        s: Math.random() * 0.9 + 0.3,          // Sinkgeschwindigkeit
        d: Math.random() * 1,                   // Drift-Phase
        o: Math.random() * 0.5 + 0.35           // Deckkraft
      };
    }

    function resize() {
      dpr = window.devicePixelRatio || 1;
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = count();
      flakes = [];
      for (var i = 0; i < n; i++) flakes.push(makeFlake());
    }

    /* ---------- Explosion ---------- */
    function explode(cx, cy) {
      var colors = ['#e8181f', '#f1c40f', '#ffffff', '#2ecc71', '#3498db', '#ff7f27'];
      for (var i = 0; i < 60; i++) {
        var a = Math.random() * Math.PI * 2, sp = Math.random() * 7 + 2;
        particles.push({
          x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.5,
          r: Math.random() * 3 + 1.5, c: colors[i % colors.length], life: 1, emoji: null
        });
      }
      var debris = ['🎁', '⭐', '🔴', '🎄', '❄️', '🦌'];
      for (var j = 0; j < 8; j++) {
        var a2 = Math.random() * Math.PI * 2, sp2 = Math.random() * 6 + 2;
        particles.push({
          x: cx, y: cy, vx: Math.cos(a2) * sp2, vy: Math.sin(a2) * sp2 - 3,
          life: 1, emoji: debris[j % debris.length],
          rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
          size: Math.random() * 12 + 18
        });
      }
      rings.push({ x: cx, y: cy, rad: 6, life: 1 });
    }

    function drawParticles() {
      var i;
      // Schockwellen-Ringe
      for (i = rings.length - 1; i >= 0; i--) {
        var rg = rings[i];
        rg.rad += 6;
        rg.life -= 0.05;
        if (rg.life <= 0) { rings.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(rg.life, 0) * 0.6;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, rg.rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Partikel
      for (i = particles.length - 1; i >= 0; i--) {
        var p = particles[i];
        p.vy += 0.13;                 // Schwerkraft
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.012;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(p.life, 0);
        if (p.emoji) {
          p.rot += p.vr;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.font = p.size + 'px serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(p.emoji, 0, 0);
          ctx.restore();
        } else {
          ctx.fillStyle = p.c;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    /* ---------- Schnee zeichnen ---------- */
    var angle = 0;
    function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#ffffff';
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        ctx.globalAlpha = f.o;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      drawParticles();
      update();
      updateSanta();
      requestAnimationFrame(draw);
    }

    function update() {
      angle += 0.008;
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.s;
        f.x += Math.sin(angle + f.d) * 0.6;     // sanftes seitliches Driften

        // Schnee weicht dem Zeiger aus
        if (hasPointer) {
          var dx = f.x - mx, dy = f.y - my;
          var dist2 = dx * dx + dy * dy;
          if (dist2 < REPEL * REPEL && dist2 > 0.01) {
            var dist = Math.sqrt(dist2);
            var force = (REPEL - dist) / REPEL;   // 0..1, nah = stark
            f.x += (dx / dist) * force * force * 6;
            f.y += (dy / dist) * force * force * 6;
          }
        }

        if (f.y > h + 5) {
          f.y = -5;
          f.x = Math.random() * w;
        }
        if (f.x > w + 5) f.x = -5;
        else if (f.x < -5) f.x = w + 5;
      }
    }

    /* ---------- Weihnachtsmann mit Rentieren ---------- */
    var SANTA_SVG =
      '<svg viewBox="0 0 340 150" xmlns="http://www.w3.org/2000/svg" width="100%">' +
        // Funkenschweif
        '<circle cx="6" cy="64" r="2.4" fill="#f1c40f" opacity="0.85"/>' +
        '<circle cx="2" cy="98" r="1.8" fill="#ffffff" opacity="0.7"/>' +
        '<circle cx="12" cy="120" r="1.6" fill="#f1c40f" opacity="0.6"/>' +
        // Leinen
        '<path d="M106,92 Q160,78 300,60" stroke="#4a2f1a" stroke-width="2.2" fill="none"/>' +
        // --- Schlitten + Weihnachtsmann ---
        '<path d="M14,112 L104,112 Q118,112 118,98 Q118,92 126,94" stroke="#f1c40f" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<path d="M20,110 L104,110 L98,78 Q96,70 84,70 L44,70 Q26,70 22,92 Z" fill="#c0392b"/>' +
        '<path d="M22,92 Q26,70 44,70 L84,70 Q96,70 98,78" stroke="#f1c40f" stroke-width="4" fill="none"/>' +
        // Geschenksack
        '<ellipse cx="40" cy="80" rx="16" ry="14" fill="#7a4b28"/>' +
        '<rect x="26" y="58" width="13" height="13" rx="2" fill="#2ecc71"/>' +
        '<rect x="31.5" y="58" width="2" height="13" fill="#f1c40f"/>' +
        '<rect x="43" y="62" width="12" height="12" rx="2" fill="#3498db"/>' +
        '<rect x="48" y="62" width="2" height="12" fill="#fff"/>' +
        // Santa Körper
        '<ellipse cx="74" cy="72" rx="14" ry="16" fill="#c0392b"/>' +
        '<rect x="60" y="74" width="28" height="7" rx="1" fill="#3a2410"/>' +
        '<rect x="71" y="74" width="7" height="7" fill="#f1c40f"/>' +
        // Bart + Gesicht
        '<path d="M66,58 Q74,76 82,58 Q80,67 74,67 Q68,67 66,58 Z" fill="#ffffff"/>' +
        '<circle cx="74" cy="54" r="8" fill="#f3c79b"/>' +
        // Mütze
        '<path d="M65,50 Q70,34 88,42 L82,52 Z" fill="#c0392b"/>' +
        '<rect x="63" y="48" width="21" height="5" rx="2.5" fill="#ffffff"/>' +
        '<circle cx="89" cy="40" r="4.5" fill="#ffffff"/>' +
        // winkender Arm
        '<path d="M84,66 Q97,60 95,46" stroke="#c0392b" stroke-width="8" fill="none" stroke-linecap="round"/>' +
        '<circle cx="95" cy="44" r="4.5" fill="#f3c79b"/>' +
        // --- Rentier B (hinten) ---
        '<g transform="translate(150,46)">' +
          '<path d="M20,40 L14,66 M28,41 L26,66 M50,41 L56,66 M44,40 L40,66" stroke="#6b4423" stroke-width="5" stroke-linecap="round" fill="none"/>' +
          '<path d="M15,28 l-7,-3 l3,9 Z" fill="#6b4423"/>' +
          '<ellipse cx="36" cy="34" rx="22" ry="12" fill="#8b5a2b"/>' +
          '<path d="M50,28 L58,12 L66,22 L54,36 Z" fill="#8b5a2b"/>' +
          '<ellipse cx="62" cy="16" rx="11" ry="9" fill="#8b5a2b"/>' +
          '<ellipse cx="55" cy="7" rx="4" ry="6" fill="#6b4423" transform="rotate(-20 55 7)"/>' +
          '<ellipse cx="72" cy="20" rx="6" ry="5" fill="#a9733f"/>' +
          '<path d="M58,9 C54,-2 48,0 46,-6 M58,9 C60,0 66,2 70,-4 M70,-4 c2,-3 6,-3 7,-6 M46,-6 c-2,-3 -6,-2 -8,-5" stroke="#5a3a1a" stroke-width="3" fill="none" stroke-linecap="round"/>' +
          '<circle cx="64" cy="13" r="1.6" fill="#2b1a0e"/>' +
        '</g>' +
        // --- Rentier A (Rudolph, vorne) ---
        '<g transform="translate(240,40)">' +
          '<path d="M20,40 L16,66 M28,41 L30,66 M50,41 L54,66 M44,40 L46,66" stroke="#6b4423" stroke-width="5" stroke-linecap="round" fill="none"/>' +
          '<path d="M15,28 l-7,-3 l3,9 Z" fill="#6b4423"/>' +
          '<ellipse cx="36" cy="34" rx="22" ry="12" fill="#8b5a2b"/>' +
          '<path d="M50,28 L58,12 L66,22 L54,36 Z" fill="#8b5a2b"/>' +
          '<ellipse cx="62" cy="16" rx="11" ry="9" fill="#8b5a2b"/>' +
          '<ellipse cx="55" cy="7" rx="4" ry="6" fill="#6b4423" transform="rotate(-20 55 7)"/>' +
          '<ellipse cx="72" cy="20" rx="6" ry="5" fill="#a9733f"/>' +
          '<path d="M58,9 C54,-2 48,0 46,-6 M58,9 C60,0 66,2 70,-4 M70,-4 c2,-3 6,-3 7,-6 M46,-6 c-2,-3 -6,-2 -8,-5" stroke="#5a3a1a" stroke-width="3" fill="none" stroke-linecap="round"/>' +
          '<circle cx="64" cy="13" r="1.6" fill="#2b1a0e"/>' +
          '<circle cx="78" cy="22" r="8" fill="#e8181f" opacity="0.35"/>' +
          '<circle cx="78" cy="22" r="4.5" fill="#e8181f"/>' +
        '</g>' +
      '</svg>';

    var stage = document.createElement('div');
    stage.id = 'sp-santa-stage';
    stage.style.cssText =
      'position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:9999;';
    var santa = document.createElement('div');
    santa.id = 'sp-santa';
    santa.title = 'Klick mich! 🎁';
    santa.style.cssText =
      'position:absolute;top:0;left:0;width:200px;cursor:pointer;pointer-events:auto;' +
      'will-change:transform;display:none;filter:drop-shadow(0 6px 10px rgba(0,0,0,0.25));';
    santa.innerHTML = SANTA_SVG;
    stage.appendChild(santa);
    document.body.appendChild(stage);

    var S = { active: false, x: 0, baseY: 0, phase: 0, speed: 0, wid: 200 };
    var santaTimer = null;

    function launchSanta() {
      if (S.active) return;
      var vw = window.innerWidth, vh = window.innerHeight;
      S.wid = Math.min(220, Math.max(150, vw * 0.18));
      santa.style.width = S.wid + 'px';
      S.baseY = vh * (0.08 + Math.random() * 0.22);
      S.x = -S.wid - 60;
      S.phase = Math.random() * Math.PI * 2;
      S.speed = (vw + S.wid + 120) / (720 + Math.random() * 360); // ~12–18 s pro Überflug
      S.active = true;
      santa.style.display = 'block';
    }

    function scheduleSanta(min, span) {
      clearTimeout(santaTimer);
      santaTimer = setTimeout(launchSanta, min + Math.random() * span);
    }

    function updateSanta() {
      if (!S.active) return;
      S.x += S.speed;
      S.phase += 0.03;
      var y = S.baseY + Math.sin(S.phase) * 14;
      santa.style.transform = 'translate(' + S.x + 'px,' + y + 'px)';
      if (S.x > window.innerWidth + 60) {
        S.active = false;
        santa.style.display = 'none';
        scheduleSanta(16000, 22000);
      }
    }

    santa.addEventListener('click', function () {
      if (!S.active) return;
      var rect = santa.getBoundingClientRect();
      explode(rect.left + rect.width / 2, rect.top + rect.height * 0.55);
      S.active = false;
      santa.style.display = 'none';
      scheduleSanta(12000, 16000);
    });

    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(draw);
    scheduleSanta(6000, 4000);   // erster Überflug nach ~6–10 s
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
