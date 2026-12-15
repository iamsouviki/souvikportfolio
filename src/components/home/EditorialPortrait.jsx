import { useState, useEffect, useRef } from 'react';
import { PERSONAL_INFO } from '../../config/constants';

const isAppleWebKit = () => {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua);
  const isDesktopSafari = /safari/i.test(ua) && !/chrome|android|edg|opr/i.test(ua);
  return isIOS || isDesktopSafari;
};

/**
 * Cross-browser transparent HD <video>:
 * - Safari / iOS WebKit: HEVC with Alpha (.mov, hvc1)
 * - Chrome / Firefox / Edge / Android: VP9 with Alpha (.webm)
 * Replays once from 0 when scrolled into view, with PNG fallback.
 */
export default function EditorialPortrait({
  videoSrc = PERSONAL_INFO.portraitVideoPath,
  movSrc = PERSONAL_INFO.portraitMovPath,
  imageSrc = PERSONAL_INFO.portraitPath,
  className = '',
  desktopOnly = false,
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [videoFailed, setVideoFailed] = useState(false);
  const [inView, setInView] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  const activeVideoSrc = isAppleWebKit() && movSrc ? movSrc : videoSrc;
  const activeMime = isAppleWebKit() && movSrc ? 'video/mp4; codecs="hvc1"' : 'video/webm';

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    if (mq.addEventListener) {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  useEffect(() => {
    setVideoFailed(false);
  }, [activeVideoSrc]);

  useEffect(() => {
    if (desktopOnly && !isDesktop) return;
    const el = containerRef.current;
    if (!el || videoFailed) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          const vid = videoRef.current;
          if (vid) {
            vid.currentTime = 0;
            vid.play().catch(() => {});
          }
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [videoFailed, activeVideoSrc, desktopOnly, isDesktop]);

  useEffect(() => {
    if (!isDesktop) return;
    const handleMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setTilt({ x: -ny * 3, y: nx * 4 });
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, [isDesktop]);

  if (desktopOnly && !isDesktop) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className={`relative flex items-end justify-center pointer-events-none ${className}`}
      style={isDesktop ? { perspective: '1200px' } : undefined}
    >
      <div
        className="relative w-full h-full flex items-end justify-center transition-transform duration-200 ease-out"
        style={
          isDesktop
            ? {
                transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                transformStyle: 'preserve-3d',
              }
            : undefined
        }
      >
        {/* Subtle crimson studio rim backlight (zero-blur gradient for smooth Safari scrolling) */}
        <div
          className="absolute inset-x-4 bottom-6 top-16 opacity-35"
          style={{
            background:
              'radial-gradient(ellipse at 55% 42%, rgba(225,29,72,0.4) 0%, rgba(159,18,57,0.12) 45%, transparent 72%)',
          }}
        />

        {!videoFailed && activeVideoSrc && inView ? (
          <video
            key={activeVideoSrc}
            ref={videoRef}
            autoPlay
            muted
            playsInline
            preload="metadata"
            poster={imageSrc}
            onError={() => setVideoFailed(true)}
            className="relative z-10 h-full w-auto max-w-full object-contain object-bottom select-none"
          >
            <source src={activeVideoSrc} type={activeMime} />
          </video>
        ) : (
          <img
            src={imageSrc}
            alt={PERSONAL_INFO.name}
            loading="lazy"
            decoding="async"
            className="relative z-10 h-full w-auto max-w-full object-contain object-bottom select-none"
          />
        )}
      </div>
    </div>
  );
}
