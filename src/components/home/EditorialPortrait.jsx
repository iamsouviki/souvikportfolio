import { useEffect, useRef, useState } from 'react';
import { FiPlay } from 'react-icons/fi';
import { PERSONAL_INFO } from '../../config/constants';
import JellyRim from '../layout/JellyRim';

function preferAppleVideo() {
  const { userAgent, maxTouchPoints } = navigator;
  const mobileApple = /iPhone|iPad|iPod/i.test(userAgent) ||
    (/Macintosh/i.test(userAgent) && maxTouchPoints > 1);
  const safari = /Safari/i.test(userAgent) && !/Chrome|Chromium|CriOS|Android|Edg|OPR/i.test(userAgent);
  return mobileApple || safari;
}

function PortraitStill({ src, hidden = false }) {
  return (
    <img
      src={src}
      alt={PERSONAL_INFO.name}
      decoding="async"
      className="portrait-media"
      data-playing={hidden}
    />
  );
}

function PortraitVideo({ src, onReady, onFailure }) {
  const videoRef = useRef(null);
  const [needsPlay, setNeedsPlay] = useState(false);
  const [playing, setPlaying] = useState(false);

  function tryPlaying() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.play().catch((error) => {
      if (error.name === 'NotAllowedError') setNeedsPlay(true);
    });
  }

  useEffect(() => {
    tryPlaying();
  }, []);

  return (
    <>
      <video
        ref={videoRef}
        src={src}
        autoPlay
        muted
        playsInline
        preload="metadata"
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden="true"
        className="portrait-media portrait-video"
        data-playing={playing}
        onPlaying={() => {
          setPlaying(true);
          setNeedsPlay(false);
          onReady();
        }}
        onError={onFailure}
      />
      {needsPlay && (
        <button
          type="button"
          aria-label="Play portrait video"
          className="jelly-dark jelly-rimmed portrait-play rounded-full p-2.5"
          onClick={tryPlaying}
        >
          <JellyRim tone="dark" />
          <FiPlay aria-hidden="true" />
        </button>
      )}
    </>
  );
}

function PortraitPlayback({ sources, imageSrc }) {
  const [attempt, setAttempt] = useState(0);
  const [videoReady, setVideoReady] = useState(false);
  const source = sources[attempt];

  return (
    <>
      <PortraitStill src={imageSrc} hidden={videoReady} />
      {source && (
        <PortraitVideo
          key={source}
          src={source}
          onReady={() => setVideoReady(true)}
          onFailure={() => {
            setVideoReady(false);
            setAttempt(attempt + 1);
          }}
        />
      )}
    </>
  );
}

export default function EditorialPortrait({
  videoSrc = PERSONAL_INFO.portraitVideoPath,
  movSrc = PERSONAL_INFO.portraitMovPath,
  imageSrc = PERSONAL_INFO.portraitPath,
  className = '',
}) {
  const containerRef = useRef(null);
  const effectRef = useRef(null);
  const [shouldPlay, setShouldPlay] = useState(false);
  const urls = preferAppleVideo() ? [movSrc, videoSrc] : [videoSrc, movSrc];
  const sources = [...new Set(urls.filter(Boolean))];

  useEffect(() => {
    const container = containerRef.current;
    const effect = effectRef.current;
    const preferences = window.matchMedia('(prefers-reduced-motion: reduce)');
    const canTilt = window.matchMedia('(hover: hover) and (pointer: fine)');
    let inView = false;

    function updatePlayback() {
      setShouldPlay(inView && !preferences.matches);
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updatePlayback();
    }, { threshold: 0.2 });
    observer.observe(container);
    preferences.addEventListener('change', updatePlayback);

    function tilt(event) {
      if (!canTilt.matches || preferences.matches || event.pointerType === 'touch') return;
      const bounds = container.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      effect.style.setProperty('--portrait-rotate-x', `${-y * 7}deg`);
      effect.style.setProperty('--portrait-rotate-y', `${x * 9}deg`);
    }

    function resetTilt() {
      effect.style.removeProperty('--portrait-rotate-x');
      effect.style.removeProperty('--portrait-rotate-y');
    }

    container.addEventListener('pointermove', tilt, { passive: true });
    container.addEventListener('pointerleave', resetTilt);
    preferences.addEventListener('change', resetTilt);
    return () => {
      observer.disconnect();
      preferences.removeEventListener('change', updatePlayback);
      preferences.removeEventListener('change', resetTilt);
      container.removeEventListener('pointermove', tilt);
      container.removeEventListener('pointerleave', resetTilt);
    };
  }, []);

  return (
    <div ref={containerRef} className={`portrait-frame ${className}`}>
      <div ref={effectRef} className="portrait-effect">
        <div className="portrait-crop">
          {shouldPlay ? <PortraitPlayback key={sources.join('|')} sources={sources} imageSrc={imageSrc} /> : <PortraitStill src={imageSrc} />}
        </div>
      </div>
    </div>
  );
}
