import { useState, useEffect, useRef } from 'react';
import { PERSONAL_INFO } from '../../config/constants';

/**
 * Reusable transparent HD <video> that replays once from 0 whenever its section
 * scrolls into view (no infinite loop, rests cleanly on open-eyed final frame),
 * with graceful fallback to transparent PNG + subtle 3D mouse tilt.
 */
export default function EditorialPortrait({
  videoSrc = PERSONAL_INFO.portraitVideoPath,
  imageSrc = PERSONAL_INFO.portraitPath,
  className = '',
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    setVideoFailed(false);
  }, [videoSrc]);

  // Replay once whenever section scrolls into view
  useEffect(() => {
    const el = containerRef.current;
    if (!el || videoFailed) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        const vid = videoRef.current;
        if (!vid) return;
        if (entry.isIntersecting) {
          vid.currentTime = 0;
          vid.play().catch(() => {});
        }
      },
      { threshold: 0.35 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [videoFailed, videoSrc]);

  useEffect(() => {
    const handleMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setTilt({ x: -ny * 3, y: nx * 4 });
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative flex items-end justify-center pointer-events-none ${className}`}
      style={{ perspective: '1200px' }}
    >
      <div
        className="relative w-full h-full flex items-end justify-center transition-transform duration-200 ease-out"
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Subtle crimson studio rim backlight */}
        <div
          className="absolute inset-x-10 bottom-12 top-24 rounded-full blur-[100px] opacity-30"
          style={{
            background:
              'radial-gradient(circle at 55% 40%, rgba(225,29,72,0.45), rgba(159,18,57,0.12) 55%, transparent 75%)',
          }}
        />

        {!videoFailed && videoSrc ? (
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            poster={imageSrc}
            onError={() => setVideoFailed(true)}
            className="relative z-10 h-full w-auto max-w-full object-contain object-bottom select-none"
          >
            <source src={videoSrc} type="video/webm" />
          </video>
        ) : (
          <img
            src={imageSrc}
            alt={PERSONAL_INFO.name}
            className="relative z-10 h-full w-auto max-w-full object-contain object-bottom select-none"
          />
        )}
      </div>
    </div>
  );
}
