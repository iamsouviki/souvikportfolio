import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import {
  FiChevronLeft,
  FiChevronRight,
  FiPause,
  FiPlay,
  FiVolume2,
  FiVolumeX,
  FiCopy,
  FiCheck,
  FiArrowUpRight,
  FiArrowRight,
  FiPlus,
  FiMinus,
  FiFileText,
  FiMapPin,
  FiCpu,
  FiServer,
  FiLayout,
  FiLayers,
  FiDatabase,
  FiCloud,
  FiShield,
  FiBriefcase,
  FiAward,
  FiMail,
  FiRefreshCw,
} from 'react-icons/fi';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa';
const JellyCanvas = lazy(() => import('../components/3d/JellyCanvas'));
import JellyPalette from '../components/3d/JellyPalette';
import JellyPreview from '../components/3d/JellyPreview';
import JellyFragments from '../components/home/JellyFragments';
import JellyStage from '../components/home/JellyStage';
import { jellyDragProps } from '../components/3d/jellyDrag';
import JellyNav from '../components/layout/JellyNav';
import JellyRim from '../components/layout/JellyRim';
import EditorialPortrait from '../components/home/EditorialPortrait';
import { PERSONAL_INFO, SOCIAL_LINKS } from '../config/constants';
import {
  SECTION_THEMES,
  JELLY_ROLE_SEQUENCE,
  resolveJellyRole,
  WHO_ROLES,
  TIMELINE_BEATS,
  SPLIT_STEPS,
  FAQ_ITEMS,
  ABOUT_SECTION,
  PROJECTS,
  CERTIFICATIONS,
  EDUCATION,
} from '../config/jellicoData';
import { playJellyPop } from '../utils/sound';

const SECTION_IDS = [
  'be',
  'about',
  'skills',
  'experience',
  'projects',
  'credentials',
  'contact',
];

const SKILL_ICONS = [FiCpu, FiServer, FiLayout, FiDatabase, FiCloud, FiShield];
const SHAPE_ICONS = {
  1: FiCpu,
  2: FiDatabase,
  3: FiLayout,
  6: FiLayout,
  7: FiCloud,
  8: FiLayers,
  9: FiServer,
  10: FiShield,
};

function maskEmail(email) {
  const [local, domain] = email.split('@');
  if (!domain) return '****';
  return `${local.slice(0, 3)}****@${domain}`;
}

