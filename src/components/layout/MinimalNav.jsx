import { useState, useEffect } from 'react';
import { PERSONAL_INFO } from '../../config/constants';

const NAV_ITEMS = [
  { id: 'home', label: 'HOME' },
  { id: 'about', label: 'ABOUT' },
  { id: 'skills', label: 'SKILLS' },
  { id: 'projects', label: 'PROJECTS' },
  { id: 'experience', label: 'EXPERIENCE' },
  { id: 'education', label: 'EDUCATION' },
  { id: 'contact', label: 'CONTACT' },
];

export default function MinimalNav({ activeSection }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#09090d]/85 backdrop-blur-md border-b border-white/5 py-4'
          : 'bg-transparent py-6'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
        <button
          onClick={() => scrollTo('home')}
          className="flex items-center gap-3 text-left group"
        >
          <span className="font-display font-extrabold text-sm tracking-widest text-white">
            {PERSONAL_INFO.initials}
          </span>
          <span className="w-5 h-px bg-white/30 group-hover:bg-crimson transition-colors" />
          <span className="text-[11px] tracking-[0.22em] uppercase text-white/60 group-hover:text-white transition-colors">
            {PERSONAL_INFO.name}
          </span>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                className={`text-[11px] tracking-[0.18em] uppercase transition-colors relative ${
                  isActive ? 'text-white font-semibold' : 'text-white/50 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-crimson" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="lg:hidden text-[11px] tracking-[0.2em] uppercase text-white/80 border border-white/15 px-3 py-1.5"
        >
          {menuOpen ? 'CLOSE' : 'MENU'}
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="lg:hidden bg-[#09090d]/95 backdrop-blur-xl border-b border-white/10 px-6 py-6 flex flex-col gap-4">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => scrollTo(item.id)}
              className={`text-left text-xs tracking-[0.22em] uppercase py-1 ${
                activeSection === item.id ? 'text-crimson font-semibold' : 'text-white/70'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
