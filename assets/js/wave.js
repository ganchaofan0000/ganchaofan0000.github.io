// A folded mesh of samples. Draw only while it is settling or responding to the pointer.
(() => {
  const canvas = document.getElementById('wave');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const intro = canvas.parentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 700px)');
  const tau = Math.PI * 2;
  let width, height, left, ratio, frame, paint;
  let x = 0, y = 0, targetX = 0, targetY = 0;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    left = Math.max(0, width / 2 - 175);
    paint = ctx.createLinearGradient(left, 0, width, 0);
    paint.addColorStop(0, 'rgba(85, 129, 251, 0)');
    paint.addColorStop(.24, 'rgba(88, 146, 254, .09)');
    paint.addColorStop(.53, 'rgba(46, 104, 241, .8)');
    paint.addColorStop(.8, 'rgba(64, 93, 231, .85)');
    paint.addColorStop(1, 'rgba(75, 154, 253, .65)');
    render();
  }

  function render() {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = paint;
    const mobile = compact.matches;
    const rows = mobile ? 24 : 53;
    const columns = Math.min(250, Math.ceil((width - left) / (mobile ? 4.5 : 5.5)));
    const depth = mobile ? .65 : 1;
    for (let row = 0; row <= rows; row++) {
      const v = row / rows;
      const k = v - .5;
      const size = (mobile ? 1.28 : 1.65) * (.82 + v * .38);
      ctx.globalAlpha = (.38 + .62 * Math.sin(v * Math.PI)) * (mobile ? .75 : 1);
      ctx.beginPath();
      for (let col = -3; col <= columns + 3; col++) {
        const u = col / columns;
        const phase = tau * (1.12 * u + .12 * k + .036 * x);
        const rise = .54 + .21 * Math.sin(phase - .22) + .07 * Math.cos(phase * 1.65 + 2 * k + y * .35);
        const twist = k * (.3 + .32 * Math.cos(phase + 1.55)) + .08 * Math.sin(k * 4 + phase);
        const px = left + u * (width - left) + 28 * k * Math.sin(phase) + k * x * 16;
        const py = height * (.5 + depth * (rise - .5 + twist + y * .055 + .1 * Math.max(0, 1 - u * 2)));
        ctx.moveTo(px + size / 2, py);
        ctx.arc(px, py, size / 2, 0, tau);
      }
      ctx.fill();
    }
  }

  function step() {
    x += (targetX - x) * .095;
    y += (targetY - y) * .095;
    render();
    frame = Math.abs(targetX - x) + Math.abs(targetY - y) > .008 ? requestAnimationFrame(step) : 0;
  }
  function move(horizontal, vertical) {
    if (reduced.matches || compact.matches) return;
    targetX = horizontal;
    targetY = vertical;
    if (!frame) frame = requestAnimationFrame(step);
  }
  intro.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    const bounds = intro.getBoundingClientRect();
    move(event.clientX / width * 2 - 1, (event.clientY - bounds.top) / bounds.height * 2 - 1);
  });
  intro.addEventListener('pointerleave', () => move(0, 0));
  new ResizeObserver(resize).observe(canvas);
  if (!compact.matches && !reduced.matches) {
    x = -.85;
    y = 1;
    move(0, 0);
  }
})();
