// Campo de pontos minúsculos ligados por linhas finas. Cada ponto mostra uma memória real ao clicar.
// 100 bilhões não cabem na tela: aqui são ~1.000 pontos. Os que não têm memória dizem isso.
(function () {
  var palco = document.querySelector('.palco');
  if (!palco) return;
  var c = document.createElement('canvas');
  c.id = 'rede';
  palco.insertBefore(c, palco.firstChild);
  var pop = document.createElement('div');
  pop.id = 'memoria-pop';
  pop.hidden = true;
  pop.innerHTML = '<button class="fechar" aria-label="Fechar">✕</button><h5></h5><p></p>';
  palco.appendChild(pop);
  pop.querySelector('.fechar').addEventListener('click', function () { pop.hidden = true; });

  var ctx = c.getContext('2d');
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var N = 1000, DIST = 42, D2 = DIST * DIST;
  var cores = ['#fff3c4', '#ffd400', '#ff8a5c', '#8fd8ff'];
  var W = 0, H = 0, pts = [], itens = [];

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

  // memória real: cada item ocupa um ponto, na ordem (conversa, depois projetos)
  function montar(d) {
    var out = [];
    (d.conversa || []).forEach(function (f) {
      out.push({ titulo: 'Conversa · ' + (f.quem || '?') + ' · ' + (f.hora || ''), texto: f.texto || '' });
    });
    (d.projetos || []).forEach(function (p) {
      out.push({ titulo: 'Projeto · ' + (p.tipo || '') + ' · ' + (p.hora || ''), texto: (p.pedido || '') + (p.resumo ? '\n' + p.resumo : '') });
    });
    return out;
  }
  function carregarMemoria() {
    var api = window.pywebview && window.pywebview.api;
    if (!api || !api.memoria_itens) return;
    api.memoria_itens().then(function (d) { itens = montar(d || {}); }).catch(function () {});
  }

  function mostrar(i) {
    var it = itens[i];
    pop.querySelector('h5').textContent = it ? it.titulo : 'Ponto sem memória';
    pop.querySelector('p').textContent = it ? it.texto
      : 'Este ponto ainda não tem memória ligada. Os pontos ganham memória conforme a conversa e os projetos são salvos.';
    pop.hidden = false;
  }

  palco.addEventListener('click', function (e) {
    if (pop.contains(e.target)) return;
    var r = palco.getBoundingClientRect();
    var x = e.clientX - r.left, y = e.clientY - r.top;
    var melhor = -1, menor = 64; // raio de 8 px
    for (var i = 0; i < pts.length; i++) {
      var dx = pts[i].x - x, dy = pts[i].y - y, d2 = dx * dx + dy * dy;
      if (d2 < menor) { menor = d2; melhor = i; }
    }
    if (melhor < 0) { pop.hidden = true; return; }
    mostrar(melhor);
  });

  addEventListener('pywebviewready', carregarMemoria);
  carregarMemoria();

  var tentativas = 0;
  (function esperar() {
    ajustar();
    if (W < 10 && tentativas++ < 100) return setTimeout(esperar, 100);
    criar();
    quadro();
  })();
  addEventListener('resize', function () { ajustar(); criar(); });
})();
