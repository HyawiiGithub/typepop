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

// Keep the same mascot and its reaction when the search dialog opens.
(() => {
  const mascot = document.querySelector('.pop');
  const button = mascot.querySelector('.boop');
  const hearts = mascot.querySelector('#love');
  const face = mascot.querySelector('#face');
  const fields = [input, query];
  let boopTimer, pending, pulse, pointer;

  function followMouse() {
    if (!pointer || reduced.matches) {
      mascot.style.removeProperty('--mouse-x');
      mascot.style.removeProperty('--mouse-y');
      return;
    }
    // Measure in the tilted face's coordinates, independent of eye movement.
    const matrix = face.getScreenCTM();
    if (!matrix) return;
    const point = pointer.matrixTransform(matrix.inverse());
    const dx = point.x - 152.5, dy = point.y - 82;
    // Ease toward the center up close and limit travel near the smile.
    const distance = Math.hypot(dx,dy,85);
    mascot.style.setProperty('--mouse-x', (15*dx/distance)+'px');
    mascot.style.setProperty('--mouse-y', (9*dy/distance)+'px');
  }
  function trackPointer(event) {
    if (event.pointerType !== 'mouse' || reduced.matches) return;
    pointer = new DOMPoint(event.clientX,event.clientY);
    if (!mascot.classList.contains('smitten')) schedule();
  }
  function resetPointer() {
    pointer = null;
    followMouse();
  }
  document.addEventListener('pointermove',trackPointer,{passive:true});
  document.documentElement.addEventListener('pointerleave',resetPointer);
  window.addEventListener('blur',resetPointer);
  window.addEventListener('scroll',()=>{
    if (pointer && !mascot.classList.contains('smitten')) schedule();
  },{passive:true});
  reduced.addEventListener('change',resetPointer);

  // Let a pointer boop leave the keyboard focus and the text selection intact.
  let activeField;
  button.addEventListener('pointerdown', event => {
    const field = document.activeElement;
    activeField = null;
    if (fields.includes(field)) {
      activeField = {field, start:field.selectionStart, end:field.selectionEnd, direction:field.selectionDirection};
      event.preventDefault();
    }
  });
  button.addEventListener('mousedown',event=>{
    if (activeField) event.preventDefault();
  });
  button.addEventListener('click', event => {
    // Touch WebKit may blur the textarea even after cancelling pointerdown.
    if (activeField && event.detail) {
      const {field,start,end,direction} = activeField;
      if (field!==document.activeElement) field.focus({preventScroll:true});
      field.setSelectionRange(start,end,direction);
    }
    activeField = null;
    clearTimeout(boopTimer);
    mascot.classList.remove('booped');
    void mascot.offsetWidth;
    mascot.classList.add('booped');
    boopTimer = setTimeout(() => mascot.classList.remove('booped'), 850);
  });

  // Textareas do not expose their caret rectangle. Match their text layout in
  // a hidden mirror, keeping the rest of the line for wrapping and bidi text.
  const mirror = document.createElement('div');
  mirror.setAttribute('aria-hidden','true');
  mirror.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;overflow:hidden';
  document.body.append(mirror);
  const marker = document.createElement('span');
  const copyStyles = ['font','lineHeight','letterSpacing','wordSpacing','textAlign',
    'direction','whiteSpace','overflowWrap','wordBreak','tabSize','padding','textIndent'];
  function caret(field) {
    const format = getComputedStyle(field);
    for (const prop of copyStyles) mirror.style[prop] = format[prop];
    mirror.style.width = field.clientWidth+'px';
    mirror.style.height = field.clientHeight+'px';
    const end = field.selectionDirection === 'backward' ? field.selectionStart : field.selectionEnd;
    marker.textContent = field.value.slice(end) || '\u200b';
    mirror.replaceChildren(field.value.slice(0,end),marker);
    const rect = marker.getClientRects()[0];
    const x = (rect?.left ?? 0) - field.scrollLeft;
    const y = (rect?.top ?? 0) - field.scrollTop + parseFloat(format.lineHeight)/2;
    const bounds = field.getBoundingClientRect();
    const clamp = value => Math.min(1,Math.max(0,value));
    const fraction = clamp(x/field.clientWidth);
    return {
      x:bounds.left + bounds.width*fraction,
      y:bounds.top + bounds.height*clamp(y/field.clientHeight),
      fraction
    };
  }
  function follow() {
    pending = null;
    const field = document.activeElement;
    const editing = fields.includes(field) && field.value.length > 0;
    mascot.classList.toggle('smitten',editing);
    if (!editing) {
      if (mirror.hasChildNodes()) {
        mirror.replaceChildren();
        marker.textContent='';
      }
      followMouse();
      return;
    }
    if (reduced.matches) return;
    const target = caret(field);
    const bounds = mascot.getBoundingClientRect();
    const dx = target.x - (bounds.left + bounds.width*.48);
    const dy = target.y - (bounds.top + bounds.height*.43);
    const distance = Math.max(1,Math.hypot(dx,dy));
    // Blend the exact direction with progress along the line so even changes
    // at the far end of the editor move the eyes.
    const direction = .55*dx/distance + .45*(2*target.fraction-1);
    mascot.style.setProperty('--look-x', (10*direction)+'px');
    mascot.style.setProperty('--look-y', (2+6*dy/distance)+'px');
    mascot.style.setProperty('--lean', (5*direction)+'px');
    mascot.style.setProperty('--tilt', (-6+7*direction)+'deg');
  }
  function schedule() {
    if (reduced.matches) {
      if (pending) cancelAnimationFrame(pending);
      follow();
      return;
    }
    if (!pending) pending = requestAnimationFrame(follow);
  }
  for (const field of fields) {
    for (const type of ['focus','blur','scroll','selectionchange','click','keyup']) {
      field.addEventListener(type,schedule);
    }
    field.addEventListener('input',()=>{
      schedule();
      if (reduced.matches || !field.value || !mascot.classList.contains('smitten')) return;
      if (pulse?.playState==='running') return;
      pulse = hearts.animate([{scale:'1'},{scale:'1.12'},{scale:'1'}],{duration:225,easing:'ease-out'});
    });
  }
  document.addEventListener('selectionchange',schedule);
  window.addEventListener('resize',schedule);
  searchBox.addEventListener('close',schedule);
  searchBox.addEventListener('animationend',e=>{ if (e.target===searchBox) schedule(); });
  reduced.addEventListener('change',schedule);
  document.fonts.ready.then(schedule);
})();
