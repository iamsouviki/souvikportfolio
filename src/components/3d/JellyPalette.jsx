import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

export default function JellyPalette({ color, anchorRef }) {
  const baseRef = useRef(null);
  const washRef = useRef(null);
  const previousColor = useRef(color);

  useLayoutEffect(() => {
    const base = baseRef.current;
    const wash = washRef.current;
    const from = previousColor.current;
    previousColor.current = color;
    base.style.backgroundColor = color;
    if (from === color || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      wash.style.clipPath = 'circle(0px)';
      return;
    }

    const box = anchorRef?.current?.getBoundingClientRect();
    const x = box ? Math.max(0, Math.min(innerWidth, box.left + box.width / 2)) : innerWidth / 2;
    const y = box ? Math.max(0, Math.min(innerHeight, box.top + box.height / 2)) : innerHeight / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 1.28;
    base.style.backgroundColor = from;

    const animation = gsap.fromTo(
      wash,
      { backgroundColor: color, clipPath: `ellipse(0px 0px at ${x}px ${y}px)` },
      {
        clipPath: `ellipse(${radius}px ${radius * 0.84}px at ${x}px ${y}px)`,
        duration: 0.52,
        delay: 0.1,
        ease: 'power2.inOut',
        onComplete: () => { base.style.backgroundColor = color; },
      },
    );
    return () => animation.kill();
  }, [color, anchorRef]);

  return (
    <div aria-hidden="true" className="jelly-palette" ref={baseRef}>
      <div className="jelly-palette-wash" ref={washRef} />
    </div>
  );
}
