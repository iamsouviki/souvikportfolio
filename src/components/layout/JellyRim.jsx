import { useId, useLayoutEffect, useRef } from 'react';

const PAD = 9;

function roundedOutline(width, height, radius) {
  const points = [];
  const corners = [
    [radius, radius, Math.PI],
    [width - radius, radius, Math.PI * 1.5],
    [width - radius, height - radius, 0],
    [radius, height - radius, Math.PI * 0.5],
  ];

  corners.forEach(([x, y, start], index) => {
    for (let step = 0; step <= 10; step++) {
      const angle = start + step * Math.PI / 20;
      const nx = Math.cos(angle);
      const ny = Math.sin(angle);
      points.push({ x: x + radius * nx, y: y + radius * ny, nx, ny });
    }

    const from = points.at(-1);
    const [nextX, nextY, nextAngle] = corners[(index + 1) % corners.length];
    const endX = nextX + radius * Math.cos(nextAngle);
    const endY = nextY + radius * Math.sin(nextAngle);
    const segments = Math.max(1, Math.ceil(Math.hypot(endX - from.x, endY - from.y) / 6));
    for (let step = 1; step < segments; step++) {
      const progress = step / segments;
      points.push({
        x: from.x + (endX - from.x) * progress,
        y: from.y + (endY - from.y) * progress,
        nx: from.nx,
        ny: from.ny,
      });
    }
  });
  return points;
}

function drawLine(points, closed = false) {
  if (!points.length) return '';
  return `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}${closed ? 'Z' : ''}`;
}

export default function JellyRim({ tone = 'clear', deform = true }) {
  const gradientId = useId();
  const svgRef = useRef(null);
  const outlineRef = useRef(null);
  const innerRef = useRef(null);
  const gleamRef = useRef(null);
  const reflectionRef = useRef(null);

  useLayoutEffect(() => {
    const svg = svgRef.current;
    const surface = svg.parentElement;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let outline = [];
    let x = 0;
    let y = 0;
    let pointerX = 0;
    let pointerY = 0;
    let intensity = 0;
    let targetIntensity = 0;
    let frame = 0;
    let previousTime = 0;

    function paint() {
      function position(point, inset = 0) {
        const distance = Math.hypot((point.x - x) * 0.77, point.y - y);
        const radius = Math.min(108, Math.max(32, height * 0.9));
        const bulge = intensity * 6.5 * Math.exp(-((distance / radius) ** 2));
        const amount = bulge - inset;
        return [point.x + PAD + point.nx * amount, point.y + PAD + point.ny * amount];
      }

      outlineRef.current.setAttribute('d', drawLine(outline.map((point) => position(point)), true));
      innerRef.current.setAttribute('d', drawLine(outline.map((point) => position(point, 3.5)), true));
      const glare = [];
      for (const point of outline) {
        if (point.x > width * 0.32 || point.nx > 0.05) break;
        glare.push(point);
      }
      gleamRef.current.setAttribute('d', drawLine(glare.map((point) => position(point, 6.3))));
      const reflection = outline.filter((point) => point.ny < -0.9 && point.x > width * 0.38 && point.x < width * 0.65);
      reflectionRef.current.setAttribute('d', drawLine(reflection.map((point) => {
        const [px, py] = position({ ...point, y: height - point.y, ny: -point.ny }, 6.3);
        return [px, py];
      })));
    }

    function resize() {
      const shape = surface.getBoundingClientRect();
      width = shape.width;
      height = shape.height;
      if (!width || !height) return;
      const corner = parseFloat(getComputedStyle(surface).borderTopLeftRadius) || 12;
      outline = roundedOutline(width, height, Math.min(corner, width / 2, height / 2));
      svg.setAttribute('viewBox', `0 0 ${width + PAD * 2} ${height + PAD * 2}`);
      paint();
    }

    function animate(now) {
      const elapsed = previousTime ? Math.min(now - previousTime, 40) : 16;
      previousTime = now;
      const follow = 1 - Math.exp(-elapsed / 68);
      if (motion.matches) targetIntensity = 0;
      x += (pointerX - x) * follow;
      y += (pointerY - y) * follow;
      intensity += (targetIntensity - intensity) * follow;
      paint();

      const moving = Math.abs(targetIntensity - intensity) > 0.006 ||
        (targetIntensity !== 0 && Math.hypot(pointerX - x, pointerY - y) > 0.3);
      frame = moving ? requestAnimationFrame(animate) : 0;
      if (!frame) previousTime = 0;
    }

    function onMove(event) {
      if (!deform || motion.matches || event.pointerType === 'touch' || !outline.length) return;
      const bounds = surface.getBoundingClientRect();
      pointerX = (event.clientX - bounds.left) * width / bounds.width;
      pointerY = (event.clientY - bounds.top) * height / bounds.height;
      if (intensity < 0.006) {
        x = pointerX;
        y = pointerY;
      }
      targetIntensity = 1;
      if (!frame) frame = requestAnimationFrame(animate);
    }

    function onLeave() {
      targetIntensity = 0;
      if (!frame && intensity > 0.006) frame = requestAnimationFrame(animate);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(surface);
    resize();
    surface.addEventListener('pointerenter', onMove);
    surface.addEventListener('pointermove', onMove);
    surface.addEventListener('pointerleave', onLeave);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      surface.removeEventListener('pointerenter', onMove);
      surface.removeEventListener('pointermove', onMove);
      surface.removeEventListener('pointerleave', onLeave);
    };
  }, [deform]);

  return (
    <svg ref={svgRef} className={`jelly-rim jelly-rim-${tone}`} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gradientId} x2="0%" y2="100%">
          <stop className="jelly-rim-top" offset="0%" />
          <stop className="jelly-rim-middle" offset="55%" />
          <stop className="jelly-rim-bottom" offset="100%" />
        </linearGradient>
      </defs>
      <path ref={outlineRef} className="jelly-rim-outline" fill={`url(#${gradientId})`} />
      <path ref={innerRef} className="jelly-rim-inner" />
      <path ref={gleamRef} className="jelly-rim-gleam" />
      <path ref={reflectionRef} className="jelly-rim-reflection" />
    </svg>
  );
}
