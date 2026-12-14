// Bolinha que viaja entre as interfaces (v6 e Homem de Ferro). Arrastável; um clique troca de visual.
(function () {
  var KEY = 'braga.troca.pos';
  var noIron = /\/ironman\//.test(location.pathname);
  var alvo = noIron ? '../v6/index.html' : '../ironman/index.html';
  var rotulo = noIron ? 'Voltar para o visual v6' : 'Trocar para o visual Homem de Ferro';

  var css = document.createElement('style');
  css.textContent = '#troca{position:fixed;right:18px;bottom:18px;width:46px;height:46px;border-radius:50%;border:1px solid #fff6;' +
    'background:radial-gradient(circle at 35% 35%,#fff8,#ffd400 40%,#ff3b5c 80%);box-shadow:0 0 18px #ffd400aa,0 0 36px #ff3b5c66;' +
    'color:#111;font:700 12px Segoe UI,sans-serif;cursor:grab;z-index:9999;touch-action:none;' +
    'transition:transform .35s ease,opacity .35s ease,box-shadow .2s}' +
    '#troca:hover{box-shadow:0 0 26px #ffd400,0 0 48px #ff3b5c}' +
    '#troca.voando{transform:scale(1.8);opacity:0}';
  document.head.appendChild(css);

  var b = document.createElement('button');
  b.id = 'troca';
  b.title = rotulo;
  b.setAttribute('aria-label', rotulo);
  b.textContent = noIron ? 'v6' : 'IM';
  document.body.appendChild(b);

  try {
    var p = JSON.parse(localStorage.getItem(KEY));
    if (p && typeof p.x === 'number') {
      b.style.right = 'auto'; b.style.bottom = 'auto';
      b.style.left = p.x + 'px'; b.style.top = p.y + 'px';
    }
  } catch (e) {}

  var inicio = null, movido = false;
  b.addEventListener('pointerdown', function (e) {
    inicio = { x: e.clientX, y: e.clientY, bx: b.getBoundingClientRect().left, by: b.getBoundingClientRect().top };
    movido = false;
    b.setPointerCapture(e.pointerId);
    b.style.cursor = 'grabbing';
  });
  b.addEventListener('pointermove', function (e) {
    if (!inicio) return;
    var dx = e.clientX - inicio.x, dy = e.clientY - inicio.y;
    if (!movido && Math.hypot(dx, dy) < 5) return;
    movido = true;
    var x = Math.min(Math.max(0, inicio.bx + dx), innerWidth - b.offsetWidth);
    var y = Math.min(Math.max(0, inicio.by + dy), innerHeight - b.offsetHeight);
    b.style.right = 'auto'; b.style.bottom = 'auto';
    b.style.left = x + 'px'; b.style.top = y + 'px';
  });
  b.addEventListener('pointerup', function () {
    b.style.cursor = 'grab';
    if (!inicio) return;
    inicio = null;
    if (movido) {
      var r = b.getBoundingClientRect();
      try { localStorage.setItem(KEY, JSON.stringify({ x: r.left, y: r.top })); } catch (e) {}
      return;
    }
    b.classList.add('voando');
    setTimeout(function () { location.href = alvo; }, 350);
  });
})();
