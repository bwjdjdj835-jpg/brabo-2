// Campo de pontos minúsculos ligados por linhas finas, atrás do palco.
// 100 bilhões não cabem na tela: aqui são ~1.000 pontos que representam a mesma ideia.
(function () {
  var palco = document.querySelector('.palco');
  if (!palco) return;
  var c = document.createElement('canvas');
  c.id = 'rede';
  palco.insertBefore(c, palco.firstChild);
  var ctx = c.getContext('2d');
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var N = 1000, DIST = 42, D2 = DIST * DIST;
  var cores = ['#fff3c4', '#ffd400', '#ff8a5c', '#8fd8ff'];
  var W = 0, H = 0, pts = [];

  function ajustar() {
    var r = palco.getBoundingClientRect();
    W = r.width; H = r.height;
    c.width = W * dpr; c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function criar() {
    pts = [];
    for (var i = 0; i < N; i++) {
      pts.push({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22,
        r: Math.random() * .9 + .35, c: cores[i % cores.length]
      });
    }
  }
  function quadro() {
    ctx.clearRect(0, 0, W, H);
    var i, j, p, q, dx, dy;
    for (i = 0; i < N; i++) {
      p = pts[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx = -p.vx;
      if (p.y < 0 || p.y > H) p.vy = -p.vy;
    }
    ctx.lineWidth = .45;
    ctx.strokeStyle = 'rgba(255,212,0,0.14)';
    ctx.beginPath();
    for (i = 0; i < N; i++) {
      p = pts[i];
      for (j = i + 1; j < N; j++) {
        q = pts[j];
        dx = p.x - q.x; dy = p.y - q.y;
        if (dx * dx + dy * dy < D2) { ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); }
      }
    }
    ctx.stroke();
    ctx.globalAlpha = .85;
    for (i = 0; i < N; i++) {
      p = pts[i];
      ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(quadro);
  }

  var tentativas = 0;
  (function esperar() {
    ajustar();
    if (W < 10 && tentativas++ < 100) return setTimeout(esperar, 100);
    criar();
    quadro();
  })();
  addEventListener('resize', function () { ajustar(); criar(); });
})();
