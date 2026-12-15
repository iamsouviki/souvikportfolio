import { useState, useEffect, lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import {
  FiArrowRight,
  FiArrowUpRight,
  FiCopy,
  FiCheck,
  FiMail,
  FiFileText,
} from 'react-icons/fi';
import { FaLinkedinIn, FaGithub } from 'react-icons/fa';
import MinimalNav from '../components/layout/MinimalNav';
import EditorialPortrait from '../components/home/EditorialPortrait';

const AmbientScene = lazy(() => import('../components/3d/AmbientScene'));
import {
  PERSONAL_INFO,
  ABOUT_SECTION,
  SKILL_GROUPS,
  PROJECTS,
  EXPERIENCES,
  EDUCATION,
  CERTIFICATIONS,
  SOCIAL_LINKS,
} from '../config/constants';

const SECTION_IDS = [
  'home',
  'about',
  'skills',
  'projects',
  'experience',
  'education',
  'contact',
];

export default function Home() {
  const [activeSection, setActiveSection] = useState('home');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const observers = SECTION_IDS.map((id) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(id);
        },
        { rootMargin: '-40% 0px -45% 0px' }
      );
      obs.observe(el);
      return obs;
    });
    return () => observers.forEach((o) => o?.disconnect());
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SOCIAL_LINKS.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${SOCIAL_LINKS.email}`;
    }
  };

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen bg-[#09090d] text-[#f4f4f6] overflow-x-hidden">
      <Suspense fallback={null}>
        <AmbientScene />
      </Suspense>
      <MinimalNav activeSection={activeSection} />

      <main className="relative z-20">
        {/* 00 — HERO */}
        <section
          id="home"
          className="min-h-screen flex items-center max-w-7xl mx-auto px-6 md:px-12 pt-24 pb-16"
        >
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              {/* Mobile Hero Media (Top of Hero, above name) */}
              <div className="lg:hidden">
                <EditorialPortrait
                  videoSrc={PERSONAL_INFO.portraitVideoPath}
                  movSrc={PERSONAL_INFO.portraitMovPath}
                  imageSrc={PERSONAL_INFO.portraitPath}
                  className="h-[340px] max-w-xs mx-auto"
                />
              </div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="flex items-center gap-3"
              >
                <span className="w-6 h-px bg-crimson" />
                <span className="text-[11px] tracking-[0.26em] uppercase text-white/60 font-medium">
                  {PERSONAL_INFO.eyebrow}
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.08 }}
                className="font-display font-extrabold uppercase tracking-tight leading-[0.88] text-[clamp(3.2rem,8vw,6.8rem)] text-white"
              >
                {PERSONAL_INFO.firstName}
                <br />
                {PERSONAL_INFO.lastName}
                <span className="text-crimson">.</span>
              </motion.h1>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.16 }}
                className="space-y-1"
              >
                <p className="text-xl md:text-2xl font-medium text-white/95 tracking-tight">
                  {PERSONAL_INFO.taglinePrimary}
                </p>
                <p className="font-serif italic text-2xl md:text-3xl text-white/80">
                  {PERSONAL_INFO.taglineItalic}
                </p>
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.24 }}
                className="text-sm md:text-base text-white/60 leading-relaxed max-w-xl"
              >
                {PERSONAL_INFO.bio}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.32 }}
                className="flex flex-wrap items-center gap-4 pt-2"
              >
                <button
                  onClick={() => scrollTo('projects')}
                  className="inline-flex items-center gap-3 bg-white text-[#09090d] font-semibold text-xs tracking-[0.18em] uppercase px-6 py-4 hover:bg-crimson hover:text-white transition-colors"
                >
                  EXPLORE MY WORK
                  <FiArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => scrollTo('about')}
                  className="inline-flex items-center gap-2 border border-white/20 text-white/85 text-xs tracking-[0.18em] uppercase px-6 py-4 hover:border-crimson hover:text-white transition-colors"
                >
                  ABOUT ME
                </button>
              </motion.div>
            </div>

            {/* Desktop Hero Media (Right) */}
            <div className="hidden lg:block lg:col-span-5 h-[80vh]">
              <EditorialPortrait
                videoSrc={PERSONAL_INFO.portraitVideoPath}
                movSrc={PERSONAL_INFO.portraitMovPath}
                imageSrc={PERSONAL_INFO.portraitPath}
                className="h-full w-full"
                desktopOnly
              />
            </div>
          </div>
        </section>

        {/* 01 — ABOUT */}
        <section
          id="about"
          className="min-h-screen flex items-center max-w-7xl mx-auto px-6 md:px-12 py-28"
        >
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* About Media (Always Left of About Section) */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 h-[440px] lg:h-[76vh]">
              <EditorialPortrait
                videoSrc={PERSONAL_INFO.aboutVideoPath}
                movSrc={PERSONAL_INFO.aboutMovPath}
                imageSrc={PERSONAL_INFO.aboutPosterPath}
                className="h-full w-full"
              />
            </div>

            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-semibold tracking-[0.24em] text-crimson">
                    01
                  </span>
                  <span className="text-[11px] tracking-[0.24em] uppercase text-white/50">
                    ABOUT
                  </span>
                </div>
                <h2 className="font-display font-extrabold uppercase text-4xl md:text-6xl leading-[0.95] tracking-tight">
                  {ABOUT_SECTION.headingTop}
                  <br />
                  <span className="font-serif italic font-normal lowercase text-5xl md:text-6xl text-white/90">
                    {ABOUT_SECTION.headingItalic}
                  </span>
                </h2>
              </div>

              <div className="space-y-4 text-sm md:text-[15px] text-white/65 leading-relaxed">
                {ABOUT_SECTION.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-x-8 gap-y-6 pt-4 border-t border-white/10">
                {ABOUT_SECTION.metrics.map((m) => (
                  <div key={m.label} className="space-y-1">
                    <div className="font-display font-extrabold text-3xl md:text-4xl text-white">
                      {m.value}
                    </div>
                    <div className="text-[10px] tracking-[0.22em] uppercase text-white/45">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 02 — SKILLS */}
        <section
          id="skills"
          className="relative max-w-7xl mx-auto px-6 md:px-12 py-28 overflow-hidden"
        >
          <div className="hidden lg:block absolute right-0 top-16 w-[40vw] h-[560px] opacity-20 pointer-events-none">
            <EditorialPortrait
              videoSrc={PERSONAL_INFO.portraitVideoPath}
              movSrc={PERSONAL_INFO.portraitMovPath}
              imageSrc={PERSONAL_INFO.portraitPath}
              className="h-full w-full"
              desktopOnly
            />
          </div>
          <div className="relative z-10 space-y-4 mb-16">
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-semibold tracking-[0.24em] text-crimson">
                02
              </span>
              <span className="text-[11px] tracking-[0.24em] uppercase text-white/50">
                SKILLS
              </span>
            </div>
            <h2 className="font-display font-extrabold uppercase text-5xl md:text-7xl leading-[0.88] tracking-tight">
              TOOL
              <br />
              <span className="font-serif italic font-normal lowercase text-6xl md:text-7xl text-white/90">
                kit
              </span>
              <span className="text-crimson">.</span>
            </h2>
          </div>

          <div className="divide-y divide-white/10 border-t border-b border-white/10">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.index}
                className="group py-7 grid grid-cols-1 md:grid-cols-12 gap-5 items-center hover:bg-white/[0.02] transition-colors px-2"
              >
                <div className="md:col-span-5 flex items-baseline gap-4">
                  <span className="text-xs font-mono text-crimson/80 group-hover:text-crimson">
                    {group.index}
                  </span>
                  <h3 className="font-display font-bold text-xl md:text-2xl text-white tracking-tight">
                    {group.category}
                  </h3>
                </div>
                <div className="md:col-span-7 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="text-xs text-white/75 border border-white/15 bg-[#0f0f16]/80 px-3 py-1.5 hover:border-crimson/70 hover:text-white transition-colors"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 03 — PROJECTS */}
        <section
          id="projects"
          className="relative max-w-7xl mx-auto px-6 md:px-12 py-28 overflow-hidden"
        >
          <div className="hidden lg:block absolute right-0 top-12 w-[40vw] h-[560px] opacity-20 pointer-events-none">
            <EditorialPortrait
              videoSrc={PERSONAL_INFO.aboutVideoPath}
              movSrc={PERSONAL_INFO.aboutMovPath}
              imageSrc={PERSONAL_INFO.aboutPosterPath}
              className="h-full w-full"
              desktopOnly
            />
          </div>
          <div className="relative z-10 space-y-4 mb-16">
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-semibold tracking-[0.24em] text-crimson">
                03
              </span>
              <span className="text-[11px] tracking-[0.24em] uppercase text-white/50">
                PROJECTS
              </span>
            </div>
            <h2 className="font-display font-extrabold uppercase text-5xl md:text-7xl leading-[0.88] tracking-tight">
              SELECTED
              <br />
              <span className="font-serif italic font-normal lowercase text-6xl md:text-7xl text-white/90">
                work
              </span>
              <span className="text-crimson">.</span>
            </h2>
          </div>

          <div className="divide-y divide-white/10 border-t border-b border-white/10">
            {PROJECTS.map((project) => (
              <a
                key={project.index}
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block py-8 px-4 md:px-6 transition-all duration-300 hover:bg-[#9f1239]/85"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-6 space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono text-crimson group-hover:text-white/80">
                        {project.index}
                      </span>
                      <span className="text-[10px] tracking-[0.22em] uppercase text-white/45 group-hover:text-white/80">
                        {project.meta}
                      </span>
                    </div>
                    <h3 className="font-display font-extrabold text-2xl md:text-3xl text-white tracking-tight">
                      {project.name}
                    </h3>
                    <p className="text-xs md:text-sm text-white/60 group-hover:text-white/90 leading-relaxed max-w-xl">
                      {project.description}
                    </p>
                  </div>

                  <div className="md:col-span-5 flex flex-wrap gap-1.5">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="text-[11px] text-white/75 border border-white/15 group-hover:border-white/35 px-2.5 py-1 bg-black/20"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="md:col-span-1 flex md:justify-end">
                    <span className="w-10 h-10 rounded-full border border-white/20 group-hover:border-white group-hover:bg-white group-hover:text-[#09090d] flex items-center justify-center transition-all">
                      <FiArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* 04 — EXPERIENCE */}
        <section
          id="experience"
          className="max-w-7xl mx-auto px-6 md:px-12 py-28"
        >
          <div className="space-y-4 mb-16">
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-semibold tracking-[0.24em] text-crimson">
                04
              </span>
              <span className="text-[11px] tracking-[0.24em] uppercase text-white/50">
                EXPERIENCE
              </span>
            </div>
            <h2 className="font-display font-extrabold uppercase text-5xl md:text-7xl leading-[0.88] tracking-tight">
              CAREER
              <br />
              <span className="font-serif italic font-normal lowercase text-6xl md:text-7xl text-white/90">
                journey
              </span>
              <span className="text-crimson">.</span>
            </h2>
          </div>

          <div className="divide-y divide-white/10 border-t border-b border-white/10">
            {EXPERIENCES.map((exp) => (
              <div
                key={exp.index}
                className="py-10 grid grid-cols-1 lg:grid-cols-12 gap-6"
              >
                <div className="lg:col-span-5 space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-crimson">{exp.index}</span>
                    <span className="text-[10px] tracking-[0.22em] uppercase text-white/45">
                      {exp.period}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-2xl text-white tracking-tight">
                    {exp.role}
                  </h3>
                  <div className="text-sm text-crimson/90 font-medium">
                    {exp.company}
                  </div>
                </div>

                <ul className="lg:col-span-7 space-y-2.5 text-sm text-white/65 leading-relaxed">
                  {exp.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-crimson shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* 05 — EDUCATION & CERTIFICATIONS */}
        <section
          id="education"
          className="max-w-7xl mx-auto px-6 md:px-12 py-28"
        >
          <div className="space-y-4 mb-16">
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-semibold tracking-[0.24em] text-crimson">
                05
              </span>
              <span className="text-[11px] tracking-[0.24em] uppercase text-white/50">
                EDUCATION &amp; CERTIFICATIONS
              </span>
            </div>
            <h2 className="font-display font-extrabold uppercase text-5xl md:text-7xl leading-[0.88] tracking-tight">
              ACADEMICS
              <br />
              <span className="font-serif italic font-normal lowercase text-6xl md:text-7xl text-white/90">
                &amp; credentials
              </span>
              <span className="text-crimson">.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-white/10 pt-12">
            {EDUCATION.map((edu) => (
              <div
                key={edu.index}
                className="border border-white/10 bg-[#0f0f16]/75 p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-crimson">{edu.index}</span>
                  <span className="text-[10px] tracking-[0.2em] uppercase text-white/45">
                    {edu.period}
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg text-white leading-snug">
                  {edu.degree}
                </h3>
                <p className="text-xs text-white/60">{edu.institution}</p>
                <div className="pt-2 text-sm font-semibold text-white">
                  {edu.score}
                </div>
              </div>
            ))}
          </div>

          {/* Certifications */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
            {CERTIFICATIONS.map((cert) => (
              <a
                key={cert.index}
                href={cert.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-4 border border-white/15 bg-[#0f0f16]/80 p-6 hover:border-crimson transition-colors"
              >
                <div className="space-y-1">
                  <div className="text-[10px] tracking-[0.22em] uppercase text-crimson font-semibold">
                    {cert.issuer} · VERIFIED CREDENTIAL
                  </div>
                  <div className="font-display font-bold text-base md:text-lg text-white">
                    {cert.name}
                  </div>
                </div>
                <FiArrowUpRight className="w-5 h-5 text-white/50 group-hover:text-crimson shrink-0 transition-colors" />
              </a>
            ))}
          </div>
        </section>

        {/* 06 — CONTACT */}
        <section
          id="contact"
          className="relative max-w-7xl mx-auto px-6 md:px-12 pt-28 pb-16 overflow-hidden"
        >
          <div className="hidden lg:block absolute right-0 top-10 w-[38vw] h-[520px] opacity-30 pointer-events-none">
            <EditorialPortrait
              videoSrc={PERSONAL_INFO.portraitVideoPath}
              movSrc={PERSONAL_INFO.portraitMovPath}
              imageSrc={PERSONAL_INFO.portraitPath}
              className="h-full w-full"
              desktopOnly
            />
          </div>

          <div className="relative z-10 space-y-6 mb-16">
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-semibold tracking-[0.24em] text-crimson">
                06
              </span>
              <span className="text-[11px] tracking-[0.24em] uppercase text-white/50">
                CONTACT
              </span>
            </div>
            <h2 className="font-display font-extrabold uppercase text-4xl md:text-6xl xl:text-7xl leading-[0.88] tracking-tight">
              HAVE AN IDEA?
              <br />
              <span className="font-serif italic font-normal lowercase text-4xl md:text-6xl text-white/90">
                Let&apos;s build something
              </span>
              <br />
              MEANINGFUL
              <span className="text-crimson">.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end border-t border-white/10 pt-12">
            <div className="lg:col-span-7 space-y-5">
              <div className="text-[10px] tracking-[0.24em] uppercase text-white/45">
                WRITE TO ME
              </div>
              <a
                href={`mailto:${SOCIAL_LINKS.email}`}
                className="block font-display font-bold text-2xl md:text-4xl text-white hover:text-crimson transition-colors break-all"
              >
                {SOCIAL_LINKS.email}
              </a>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href={`mailto:${SOCIAL_LINKS.email}`}
                  className="inline-flex items-center gap-2.5 bg-white text-[#09090d] font-semibold text-xs tracking-[0.18em] uppercase px-6 py-3.5 hover:bg-crimson hover:text-white transition-colors"
                >
                  <FiMail className="w-4 h-4" />
                  EMAIL ME
                </a>
                <button
                  onClick={copyEmail}
                  className="inline-flex items-center gap-2.5 border border-white/20 text-white/85 text-xs tracking-[0.18em] uppercase px-6 py-3.5 hover:border-crimson transition-colors"
                >
                  {copied ? (
                    <>
                      <FiCheck className="w-4 h-4 text-emerald-400" />
                      COPIED
                    </>
                  ) : (
                    <>
                      <FiCopy className="w-4 h-4" />
                      COPY ADDRESS
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-3">
              <a
                href={SOCIAL_LINKS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between border-b border-white/10 py-3 hover:border-crimson transition-colors"
              >
                <span className="flex items-center gap-3 text-sm text-white/80 group-hover:text-white">
                  <FaLinkedinIn className="w-4 h-4 text-crimson" />
                  LinkedIn
                </span>
                <FiArrowUpRight className="w-4 h-4 text-white/40 group-hover:text-crimson" />
              </a>

              <a
                href={SOCIAL_LINKS.github}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between border-b border-white/10 py-3 hover:border-crimson transition-colors"
              >
                <span className="flex items-center gap-3 text-sm text-white/80 group-hover:text-white">
                  <FaGithub className="w-4 h-4 text-crimson" />
                  GitHub
                </span>
                <FiArrowUpRight className="w-4 h-4 text-white/40 group-hover:text-crimson" />
              </a>

              <a
                href={PERSONAL_INFO.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between border-b border-white/10 py-3 hover:border-crimson transition-colors"
              >
                <span className="flex items-center gap-3 text-sm text-white/80 group-hover:text-white">
                  <FiFileText className="w-4 h-4 text-crimson" />
                  Resume (PDF)
                </span>
                <FiArrowUpRight className="w-4 h-4 text-white/40 group-hover:text-crimson" />
              </a>
            </div>
          </div>

          <footer className="mt-20 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] tracking-[0.22em] uppercase text-white/40">
            <span>© {new Date().getFullYear()} {PERSONAL_INFO.name} · DESIGNED &amp; BUILT IN REACT</span>
            <span>{PERSONAL_INFO.location} · {SOCIAL_LINKS.phone}</span>
          </footer>
        </section>
      </main>
    </div>
  );
}
