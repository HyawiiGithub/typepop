// A small moving canvas keeps the paint area independent of screen size.
(() => {
  const canvas = document.querySelector('#dots');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const radius = 240, dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = canvas.height = radius * 2 * dpr;
  canvas.style.width = canvas.style.height = radius * 2 + 'px';
  ctx.scale(dpr,dpr);
  const glow = ctx.createRadialGradient(radius,radius,0,radius,radius,radius);
  glow.addColorStop(0,'rgba(255,132,57,.22)');
  glow.addColorStop(1,'rgba(255,142,68,0)');
  let x = 0, y = 0, targetX = 0, targetY = 0, frame, last, strength = 0, inside = false;
  function paint(time) {
    const dt = Math.min(50,time - last || 16);
    last = time;
    const ease = 1 - Math.exp(-dt / 65);
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    strength += ((inside ? 1 : 0) - strength) * ease;
    canvas.style.transform = 'translate3d(' + (x-radius) + 'px,' + (y-radius) + 'px,0)';
    ctx.clearRect(0,0,radius*2,radius*2);
    ctx.globalAlpha = strength;
    ctx.fillStyle = glow;
    ctx.fillRect(0,0,radius*2,radius*2);
    ctx.fillStyle = '#ff602e';
    const spacing = 23;
    for (let dx = -radius - (x-radius)%spacing; dx < radius; dx += spacing) {
      for (let dy = -radius - (y-radius)%spacing; dy < radius; dy += spacing) {
        const d = Math.hypot(dx,dy);
        if (d >= radius) continue;
        const t = 1-d/radius;
        const push = 1 + .6*t*t;
        ctx.globalAlpha = strength*t*t*.72;
        ctx.beginPath();
        ctx.arc(radius+dx*push,radius+dy*push,.8+t*1.7,0,Math.PI*2);
        ctx.fill();
      }
    }
    const distance = Math.abs(x-targetX) + Math.abs(y-targetY);
    frame = distance > .15 || Math.abs(strength - Number(inside)) > .01 ? requestAnimationFrame(paint) : null;
  }
  function wake() {
    if (!frame) {
      last = 0;
      frame = requestAnimationFrame(paint);
    }
  }
  function fadeOut() { inside = false; wake(); }
  document.addEventListener('pointermove', e => {
    if (reduced.matches || e.pointerType === 'touch') return;
    targetX = e.clientX;
    targetY = e.clientY;
    if (!inside) { x = targetX; y = targetY; }
    inside = true;
    wake();
    const card = e.target.closest('article,.editor');
    if (card) {
      const bounds = card.getBoundingClientRect();
      card.style.setProperty('--x', (e.clientX - bounds.left) + 'px');
      card.style.setProperty('--y', (e.clientY - bounds.top) + 'px');
    }
  }, {passive:true});
  document.documentElement.addEventListener('pointerleave',fadeOut);
  window.addEventListener('blur',fadeOut);
  reduced.addEventListener('change',fadeOut);
})();

function celebrate(button) {
  if (reduced.matches) return;
  for (let i=0; i<10; i++) {
    const bit = document.createElement('i');
    bit.className = 'confetti';
    bit.style.background = ['#ff602e','#ffad31','#ff895d'][i%3];
    button.append(bit);
    const angle = i * Math.PI / 5;
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const burst = bit.animate([
      {transform:'translate(' + 16*dx + 'px,' + 12*dy + 'px) rotate(0)',opacity:1},
      {transform:'translate(' + 70*dx + 'px,' + (54*dy+8) + 'px) rotate(240deg)',opacity:0}
    ],{duration:500+i*12,easing:'cubic-bezier(.15,.55,.3,1)'});
    burst.onfinish = () => bit.remove();
  }
}
