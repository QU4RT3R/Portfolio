/*
 * 마우스 커서와 지나간 자리에 남는 파티클.
 * 화면 전체를 덮는 투명한 캔버스 하나에 둘 다 그린다.
 * 휴대폰에서는 커서 없이, 톡 누른 자리에 파티클만 터진다.
 */
(() => {
  'use strict';

  //===================== 고치는 곳 =====================
  // 거리는 화면 픽셀, 시간은 초

  const IMAGE = 'asset/mouse.png';  // 16x16 칸이 가로 3개, 세로 2개
  const SCALE = 3;                  // 그림의 한 픽셀을 몇 배로 보여 줄지

  // 파티클 색. 나온 뒤 차례로 바뀌고, 마지막 색에서 투명해지며 사라진다
  const COLORS = ['#9ff3ff', '#c4f1ff'];

  const GAP = 11;            // 마우스가 이만큼 움직일 때마다 하나 나온다. 작을수록 많다
  const LIFE = [0.6, 1.2];   // 사라질 때까지의 시간 (가장 짧게, 가장 길게)
  const DRIFT = 16;          // 흩어지는 속도
  const GRAVITY = 38;        // 아래로 떨어지는 힘. 0이면 떠 있다가 사라진다
  const PLUS_CHANCE = 0.25;  // 네모 대신 십자 반짝이가 나올 확률 (0~1)
  const CLICK_COUNT = 12;    // 누를 때 터지는 개수
  const CLICK_SPEED = 110;   // 누를 때 퍼지는 속도
  const BLINK = [2.5, 6];    // 눈을 깜빡이는 간격 (가장 짧게, 가장 길게)

  //====================================================

  // 칸의 자리(col, row)와, 그림 안에서 실제로 가리키는 점(x, y)
  const SHAPES = {
    normal: { col: 0, row: 0, x: 0, y: 0 },
    blink:  { col: 1, row: 0, x: 0, y: 0 },  // 가끔 깜빡일 때, 누르고 있을 때
    happy:  { col: 2, row: 0, x: 0, y: 0 },  // 누를 수 있는 것 위에서
    text:   { col: 0, row: 1, x: 2, y: 3 },  // 글자를 적는 칸 위에서
  };
  const CELL = 16;
  const TEXT_TARGET = 'textarea, [contenteditable="true"], [data-cursor="text"], ' +
    'input:not([type=button], [type=submit], [type=reset], [type=checkbox], [type=radio], [type=range], [type=color], [type=file])';
  const CLICK_TARGET = 'a[href], button, input, select, label, summary, [role="button"], [data-cursor="happy"]';

  const root = document.documentElement;
  const canvas = document.createElement('canvas');
  canvas.className = 'cursor-layer';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');

  // 기기 설정에서 '움직임 줄이기'를 켠 사람에게는 파티클과 깜빡임을 보여 주지 않는다
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const palette = COLORS.map(hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)));

  const image = new Image();
  const mouse = { x: 0, y: 0, visible: false, down: false, shape: 'normal' };
  let dots = [];
  let moved = 0;        // 마지막 파티클이 나온 뒤로 움직인 거리
  let blinking = false;
  let ratio = 1;        // 화면 배율. 윈도우 배율 125% 같은 화면에서도 픽셀이 흐려지지 않게 쓴다
  let frame = 0;
  let lastTime = 0;

  const random = (min, max) => min + Math.random() * (max - min);

  function resize() {
    ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(root.clientWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    canvas.style.width = canvas.width / ratio + 'px';
    canvas.style.height = canvas.height / ratio + 'px';
    requestDraw();
  }

  // 그릴 것이 있을 때만 화면을 갱신한다. 가만히 있을 때는 컴퓨터가 일하지 않는다
  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function addDot(x, y, speed) {
    const angle = random(0, Math.PI * 2);
    dots.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      age: 0,
      life: random(LIFE[0], LIFE[1]),
      size: Math.random() < 0.5 ? 1 : 2,
      plus: Math.random() < PLUS_CHANCE,
    });
  }

  function burst(x, y) {
    if (reduceMotion.matches) return;
    for (let i = 0; i < CLICK_COUNT; i++) addDot(x, y, CLICK_SPEED * random(0.4, 1));
    requestDraw();
  }

  // 지난 자리와 지금 자리 사이를 일정한 간격으로 채운다. 빨리 움직여도 끊기지 않는다
  function trail(fromX, fromY, toX, toY) {
    if (reduceMotion.matches) return;
    const distance = Math.hypot(toX - fromX, toY - fromY);
    if (!distance) return;
    const before = moved;
    moved += distance;
    const count = Math.min(Math.floor(moved / GAP), 40);
    for (let i = 1; i <= count; i++) {
      const t = (i * GAP - before) / distance;
      // 화살표 끝이 아니라 얼굴 뒤에서 나오게 조금 옮긴다
      addDot(
        fromX + (toX - fromX) * t + 8 * SCALE + random(-10, 10),
        fromY + (toY - fromY) * t + 8 * SCALE + random(-10, 10),
        random(0, DRIFT));
    }
    moved %= GAP;
  }

  function drawDot(dot, pixel) {
    const t = dot.age / dot.life;
    const at = t * (palette.length - 1);
    const i = Math.min(Math.floor(at), palette.length - 2);
    const rgb = palette[i].map((v, c) => Math.round(v + (palette[i + 1][c] - v) * (at - i)));
    ctx.fillStyle = `rgb(${rgb})`;
    ctx.globalAlpha = Math.min(1, (1 - t) * 2);  // 수명의 절반이 지나면 옅어지기 시작한다

    const x = Math.round(dot.x * ratio);
    const y = Math.round(dot.y * ratio);
    if (dot.plus) {
      ctx.fillRect(x - pixel, y, pixel * 3, pixel);
      ctx.fillRect(x, y - pixel, pixel, pixel);
      ctx.fillRect(x, y + pixel, pixel, pixel);
    } else {
      const size = pixel * dot.size;
      ctx.fillRect(x, y, size, size);
    }
  }

  function draw(time) {
    frame = 0;
    // 멈춰 있다가 다시 움직일 때 파티클이 멀리 튀지 않게 한 번에 흐르는 시간을 막는다
    const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
    const pixel = Math.max(1, Math.round(SCALE * ratio));

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    dots = dots.filter(dot => (dot.age += delta) < dot.life);
    for (const dot of dots) {
      dot.vy += GRAVITY * delta;
      dot.x += dot.vx * delta;
      dot.y += dot.vy * delta;
      drawDot(dot, pixel);
    }
    ctx.globalAlpha = 1;

    if (mouse.visible) {
      const closed = mouse.shape !== 'text' && (mouse.down || (blinking && mouse.shape === 'normal'));
      const shape = SHAPES[closed ? 'blink' : mouse.shape];
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(image,
        shape.col * CELL, shape.row * CELL, CELL, CELL,
        Math.round(mouse.x * ratio) - shape.x * pixel, Math.round(mouse.y * ratio) - shape.y * pixel,
        CELL * pixel, CELL * pixel);
    }

    lastTime = dots.length ? time : 0;
    if (dots.length) requestDraw();
  }

  function updateShape(element) {
    if (!element || !element.closest) mouse.shape = 'normal';
    else if (element.closest(TEXT_TARGET)) mouse.shape = 'text';
    else if (element.closest(CLICK_TARGET)) mouse.shape = 'happy';
    else mouse.shape = 'normal';
  }

  function hide() {
    mouse.visible = false;
    mouse.down = false;
    root.classList.remove('has-cursor');
    requestDraw();
  }

  function scheduleBlink() {
    setTimeout(() => {
      blinking = !reduceMotion.matches;
      requestDraw();
      setTimeout(() => {
        blinking = false;
        requestDraw();
        scheduleBlink();
      }, 140);
    }, random(BLINK[0], BLINK[1]) * 1000);
  }

  // 상세 창(dialog)은 브라우저가 무엇보다 위에 띄운다. 창이 열려 있으면 그 안으로 옮겨야 커서가 가려지지 않는다
  function place() {
    (document.querySelector('dialog[open]') || document.body).append(canvas);
  }

  function start() {
    place();
    new MutationObserver(place).observe(document.body, { subtree: true, attributeFilter: ['open'] });
    resize();
    addEventListener('resize', resize);

    addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      if (mouse.visible) trail(mouse.x, mouse.y, event.clientX, event.clientY);
      mouse.x = event.clientX;
      mouse.y = event.clientY;
      mouse.visible = true;
      mouse.down = event.buttons > 0;
      root.classList.add('has-cursor');
      updateShape(event.target);
      requestDraw();
    }, { passive: true });

    addEventListener('pointerdown', event => {
      if (event.pointerType !== 'mouse') return hide();
      mouse.down = true;
      burst(event.clientX, event.clientY);
    }, { passive: true });

    addEventListener('pointerup', () => { mouse.down = false; requestDraw(); });

    // 손가락은 '톡 누르기'에만 터진다. pointerdown을 쓰면 화면을 넘길 때마다 터진다
    addEventListener('click', event => {
      if (event.pointerType === 'touch' || event.pointerType === 'pen') burst(event.clientX, event.clientY);
    }, true);

    // 마우스는 그대로인데 화면이 넘어가면 아래에 있는 것이 바뀐다
    addEventListener('scroll', () => {
      if (!mouse.visible) return;
      updateShape(document.elementFromPoint(mouse.x, mouse.y));
      requestDraw();
    }, { passive: true, capture: true });

    root.addEventListener('pointerleave', hide);
    addEventListener('pointercancel', hide);
    addEventListener('dragstart', hide);
    addEventListener('blur', hide);
    scheduleBlink();
  }

  image.onload = start;
  image.src = IMAGE;
})();
