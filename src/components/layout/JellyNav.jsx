import { useRef, useState } from 'react';
import JellyRim from './JellyRim';
import { PERSONAL_INFO } from '../../config/constants';

export default function JellyNav({ activeSection, textColor, onNavigate }) {
  const highlightRef = useRef(null);
  const [hasHighlight, setHasHighlight] = useState(false);
  const links = [
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    { id: 'experience', label: 'Experience' },
    { id: 'projects', label: 'Projects' },
    { id: 'credentials', label: 'Credentials' },
  ];

  function positionHighlight(event) {
    if (event.pointerType === 'touch') return;
    const link = event.target.closest('.jelly-nav-link');
    if (!link) {
      if (!event.currentTarget.querySelector('.jelly-nav-link:focus-visible')) setHasHighlight(false);
      return;
    }
    if (event.type === 'focus' && !link.matches(':focus-visible')) return;

    const nav = event.currentTarget;
    const bar = nav.getBoundingClientRect();
    const target = link.getBoundingClientRect();
    const highlight = highlightRef.current;
    highlight.style.left = `${target.left - bar.left - nav.clientLeft}px`;
    highlight.style.top = `${target.top - bar.top - nav.clientTop}px`;
    highlight.style.width = `${target.width}px`;
    highlight.style.height = `${target.height}px`;
    if (!hasHighlight) highlight.getBoundingClientRect();
    setHasHighlight(true);
  }

  return (
    <header className="fixed top-4 inset-x-0 z-40 flex justify-center px-3 sm:px-4 pointer-events-none">
      <nav
        aria-label="Primary"
        className="jelly-pill jelly-nav jelly-rimmed pointer-events-auto flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-full max-w-full"
        style={{ color: textColor }}
        data-highlight={hasHighlight}
        onPointerOver={positionHighlight}
        onPointerLeave={(event) => {
          if (!event.currentTarget.querySelector('.jelly-nav-link:focus-visible')) setHasHighlight(false);
        }}
        onFocus={positionHighlight}
        onBlur={(event) => {
          if (!event.relatedTarget?.closest('.jelly-nav-link')) setHasHighlight(false);
        }}
      >
        <JellyRim />
        <span ref={highlightRef} className="jelly-nav-highlight" aria-hidden="true" />
        <a
          href="#be"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('be');
          }}
          className="jelly-nav-link font-display text-base sm:text-lg px-3.5 py-1 rounded-full tracking-tight whitespace-nowrap"
        >
          {PERSONAL_INFO.initials}
        </a>

        <div className="hidden md:flex items-center gap-1">
          {links.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(link.id);
                }}
                className="jelly-nav-link px-3.5 py-1.5 rounded-full text-sm font-bold whitespace-nowrap"
                aria-current={isActive ? 'location' : undefined}
              >
                {link.label}
              </a>
            );
          })}
        </div>

        <a
          href="#contact"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('contact');
          }}
          className="jelly-dark jelly-rimmed ml-1 px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap"
        >
          <JellyRim tone="dark" />
          Hire Me
        </a>
      </nav>
    </header>
  );
}
