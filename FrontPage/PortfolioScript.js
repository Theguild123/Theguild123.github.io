const scene = document.querySelector('.scene');
const box = document.querySelector('.box');

let rotX = -20;
let rotY = 30;
let lastX = 0;
let lastY = 0;
let startX = 0;
let startY = 0;
let startFace = null;
let dragging = false;
let moved = false;
let navigating = false;

const SENSITIVITY = .5;
const TAP_DISTANCE = 10;
const EASE = 'transform 1s cubic-bezier(0.4, 0, 0.2, 1)';
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const away = {
  left:   'translate3d(-2080px,0,0)   rotateY(-90deg) ',
  right:  'translate3d(2080px,0,0)   rotateY(90deg) ',
  top:    'translate3d(0,-2080px,0)   rotateX(90deg) ',
  bottom: 'translate3d(0,2080px,0)   rotateX(-90deg)',
  front:  'translate3d(0,0,2080px)',
  back:   'translate3d(0,0,-2080px)'
};

const turns = {
  front:  { rx: 0,   ry: 0,   away: ['left', 'right', 'top', 'bottom'] },
  back:   { rx: 0,   ry: 180, away: ['left', 'right', 'top', 'bottom'] },
  right:  { rx: 0,   ry: -90, away: ['top', 'bottom', 'front', 'back'] },
  left:   { rx: 0,   ry: 90,  away: ['top', 'bottom', 'front', 'back'] },
  top:    { rx: -90, ry: 0,   away: [] },
  bottom: { rx: 90,  ry: 0,   away: [] }
};

function render() {
  box.style.setProperty('--rx', rotX + 'deg');
  box.style.setProperty('--ry', rotY + 'deg');
}

function activate(face) {
  if (navigating) return;
  const name = Object.keys(turns).find((n) => face.classList.contains(n));
  if (!name) return;
  const turn = turns[name];

  rotX = turn.rx;
  rotY = turn.ry;
  render();

  if (!reduceMotion) {
    turn.away.forEach((side) => {
      const el = document.querySelector('.face.' + side);
      el.style.transition = EASE;
      el.style.transform = away[side];
    });
  }

  const href = face.dataset.href;
  if (href) {
    navigating = true;
    setTimeout(() => {
      window.location.href = href;
    }, reduceMotion ? 150 : 1000);
  }
}

function resetFaces() {
  navigating = false;
  document.querySelectorAll('.face').forEach((el) => {
    el.style.removeProperty('transition');
    el.style.removeProperty('transform');
  });
}

scene.addEventListener('pointerdown', (e) => {
  if (navigating) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  dragging = true;
  moved = false;
  startX = lastX = e.clientX;
  startY = lastY = e.clientY;
  startFace = e.target.closest('.face');
  scene.setPointerCapture(e.pointerId);
  scene.classList.add('dragging');
});

scene.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  if (!moved && Math.hypot(e.clientX - startX, e.clientY - startY) > TAP_DISTANCE) {
    moved = true;
  }
  rotY += (e.clientX - lastX) * SENSITIVITY;
  rotX -= (e.clientY - lastY) * SENSITIVITY;
  lastX = e.clientX;
  lastY = e.clientY;
  render();
});

function stopDrag(e) {
  dragging = false;
  scene.classList.remove('dragging');
  if (scene.hasPointerCapture(e.pointerId)) {
    scene.releasePointerCapture(e.pointerId);
  }
}

scene.addEventListener('pointerup', (e) => {
  const isTap = dragging && !moved && e.pointerType !== 'mouse';
  const face = startFace;
  stopDrag(e);
  if (isTap && face) activate(face);
});

scene.addEventListener('pointercancel', stopDrag);

scene.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  const face = e.target.closest('.face');
  if (face) activate(face);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    document.querySelector('.paperspleaselink').style.display = 'block';
  }
});

window.addEventListener('pageshow', (event) => {
  if (event.persisted) resetFaces();
});

render();
