/* Seitenweiter Schneefall – Schenk & Plomer
   Leichtgewichtiger Canvas-Overlay. Respektiert prefers-reduced-motion.
   Extras: Schnee weicht dem Mauszeiger aus + leuchtende rote "Rudolph-Nase" am Cursor.
   Läuft bis einschließlich Januar; danach einfach <script src="/snow.js"> entfernen. */
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function start() {
    if (document.getElementById('sp-snow')) return;

    var canvas = document.createElement('canvas');
    canvas.id = 'sp-snow';
    canvas.style.cssText =
      'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9998;';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);

    var ctx = canvas.getContext('2d');
    var w, h, dpr, flakes;

    // Maus-/Zeigerposition
    var mx = -9999, my = -9999;   // aktuelle Zeigerposition
    var nx = -9999, ny = -9999;   // geglättete Nasenposition (läuft dem Zeiger sanft nach)
    var hasPointer = false;
    var REPEL = 95;               // Radius, in dem Schnee weggeschoben wird (px)

    function count() {
      // Dichte an die Fläche koppeln, auf Mobil weniger
      var base = (w * h) / 16000;
      return Math.round(Math.min(w < 768 ? 70 : 150, base));
    }

    function makeFlake() {
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2.6 + 0.8,          // Radius
        s: Math.random() * 0.8 + 0.3,          // Sinkgeschwindigkeit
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

    // Zeiger verfolgen
    function setPointer(x, y) {
      mx = x; my = y;
      if (!hasPointer) { nx = x; ny = y; hasPointer = true; }
    }
    window.addEventListener('mousemove', function (e) { setPointer(e.clientX, e.clientY); }, { passive: true });
    window.addEventListener('mouseout', function (e) { if (!e.relatedTarget) hasPointer = false; }, { passive: true });
    window.addEventListener('touchmove', function (e) {
      if (e.touches && e.touches[0]) setPointer(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    window.addEventListener('touchend', function () { hasPointer = false; }, { passive: true });

    function drawNose() {
      if (!hasPointer) return;
      // Nase läuft dem Zeiger geschmeidig nach
      nx += (mx - nx) * 0.25;
      ny += (my - ny) * 0.25;

      // weicher roter Schein
      var glow = ctx.createRadialGradient(nx, ny, 0, nx, ny, 22);
      glow.addColorStop(0, 'rgba(255,40,40,0.55)');
      glow.addColorStop(0.4, 'rgba(255,30,30,0.28)');
      glow.addColorStop(1, 'rgba(255,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(nx, ny, 22, 0, Math.PI * 2);
      ctx.fill();

      // kräftiger Nasen-Kern
      ctx.fillStyle = '#e8181f';
      ctx.beginPath();
      ctx.arc(nx, ny, 6, 0, Math.PI * 2);
      ctx.fill();

      // kleines Glanzlicht
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.beginPath();
      ctx.arc(nx - 2, ny - 2, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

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
      drawNose();
      update();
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

    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(draw);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