export default function Home() {
  const [activeSection, setActiveSection] = useState('be');
  const [paused, setPaused] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [squishPulse, setSquishPulse] = useState(0);
  const sceneRootRef = useRef(null);
  const jellyStageRef = useRef(null);
  const skillsStageRef = useRef(null);
  const aboutStageRef = useRef(null);
  const projectsStageRef = useRef(null);
  const credentialsStageRef = useRef(null);
  const contactStageRef = useRef(null);
  const swipeStart = useRef(null);
  const nextFragmentId = useRef(0);
  const [fragments, setFragments] = useState([]);
  const [careerIndex, setCareerIndex] = useState(0);
  const careerStageRef = useRef(null);

  // Hero role morph state
  const [heroRoleIndex, setHeroRoleIndex] = useState(0);


  // Skills carousel state
  const [whoIndex, setWhoIndex] = useState(0);
  const [selectedSkill, setSelectedSkill] = useState(null);

  // Projects split step state
  const [splitStepIdx, setSplitStepIdx] = useState(1);

  // FAQ accordion state
  const [openFaq, setOpenFaq] = useState(0);

  // Contact state
  const [copied, setCopied] = useState(false);
  const [projectGoal, setProjectGoal] = useState('GenAI copilot');

  useEffect(() => {
    const observers = SECTION_IDS.map((id) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(id);
        },
        { rootMargin: '-35% 0px -45% 0px' }
      );
      obs.observe(el);
      return obs;
    });
    const careerObserver = new IntersectionObserver((entries) => {
      const active = entries.find((entry) => entry.isIntersecting);
      if (active) setCareerIndex(Number(active.target.dataset.careerBeat));
    }, { rootMargin: '-48% 0px -48% 0px' });
    document.querySelectorAll('[data-career-beat]').forEach((beat) => careerObserver.observe(beat));
    return () => {
      observers.forEach((observer) => observer?.disconnect());
      careerObserver.disconnect();
    };
  }, []);

  const triggerSquish = (pitch = 1.15) => {
    setSquishPulse((c) => c + 1);
    playJellyPop(soundOn, pitch);
  };

  const baseTheme = SECTION_THEMES[activeSection] || SECTION_THEMES.be;
  const heroTheme = JELLY_ROLE_SEQUENCE[heroRoleIndex];
  const heroDisplay = heroTheme.display;
  const skillGroup = WHO_ROLES[whoIndex];
  const skillLabel = selectedSkill || skillGroup.title;
  const skillTheme = selectedSkill ? resolveJellyRole(selectedSkill) : skillGroup;
  const projectTheme = { ...SECTION_THEMES.projects, split: SPLIT_STEPS[splitStepIdx].split };
  const careerTheme = TIMELINE_BEATS[careerIndex];
  const activeTheme = {
    ...baseTheme,
    ...(activeSection === 'be' ? heroTheme : {}),
    ...(activeSection === 'skills' ? skillTheme : {}),
    ...(activeSection === 'experience' ? careerTheme : {}),
  };
  const activeBg = activeTheme.bg;
  const activeText = activeTheme.text;
  const activeJellyColor = activeTheme.jellyColor;
  const activeRimColor = activeTheme.rimColor;
  const activeShape = activeTheme.shape;
  const activeSplit = activeSection === 'projects' ? projectTheme.split : baseTheme.split;
  const anchorRef = {
    be: jellyStageRef,
    about: aboutStageRef,
    skills: skillsStageRef,
    experience: careerStageRef,
    projects: projectsStageRef,
    credentials: credentialsStageRef,
    contact: contactStageRef,
  }[activeSection];

  const scrollTo = (id) => {
    triggerSquish(1.1);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const detachFragment = (label, theme, x, y, origin) => {
    const id = nextFragmentId.current++;
    setFragments((pieces) => [...pieces, {
      id, label, theme, origin,
      x: Math.max(0.10, Math.min(0.90, x)),
      y: Math.max(0.15, Math.min(0.84, y)),
    }]);
    playJellyPop(soundOn, 1.28);
    return id;
  };

  const moveFragment = (id, x, y) => {
    setFragments((pieces) => pieces.map((piece) => piece.id === id ? {
      ...piece, x: Math.max(0.09, Math.min(0.91, x)), y: Math.max(0.14, Math.min(0.86, y)), settling: false,
    } : piece));
  };

  const mergeFragment = (id) => {
    setFragments((pieces) => pieces.flatMap((piece) => {
      if (piece.id !== id) return [piece];
      if (!piece.origin) return [];
      return [{ ...piece, x: 0.5, y: 0.5, merging: true }];
    }));
    triggerSquish(0.9);
  };

  const dockFragment = (id, x, y) => {
    setFragments((pieces) => {
      const current = pieces.find((piece) => piece.id === id);
      if (!current?.origin) return pieces;
      const inCarousel = current.origin === 'skills';
      const columns = inCarousel ? [0.29, 0.71] : [0.16, 0.84];
      const rows = inCarousel ? [0.17, 0.82, 0.52] : [0.31, 0.58, 0.80];
      const slots = columns.flatMap((left) => rows.map((top, index) => ({
        x: left, y: top, distance: Math.hypot(left - x, top - y) + (inCarousel && index === 2 ? 0.35 : 0),
      })));
      const available = slots
        .filter((slot) => !pieces.some((piece) => (
          piece.id !== id && piece.origin === current.origin && !piece.merging &&
          Math.hypot(piece.x - slot.x, piece.y - slot.y) < 0.20
        )))
        .sort((first, second) => first.distance - second.distance);
      const nearest = available[0];
      const target = nearest
        ? { x: nearest.x, y: nearest.y }
        : { x: columns[x < 0.5 ? 0 : 1], y: Math.max(0.18, Math.min(0.82, y)) };

      return pieces.map((piece) => piece.id === id ? { ...piece, ...target, settling: true } : piece);
    });
  };

  const renderJellyCopies = (origin) => (
    <JellyFragments
      fragments={fragments.filter((piece) => piece.origin === origin)}
      onMove={moveFragment}
      onMerge={mergeFragment}
      onSplit={(piece, x, y) => {
        const id = detachFragment(piece.label, piece.theme, x, y, origin);
        dockFragment(id, x, y);
      }}
      onMerged={(id) => setFragments((pieces) => pieces.filter((piece) => piece.id !== id))}
    />
  );

  const handleSwapRole = () => {
    setHeroRoleIndex((index) => (index + 1) % JELLY_ROLE_SEQUENCE.length);
    playJellyPop(soundOn, 1.25);
  };

  const cycleWho = (direction) => {
    triggerSquish(direction > 0 ? 1.15 : 0.9);
    setSelectedSkill(null);
    setWhoIndex((previous) => (previous + direction + WHO_ROLES.length) % WHO_ROLES.length);
  };

  const copyEmail = async () => {
    triggerSquish(1.3);
    try {
      await navigator.clipboard.writeText(SOCIAL_LINKS.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${SOCIAL_LINKS.email}`;
    }
  };

  const buildMailto = () => {
    const subject = encodeURIComponent(`Let's build: ${projectGoal || 'Software / GenAI Project'}`);
    const body = encodeURIComponent(
      `Hi Souvik,\n\nI'd love to discuss working together on a ${projectGoal || 'new project'}.\n\nBest,`
    );
    return `mailto:${SOCIAL_LINKS.email}?subject=${subject}&body=${body}`;
  };

  const ActiveSkillIcon = SKILL_ICONS[whoIndex] || FiCpu;
  const HeroRoleIcon = SHAPE_ICONS[heroTheme.shape] || FiCpu;

  return (
    <div
      ref={sceneRootRef}
      className="relative min-h-[100dvh] transition-colors duration-500 ease-out"
      style={{ color: activeText, '--jelly-ink': activeText, '--jelly-page': activeBg }}
    >
      <JellyPalette color={activeBg} anchorRef={anchorRef} />

      {/* Live WebGL2 SDF Raymarching Jelly Mascot (lazy-loaded for fast FCP) */}
      <Suspense fallback={null}>
        <JellyCanvas
          heroStageRef={jellyStageRef}
          sceneRootRef={sceneRootRef}
          anchorRef={anchorRef}
          onDetach={detachFragment}
          onMovePiece={moveFragment}
          onDockPiece={dockFragment}
          shape={activeShape}
          split={activeSplit}
          squishPulse={squishPulse}
          offset={baseTheme.offset}
          scale={baseTheme.scale}
          jellyColor={activeJellyColor}
          rimColor={activeRimColor}
          paused={paused}
        />
      </Suspense>

      {/* Floating Jelly-Glass Top Navigation */}
      <JellyNav
        activeSection={activeSection}
        textColor={activeText}
        onNavigate={scrollTo}
      />

      <main className="relative z-20">
        {/* 1. #be — PORTFOLIO HERO + JELLICO MORPH */}
        <section
          id="be"
          className="relative min-h-[100dvh] flex flex-col justify-between max-w-7xl mx-auto px-5 sm:px-10 pt-24 pb-8"
        >
          {/* Main Hero Grid: Left Identity | Center 3D Jelly Stage | Right Portrait */}
          <div className="my-auto grid grid-cols-1 md:grid-cols-12 gap-6 items-center py-6">
            <div className="contents lg:col-span-5 lg:block lg:space-y-4">
              <div className="order-first md:col-span-12 justify-self-center inline-flex items-center gap-2 jelly-pill jelly-rimmed px-3.5 py-1.5 rounded-full text-center text-[11px] font-bold uppercase tracking-[0.16em] lg:text-left">
                <JellyRim />
                <span
                  className="jelly-icon-orb w-5 h-5 text-white shrink-0"
                  style={{ backgroundColor: heroTheme.jellyColor }}
                >
                  <HeroRoleIcon className="w-3 h-3" />
                </span>
                <span>{PERSONAL_INFO.eyebrow}</span>
              </div>

              <div className="md:col-span-6 space-y-4 text-center lg:text-left">
                <div className="space-y-1.5">
                  <h1 className="font-display text-5xl sm:text-6xl xl:text-[4.75rem] leading-[0.94] tracking-tight">
                    {PERSONAL_INFO.name}
                  </h1>
                  <p className="text-lg sm:text-xl font-bold opacity-90">
                    {PERSONAL_INFO.taglinePrimary}{' '}
                    <span className="opacity-75 font-semibold">
                      {PERSONAL_INFO.taglineItalic}
                    </span>
                  </p>
                </div>

                <p className="text-sm sm:text-base font-medium opacity-85 max-w-md mx-auto lg:mx-0 leading-relaxed">
                  {PERSONAL_INFO.bio}
                </p>

                {/* Primary Portfolio CTAs (all glossy jelly) */}
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => scrollTo('projects')}
                    className="jelly-dark jelly-rimmed px-5 py-2.5 rounded-full text-sm font-bold flex items-center gap-2"
                  >
                    <JellyRim tone="dark" />
                    <span>View Projects</span>
                    <FiArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href={PERSONAL_INFO.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => triggerSquish(1.2)}
                    className="jelly-pill jelly-rimmed px-4 py-2.5 rounded-full text-sm font-bold flex items-center gap-2"
                  >
                    <JellyRim />
                    <FiFileText className="w-4 h-4" />
                    <span>Resume</span>
                  </a>
                  <a
                    href={SOCIAL_LINKS.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className="jelly-pill jelly-rimmed p-2.5 rounded-full"
                  >
                    <JellyRim />
                    <FaGithub className="w-5 h-5" />
                  </a>
                  <a
                    href={SOCIAL_LINKS.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="jelly-pill jelly-rimmed p-2.5 rounded-full"
                  >
                    <JellyRim />
                    <FaLinkedinIn className="w-5 h-5" />
                  </a>
                </div>
              </div>
            </div>

            <div className="md:col-span-6 lg:col-span-4 min-w-0 text-center">
              <p role="status" className="jelly-role-name font-display">
                <span key={heroDisplay}>{heroDisplay}</span>
              </p>
              <div className="jelly-stage-area" data-jelly-copy-area="be">
                <button
                  ref={jellyStageRef}
                  {...jellyDragProps(heroDisplay, heroTheme)}
                  type="button"
                  aria-label="Squish the jelly mascot"
                  aria-describedby="jelly-instructions"
                  onClick={() => triggerSquish(1.05)}
                  className="jelly-stage"
                  style={{ '--jelly-fill': heroTheme.jellyColor, '--jelly-rim': heroTheme.rimColor }}
                >
                  <span className="jelly-fallback" data-shape={heroTheme.shape} aria-hidden="true" />
                </button>
                {renderJellyCopies('be')}
              </div>
              <p id="jelly-instructions" className="text-sm font-bold text-center mb-3">
                Pull a jelly to split off a copy.
              </p>

              <button
                type="button"
                onClick={handleSwapRole}
                className="jelly-white jelly-rimmed jelly-swap-button mx-auto flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-sm font-bold"
              >
                <JellyRim tone="light" deform={false} />
                <FiRefreshCw aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Swap</span>
              </button>
            </div>

            <div className="order-first md:col-span-12 lg:order-none lg:col-span-3 flex flex-col items-center lg:items-end justify-center">
              <div className="jelly-surface jelly-rimmed rounded-[2.25rem] p-3 w-[210px] sm:w-[235px] h-[265px] sm:h-[300px] flex flex-col justify-end">
                <JellyRim />
                <EditorialPortrait
                  videoSrc={PERSONAL_INFO.portraitVideoPath}
                  movSrc={PERSONAL_INFO.portraitMovPath}
                  imageSrc={PERSONAL_INFO.portraitPath}
                  className="w-full h-full"
                />
              </div>

              <div className="mt-3 jelly-pill jelly-rimmed px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5">
                <JellyRim />
                <FiMapPin className="w-3.5 h-3.5" />
                <span>{PERSONAL_INFO.location} · {PERSONAL_INFO.yearsOfExperience} yrs</span>
              </div>
            </div>
          </div>

          <div className="flex justify-center lg:justify-end gap-2 pt-4">
            <button
              type="button"
              onClick={() => {
                triggerSquish(0.95);
                setPaused((p) => !p);
              }}
              className="jelly-pill jelly-rimmed px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5"
            >
              <JellyRim />
              {paused ? <FiPlay className="w-3.5 h-3.5" /> : <FiPause className="w-3.5 h-3.5" />}
              <span>{paused ? 'Move' : 'Hold still'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !soundOn;
                setSoundOn(next);
                setSquishPulse((c) => c + 1);
                playJellyPop(next, 1.2);
              }}
              className="jelly-pill jelly-rimmed px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5"
            >
              <JellyRim />
              {soundOn ? <FiVolume2 className="w-3.5 h-3.5" /> : <FiVolumeX className="w-3.5 h-3.5" />}
              <span>{soundOn ? 'Sound on' : 'Sound off'}</span>
            </button>
          </div>
        </section>

        {/* 2. #about — ABOUT & IMPACT METRICS */}
        <section
          id="about"
          className="max-w-6xl mx-auto px-5 sm:px-10 py-24 space-y-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-3 text-center lg:text-left">
              <span className="jelly-pill jelly-rimmed inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-[0.18em]">
                <JellyRim />
                <FiBriefcase className="w-3.5 h-3.5" />
                <span>About Me</span>
              </span>
              <h2 className="font-display text-4xl sm:text-6xl leading-[0.98]">
                {ABOUT_SECTION.headingTop}{' '}
                <span>{ABOUT_SECTION.headingItalic}</span>
              </h2>
              <JellyStage
                active={activeSection === 'about'}
                stageRef={aboutStageRef}
                theme={SECTION_THEMES.about}
                label="Portfolio"
                origin="about"
              >
                {renderJellyCopies('about')}
              </JellyStage>
            </div>

            <div className="lg:col-span-7 jelly-surface jelly-rimmed rounded-3xl p-6 sm:p-8 space-y-4">
              <JellyRim />
              {ABOUT_SECTION.paragraphs.map((p, i) => (
                <p key={i} className="text-base sm:text-lg font-medium leading-relaxed opacity-90">
                  {p}
                </p>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {ABOUT_SECTION.metrics.map((m) => (
              <div
                key={m.label}
                onClick={() => triggerSquish(1.2)}
                className="jelly-surface jelly-rimmed cursor-pointer rounded-3xl p-5 sm:p-6 text-center space-y-1"
              >
                <JellyRim />
                <div className="font-display text-4xl sm:text-5xl text-white drop-shadow-sm">
                  {m.value}
                </div>
                <div className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] opacity-80">
                  {m.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. #skills — INTERACTIVE ROLE & TECH STACK CAROUSEL */}
        <section
          id="skills"
          className="min-h-[100dvh] flex flex-col justify-center max-w-6xl mx-auto px-5 sm:px-10 py-24"
        >
          <div className="text-center space-y-3 mb-8">
            <span className="jelly-pill jelly-rimmed inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-[0.18em]">
              <JellyRim />
              <ActiveSkillIcon className="w-3.5 h-3.5" />
              <span>Technical Arsenal</span>
            </span>
            <h2 className="font-display text-4xl sm:text-6xl leading-tight">
              Full-stack depth, end to end.
            </h2>
          </div>

          {/* Domain Quick Tabs with Jelly Icons */}
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {WHO_ROLES.map((r, i) => {
              const Icon = SKILL_ICONS[i] || FiCpu;
              return (
                <button
                  key={r.title}
                  type="button"
                  onClick={() => {
                    triggerSquish(1 + i * 0.06);
                    setSelectedSkill(null);
                    setWhoIndex(i);
                  }}
                  aria-pressed={i === whoIndex}
                  className={`jelly-rimmed px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold flex items-center gap-1.5 ${
                    i === whoIndex ? 'jelly-dark' : 'jelly-pill'
                  }`}
                >
                  <JellyRim tone={i === whoIndex ? 'dark' : 'clear'} />
                  <Icon className="w-3.5 h-3.5" />
                  <span>{r.title}</span>
                </button>
              );
            })}
          </div>

          <div className="relative flex items-center justify-between gap-3 sm:gap-5 my-2">
            <button
              type="button"
              onClick={() => cycleWho(-1)}
              aria-label="Previous skill domain"
              className="jelly-pill jelly-rimmed w-11 h-11 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shrink-0"
            >
              <JellyRim />
              <FiChevronLeft className="w-6 h-6" />
            </button>

            <div className="text-center flex-1 min-w-0 space-y-5">
              <div className="jelly-carousel">
                <p role="status" className="jelly-role-name font-display">
                  <span key={skillLabel}>{skillLabel}</span>
                </p>
                <div
                  className="jelly-carousel-stage"
                  data-jelly-copy-area="skills"
                  onPointerDown={(event) => { swipeStart.current = event.clientX; }}
                  onPointerCancel={() => { swipeStart.current = null; }}
                  onPointerUp={(event) => {
                    const start = swipeStart.current;
                    swipeStart.current = null;
                    if (start === null || event.target.closest('button, [data-jelly-drag]')) return;
                    const distance = event.clientX - start;
                    if (Math.abs(distance) > 40) cycleWho(distance < 0 ? 1 : -1);
                  }}
                >
                  <div ref={skillsStageRef} className="jelly-carousel-main" role="img" aria-label={`${skillLabel} jelly. Drag to split off a copy.`} {...jellyDragProps(skillLabel, skillTheme)}>
                    <span
                      className="jelly-fallback"
                      data-shape={skillTheme.shape}
                      style={{ '--jelly-fill': skillTheme.jellyColor, '--jelly-rim': skillTheme.rimColor }}
                    />
                  </div>
                  {WHO_ROLES.map((role, index) => {
                    const distance = (index - whoIndex + WHO_ROLES.length) % WHO_ROLES.length;
                    const side = distance === 1 ? 1 : distance === WHO_ROLES.length - 1 ? -1 : 0;
                    return (
                      <div key={role.title} className="jelly-carousel-neighbor" data-side={side} aria-hidden={!side}>
                        <button
                          type="button"
                          className="jelly-neighbor-model"
                          tabIndex={side ? 0 : -1}
                          aria-label={`Show ${role.title}`}
                          {...jellyDragProps(role.title, role)}
                          onClick={() => cycleWho(side)}
                        >
                          <JellyPreview theme={role} />
                          <span className="jelly-fragment-label">{role.title}</span>
                        </button>
                      </div>
                    );
                  })}
                  {renderJellyCopies('skills')}
                </div>
              </div>

              <div className="jelly-surface jelly-rimmed rounded-3xl p-6 sm:p-8 max-w-2xl mx-auto space-y-5">
                <JellyRim />
                <p className="text-base sm:text-lg font-semibold leading-relaxed">
                  {skillGroup.description}
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {skillGroup.items.map((skill) => (
                    <button
                      type="button"
                      key={skill}
                      aria-pressed={selectedSkill === skill}
                      onClick={() => setSelectedSkill(skill)}
                      className={`jelly-rimmed px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold ${selectedSkill === skill ? 'jelly-dark' : 'jelly-pill'}`}
                    >
                      <JellyRim tone={selectedSkill === skill ? 'dark' : 'clear'} />
                      {skill}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => cycleWho(1)}
              aria-label="Next skill domain"
              className="jelly-pill jelly-rimmed w-11 h-11 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shrink-0"
            >
              <JellyRim />
              <FiChevronRight className="w-6 h-6" />
            </button>
          </div>
        </section>

        {/* 4. #experience — CAREER TIMELINE */}
        <section
          id="experience"
          className="max-w-6xl mx-auto px-5 sm:px-10 py-24 space-y-14"
        >
          <div className="text-center space-y-3">
            <span className="jelly-pill jelly-rimmed inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-[0.18em]">
              <JellyRim />
              <FiBriefcase className="w-3.5 h-3.5" />
              <span>Work Experience</span>
            </span>
            <h2 className="font-display text-4xl sm:text-6xl leading-tight">
              5+ years in production.
            </h2>
          </div>

          <div className="space-y-14 lg:space-y-24">
            {TIMELINE_BEATS.map((beat, index) => (
              <div
                key={beat.index}
                data-career-beat={index}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center min-h-[68dvh]"
              >
                <div className={`lg:col-span-4 text-center ${index % 2 ? 'lg:order-last' : ''}`}>
                  <div className="font-display text-5xl sm:text-6xl leading-none">
                    {beat.shortTime}
                  </div>
                  <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] opacity-75">
                    {beat.period}
                  </p>
                  <JellyStage
                    active={activeSection === 'experience' && careerIndex === index}
                    stageRef={careerIndex === index ? careerStageRef : undefined}
                    theme={beat}
                    label={beat.role}
                    origin={`career-${index}`}
                  >
                    {renderJellyCopies(`career-${index}`)}
                  </JellyStage>
                </div>

                <div className="lg:col-span-8 jelly-surface jelly-rimmed rounded-3xl p-6 sm:p-8 space-y-4">
                  <JellyRim />
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-2xl sm:text-3xl">{beat.role}</h3>
                    <span className="jelly-pill jelly-rimmed px-3.5 py-1 rounded-full text-xs sm:text-sm font-bold">
                      <JellyRim />
                      {beat.company}
                    </span>
                  </div>
                  <ul className="space-y-2.5 text-sm sm:text-base font-medium opacity-90">
                    {beat.highlights.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="jelly-dot w-2.5 h-2.5 rounded-full bg-[#ff7a2f] mt-2 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. #projects — FEATURED PROJECTS + JELLY SPLIT */}
        <section
          id="projects"
          className="min-h-[100dvh] max-w-6xl mx-auto px-5 sm:px-10 py-24 flex flex-col justify-center"
        >
          <div className="text-center space-y-3 mb-12">
            <span className="jelly-pill jelly-rimmed inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-[0.18em]">
              <JellyRim />
              <FiLayers className="w-3.5 h-3.5" />
              <span>Selected Work</span>
            </span>
            <h2 className="font-display text-4xl sm:text-6xl leading-tight">
              Systems &amp; shipped projects.
            </h2>
            <JellyStage active={activeSection === 'projects'} stageRef={projectsStageRef} theme={projectTheme} label="Project Team" origin="projects">
              {renderJellyCopies('projects')}
            </JellyStage>
          </div>

          {/* Interactive Jelly Split Process */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
            {SPLIT_STEPS.map((s, idx) => {
              const active = splitStepIdx === idx;
              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => {
                    triggerSquish(1 + idx * 0.12);
                    setSplitStepIdx(idx);
                  }}
                  className={`text-left jelly-surface jelly-rimmed rounded-3xl p-5 ${
                    active ? 'ring-2 ring-[#0a2e4d]/40' : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  <JellyRim />
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <span className="jelly-dark w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center">
                      {s.step}
                    </span>
                    <h3 className="font-display text-lg sm:text-xl">{s.title}</h3>
                  </div>
                  <p className="text-sm font-medium opacity-85">{s.detail}</p>
                </button>
              );
            })}
          </div>

          {/* Projects Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {PROJECTS.map((proj) => (
              <a
                key={proj.name}
                href={proj.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerSquish(1.15)}
                className="group jelly-surface jelly-rimmed rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-5"
              >
                <JellyRim />
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-[0.18em] opacity-70">
                      {proj.index} · {proj.meta}
                    </span>
                    <span className="jelly-pill jelly-rimmed w-9 h-9 rounded-full flex items-center justify-center">
                      <JellyRim />
                      <FiArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl">{proj.name}</h3>
                  <p className="text-sm sm:text-base font-medium opacity-85 leading-relaxed">
                    {proj.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {proj.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="jelly-pill jelly-rimmed px-3 py-1 rounded-full text-xs font-bold"
                    >
                      <JellyRim />
                      {tech}
                    </span>
                  ))}
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* 6. #credentials — CERTIFICATIONS, EDUCATION & FAQ */}
        <section
          id="credentials"
          className="max-w-6xl mx-auto px-5 sm:px-10 py-24 space-y-14"
        >
          <div className="text-center space-y-3">
            <span className="jelly-pill jelly-rimmed inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-[0.18em]">
              <JellyRim />
              <FiAward className="w-3.5 h-3.5" />
              <span>Credentials &amp; Education</span>
            </span>
            <h2 className="font-display text-4xl sm:text-6xl leading-tight">
              Verified &amp; grounded.
            </h2>
            <JellyStage active={activeSection === 'credentials'} stageRef={credentialsStageRef} theme={SECTION_THEMES.credentials} label="Credentials" origin="credentials">
              {renderJellyCopies('credentials')}
            </JellyStage>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Certifications + Education */}
            <div className="lg:col-span-6 space-y-4">
              {CERTIFICATIONS.map((cert) => (
                <a
                  key={cert.name}
                  href={cert.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => triggerSquish(1.2)}
                  className="jelly-surface jelly-rimmed rounded-3xl p-6 flex items-center justify-between gap-4"
                >
                  <JellyRim />
                  <div className="flex items-center gap-3.5">
                    <span
                      className="jelly-icon-orb w-10 h-10 text-white shrink-0"
                      style={{ backgroundColor: activeJellyColor }}
                    >
                      <FiAward className="w-5 h-5" />
                    </span>
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold uppercase tracking-[0.16em] opacity-70">
                        {cert.issuer}
                      </span>
                      <h3 className="font-display text-xl sm:text-2xl">{cert.name}</h3>
                    </div>
                  </div>
                  <span className="jelly-pill jelly-rimmed w-10 h-10 rounded-full flex items-center justify-center shrink-0">
                    <JellyRim />
                    <FiArrowUpRight className="w-4 h-4" />
                  </span>
                </a>
              ))}

              <div className="jelly-surface jelly-rimmed rounded-3xl p-6 space-y-4">
                <JellyRim />
                <h3 className="font-display text-2xl">Education</h3>
                {EDUCATION.map((ed) => (
                  <div key={ed.degree} className="flex flex-wrap items-baseline justify-between gap-2 border-t border-black/10 pt-3 first:border-t-0 first:pt-0">
                    <div>
                      <p className="font-bold text-sm sm:text-base">{ed.degree}</p>
                      <p className="text-xs sm:text-sm opacity-80">{ed.institution} · {ed.period}</p>
                    </div>
                    <span className="jelly-pill jelly-rimmed px-3 py-1 rounded-full text-xs font-bold">
                      <JellyRim />
                      {ed.score}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Quick FAQ */}
            <div className="lg:col-span-6 space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="jelly-surface jelly-rimmed rounded-3xl">
                    <JellyRim />
                    <button
                      type="button"
                      onClick={() => {
                        triggerSquish(isOpen ? 0.9 : 1.15);
                        setOpenFaq(isOpen ? -1 : idx);
                      }}
                      className="jelly-rimmed rounded-3xl w-full px-6 py-4 flex items-center justify-between gap-4 text-left font-bold text-base sm:text-lg"
                    >
                      <JellyRim tone="soft" />
                      <span>{item.q}</span>
                      <span className="jelly-pill w-8 h-8 rounded-full flex items-center justify-center shrink-0">
                        {isOpen ? <FiMinus className="w-4 h-4" /> : <FiPlus className="w-4 h-4" />}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm sm:text-base font-medium opacity-90 leading-relaxed">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. #contact — FINAL CTA & FOOTER */}
        <section
          id="contact"
          className="min-h-[100dvh] max-w-5xl mx-auto px-5 sm:px-10 pt-24 pb-12 flex flex-col justify-between text-center"
        >
          <div className="space-y-4">
            <span className="jelly-pill jelly-rimmed inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-[0.18em]">
              <JellyRim />
              <FiMail className="w-3.5 h-3.5" />
              <span>Get In Touch</span>
            </span>
            <h2 className="font-display text-4xl sm:text-6xl leading-tight">
              Let&apos;s build together.
            </h2>
            <p className="text-base sm:text-lg font-medium opacity-85 max-w-lg mx-auto">
              Need a Java Spring Boot architect, React/Flutter builder, or GenAI agent engineer? Reach out directly.
            </p>
          </div>

          <div className="my-10 space-y-6">
            <div className="font-display text-[18vw] sm:text-[10rem] leading-none text-white/95 select-none pointer-events-none">
              Souvik
            </div>
            <JellyStage active={activeSection === 'contact'} stageRef={contactStageRef} theme={SECTION_THEMES.contact} label="Contact" origin="contact">
              {renderJellyCopies('contact')}
            </JellyStage>

            {/* Masked Email Copy Pill */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={copyEmail}
                className="jelly-pill jelly-rimmed px-5 py-2.5 rounded-full text-sm sm:text-base font-bold flex items-center gap-2.5"
              >
                <JellyRim />
                <FiMail className="w-4 h-4" />
                <span>{maskEmail(SOCIAL_LINKS.email)}</span>
                {copied ? <FiCheck className="w-4 h-4" /> : <FiCopy className="w-4 h-4" />}
                <span className="text-xs opacity-75">{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="flex justify-center">
              <div className="jelly-dark jelly-rimmed flex flex-wrap sm:flex-nowrap items-center justify-center gap-2 pl-4 pr-1.5 py-1.5 rounded-full max-w-full">
                <JellyRim tone="dark" />
                <span className="text-xs sm:text-sm font-semibold text-white/80 whitespace-nowrap">
                  Let&apos;s build a
                </span>
                <input
                  id="project-goal-input"
                  name="projectGoal"
                  type="text"
                  value={projectGoal}
                  onChange={(e) => setProjectGoal(e.target.value)}
                  placeholder="GenAI copilot"
                  aria-label="Project idea"
                  className="bg-white/15 text-white placeholder-white/45 text-base sm:text-sm font-semibold px-3 py-1 rounded-full w-40 sm:w-48 focus:outline-none focus:ring-2 focus:ring-white/45"
                />
                <a
                  href={buildMailto()}
                  onClick={() => triggerSquish(1.3)}
                  className="jelly-white jelly-rimmed px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap"
                >
                  <JellyRim tone="light" />
                  Email Souvik
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href={SOCIAL_LINKS.github}
                target="_blank"
                rel="noopener noreferrer"
                className="jelly-pill jelly-rimmed px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2"
              >
                <JellyRim />
                <FaGithub className="w-4 h-4" />
                <span>GitHub</span>
              </a>
              <a
                href={SOCIAL_LINKS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="jelly-pill jelly-rimmed px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2"
              >
                <JellyRim />
                <FaLinkedinIn className="w-4 h-4" />
                <span>LinkedIn</span>
              </a>
              <a
                href={PERSONAL_INFO.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="jelly-pill jelly-rimmed px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2"
              >
                <JellyRim />
                <FiFileText className="w-4 h-4" />
                <span>Resume</span>
              </a>
            </div>
          </div>

          <footer className="pt-8 border-t border-black/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm font-semibold opacity-80">
            <div className="flex flex-wrap justify-center gap-4">
              <button type="button" onClick={() => scrollTo('be')} className="jelly-rimmed rounded-full px-2 py-1">
                <JellyRim tone="soft" />
                Top
              </button>
              <button type="button" onClick={() => scrollTo('about')} className="jelly-rimmed rounded-full px-2 py-1">
                <JellyRim tone="soft" />
                About
              </button>
              <button type="button" onClick={() => scrollTo('skills')} className="jelly-rimmed rounded-full px-2 py-1">
                <JellyRim tone="soft" />
                Skills
              </button>
              <button type="button" onClick={() => scrollTo('experience')} className="jelly-rimmed rounded-full px-2 py-1">
                <JellyRim tone="soft" />
                Experience
              </button>
              <button type="button" onClick={() => scrollTo('projects')} className="jelly-rimmed rounded-full px-2 py-1">
                <JellyRim tone="soft" />
                Projects
              </button>
            </div>
            <div>© {new Date().getFullYear()} {PERSONAL_INFO.name}. All rights reserved.</div>
          </footer>
        </section>
      </main>
    </div>
  );
}
