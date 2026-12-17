/* Seitenweiter Schneefall – Schenk & Plomer
   Leichtgewichtiger Canvas-Overlay. Respektiert prefers-reduced-motion.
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
      update();
      requestAnimationFrame(draw);
    }

    function update() {
      angle += 0.008;
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.s;
        f.x += Math.sin(angle + f.d) * 0.6;     // sanftes seitliches Driften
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
