import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Box,
  Check,
  Copy,
  Download,
  Github,
  Linkedin,
  Mail,
  Moon,
  Phone,
  Sun,
} from 'lucide-react';
import { loadSavedProfile } from './data/defaultProfile';
import { PortfolioSceneController } from './scene/portfolioScene';
import { TopBar, type NavItemId } from './components/TopBar';
import { AboutPage } from './components/AboutPage';
import { FreelancePage } from './components/FreelancePage';
import { TypewriterText } from './components/TypewriterText';
import { ArchitectureExplorer } from './components/ArchitectureExplorer';
import { InspectorDrawer } from './components/InspectorDrawer';
import type {
  HoverHint,
  LightingMode,
  PageRoute,
  PortfolioProfile,
  SceneSelection,
  StationId,
} from './types/portfolio';

const SECTION_ORDER: Array<{ id: StationId; label: string; index: string }> = [
  { id: 'overview', label: 'Home', index: '00' },
  { id: 'experience', label: 'Experience', index: '01' },
  { id: 'projects', label: 'Projects', index: '02' },
  { id: 'skills', label: 'Skills', index: '03' },
  { id: 'connect', label: 'Connect', index: '04' },
];

function MediaCardImage({
  src,
  alt,
  title,
  aspectClass,
}: {
  src?: string;
  alt: string;
  title: string;
  aspectClass: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex ${aspectClass} w-full flex-col items-center justify-center rounded-lg border px-6 text-center`}
        style={{
          borderColor: 'var(--border-hairline)',
          background:
            'linear-gradient(135deg, rgba(201,164,92,0.14) 0%, rgba(22,27,37,0.45) 100%)',
        }}
      >
        <span className="font-display text-lg font-medium">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${aspectClass} w-full rounded-lg object-cover`}
    />
  );
}

const HOME_SUMMARY =
  'Specialized in deploying multi-tenant RAG (Retrieval-Augmented Generation) frameworks, building real-time WebSocket dashboards, and constructing full-stack interfaces in React.js & FastAPI.';

const HOME_TYPEWRITER_PHRASES = [
  'RAG & AI Systems builder',
  'FastAPI + React engineer',
  'Full stack java developer',
  'Python & MERN Developer',
];

function ProfilePortrait({
  src,
  alt,
  initials,
}: {
  src?: string;
  alt: string;
  initials: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className="flex aspect-[4/5] w-full items-center justify-center rounded-xl border lg:h-full lg:aspect-auto lg:min-h-[380px]"
        style={{
          borderColor: 'var(--border-hairline)',
          background:
            'linear-gradient(135deg, rgba(201,164,92,0.18) 0%, rgba(22,27,37,0.5) 100%)',
        }}
      >
        <span className="font-display text-6xl font-semibold accent-brass">{initials}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="aspect-[4/5] w-full rounded-xl object-cover object-top lg:h-full lg:max-h-[480px]"
    />
  );
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<PortfolioSceneController | null>(null);
  const pageScrollPositionsRef = useRef<Record<PageRoute, number>>({
    home: 0,
    about: 0,
    freelance: 0,
  });

  const [profile] = useState<PortfolioProfile>(() => loadSavedProfile());
  const [activePage, setActivePage] = useState<PageRoute>('home');
  const [activeStation, setActiveStation] = useState<StationId>('overview');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [inspect3DMode, setInspect3DMode] = useState(false);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [selection, setSelection] = useState<SceneSelection | null>(null);
  const [lightingMode, setLightingMode] = useState<LightingMode>('dusk');
  const [hoverHint, setHoverHint] = useState<HoverHint | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number>(0);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (lightingMode === 'dusk') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [lightingMode]);

  // Mount Three.js scene once in dedicated isolated container
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let controller: PortfolioSceneController | null = null;
    try {
      controller = new PortfolioSceneController(container, profile, lightingMode, {
        onSelect: (hit) => {
          setActiveStation(hit.station);
          setSelection(hit);
        },
        onHover: (hint) => setHoverHint(hint),
        onContextLost: () => setContextLost(true),
        onContextRestored: () => setContextLost(false),
      });
      sceneRef.current = controller;
    } catch {
      setWebglError(true);
    }

    return () => {
      sceneRef.current = null;
      controller?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync profile edits into live 3D monolith nameplate
  useEffect(() => {
    sceneRef.current?.updateProfile(profile);
  }, [profile]);

  // Sync lighting mood
  useEffect(() => {
    sceneRef.current?.applyLightingMode(lightingMode);
  }, [lightingMode]);

  // Sync scroll vs free 3D inspect mode
  useEffect(() => {
    sceneRef.current?.setScrollMode(!inspect3DMode);
    if (!inspect3DMode) {
      sceneRef.current?.setAutoOrbit(false);
    }
  }, [inspect3DMode]);

  // Sync explode slider
  useEffect(() => {
    sceneRef.current?.setExplodeAmount(explodeAmount);
  }, [explodeAmount]);

  // Track vertical scroll independently for whichever page is active
  useEffect(() => {
    const updateOnScroll = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
      const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      setScrollProgress(progress);
      pageScrollPositionsRef.current[activePage] = window.scrollY;

      if (!inspect3DMode) {
        if (activePage === 'about') {
          // Subtle alternate camera glide across the gallery while reading About
          sceneRef.current?.setScrollProgress(0.25 + progress * 0.55);
        } else if (activePage === 'freelance') {
          // Alternate angle framing the gallery for Freelance
          sceneRef.current?.setScrollProgress(0.55 + progress * 0.35);
        } else {
          sceneRef.current?.setScrollProgress(progress);
        }
      }

      if (activePage === 'home') {
        const probeY = window.scrollY + window.innerHeight * 0.34;
        let current: StationId = 'overview';
        for (const sec of SECTION_ORDER) {
          const el = document.getElementById(sec.id);
          if (el && el.offsetTop <= probeY) {
            current = sec.id;
          }
        }
        setActiveStation(current);
      }
    };

    updateOnScroll();
    window.addEventListener('scroll', updateOnScroll, { passive: true });
    window.addEventListener('resize', updateOnScroll);
    return () => {
      window.removeEventListener('scroll', updateOnScroll);
      window.removeEventListener('resize', updateOnScroll);
    };
  }, [activePage, inspect3DMode]);

  const handleNavigate = useCallback(
    (target: NavItemId) => {
      if (inspect3DMode) {
        setInspect3DMode(false);
        sceneRef.current?.setScrollMode(true);
      }

      // Persist scroll position of current page before switching
      pageScrollPositionsRef.current[activePage] = window.scrollY;

      if (target === 'about' || target === 'freelance') {
        setActivePage(target);
        const nextY = pageScrollPositionsRef.current[target];
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: nextY, behavior: 'auto' });
        });
        return;
      }

      const sectionMap: Record<Exclude<NavItemId, 'about' | 'freelance'>, StationId> = {
        home: 'overview',
        experience: 'experience',
        projects: 'projects',
        skills: 'skills',
        connect: 'connect',
      };
      const sectionId = sectionMap[target];
      setActiveStation(sectionId);

      if (activePage !== 'home') {
        setActivePage('home');
        window.requestAnimationFrame(() => {
          if (target === 'home') {
            window.scrollTo({ top: 0, behavior: 'auto' });
          } else {
            const el = document.getElementById(sectionId);
            if (el) {
              el.scrollIntoView({ behavior: 'auto', block: 'start' });
            }
          }
        });
      } else {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    },
    [activePage, inspect3DMode],
  );

  const handleScrollTop = useCallback(() => {
    pageScrollPositionsRef.current[activePage] = 0;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activePage]);

  const handleCopyText = useCallback(
    (text: string, label: string, key?: string) => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(() => showToast(label))
          .catch(() => showToast('Copy unavailable'));
      } else {
        showToast(label);
      }
      if (key) {
        setCopiedKey(key);
        window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
      }
    },
    [showToast],
  );

  const handleDownloadJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(profile, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${profile.fullName.toLowerCase().replace(/\s+/g, '-')}-portfolio.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, [profile]);

  // Escape closes drawers or exits 3D inspect mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selection) setSelection(null);
        else if (inspect3DMode) setInspect3DMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selection, inspect3DMode]);

  return (
    <div
      className="relative min-h-screen w-full"
      style={{ backgroundColor: 'var(--surface-canvas)', color: 'var(--text-primary)' }}
    >
      {/* Fixed 3D studio scene synchronized with vertical page scroll */}
      <div
        ref={mountRef}
        className={`fixed inset-0 z-0 h-screen w-full transition-opacity duration-300 ${
          inspect3DMode
            ? 'pointer-events-auto cursor-grab opacity-100 active:cursor-grabbing'
            : 'pointer-events-none opacity-85'
        }`}
      />

      {/* Subtle vignette scrim so foreground text stays crystal clear over 3D */}
      {!inspect3DMode && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[1]"
          style={{
            background:
              lightingMode === 'dusk'
                ? 'linear-gradient(180deg, rgba(13,16,22,0.48) 0%, rgba(13,16,22,0.68) 48%, rgba(13,16,22,0.86) 100%)'
                : 'linear-gradient(180deg, rgba(242,238,230,0.48) 0%, rgba(242,238,230,0.72) 48%, rgba(242,238,230,0.88) 100%)',
          }}
        />
      )}

      {/* Fallback when WebGL unavailable */}
      {(webglError || contextLost) && (
        <div
          className="pointer-events-none fixed inset-0 z-[2]"
          style={{ backgroundColor: 'var(--surface-canvas)' }}
        />
      )}

      {/* Top Navigation Bar */}
      <TopBar
        brandName={profile.fullName}
        activePage={activePage}
        activeStation={activeStation}
        scrollProgress={scrollProgress}
        onNavigate={handleNavigate}
      />

      {/* Vertical clickable scroll-position rail on right flank (Home page, desktop) */}
      {!inspect3DMode && activePage === 'home' && (
        <nav
          aria-label="Section scroll guide"
          className="pointer-events-auto fixed top-1/2 right-5 z-20 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
        >
          {SECTION_ORDER.map((sec) => {
            const active = activeStation === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  const el = document.getElementById(sec.id);
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="group flex cursor-pointer items-center gap-2.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brass)]"
              >
                <span
                  className={`font-mono-tabular text-[11px] transition-opacity duration-150 ${
                    active
                      ? 'font-medium text-[var(--accent-brass)] opacity-100'
                      : 'text-muted opacity-65 group-hover:opacity-100'
                  }`}
                >
                  {sec.label}
                </span>
                <span
                  aria-hidden="true"
                  className="block rounded-full transition-all duration-200"
                  style={{
                    width: active ? '22px' : '8px',
                    height: '2px',
                    backgroundColor: active ? 'var(--accent-brass)' : 'var(--border-hairline)',
                  }}
                />
              </button>
            );
          })}
        </nav>
      )}

      {/* Compact bottom-right floating controls */}
      <div className="pointer-events-auto fixed right-5 bottom-5 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setLightingMode((m) => (m === 'dusk' ? 'gallery' : 'dusk'))}
          title={lightingMode === 'dusk' ? 'Switch to Gallery Daylight' : 'Switch to Studio Dusk'}
          className="portfolio-surface flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border px-3 py-2 text-xs font-medium shadow-lg transition-colors hover:border-[var(--accent-brass)] focus-visible:outline-2 focus-visible:outline-[var(--accent-brass)]"
        >
          {lightingMode === 'dusk' ? (
            <>
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Gallery</span>
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dusk</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setInspect3DMode((prev) => {
              const next = !prev;
              if (next) {
                showToast('3D Inspect active — drag to look around');
              }
              return next;
            });
          }}
          className={`flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border px-3 py-2 text-xs font-medium shadow-lg transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-brass)] ${
            inspect3DMode
              ? 'border-[var(--accent-brass)] bg-[var(--accent-brass)] text-[#0d1016]'
              : 'portfolio-surface hover:border-[var(--accent-brass)]'
          }`}
        >
          <Box className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{inspect3DMode ? 'Back to Page' : 'Inspect 3D'}</span>
        </button>

        {!inspect3DMode && scrollProgress > 0.12 && (
          <button
            type="button"
            onClick={handleScrollTop}
            aria-label="Scroll back to top"
            className="portfolio-surface flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border shadow-lg transition-colors hover:border-[var(--accent-brass)] focus-visible:outline-2 focus-visible:outline-[var(--accent-brass)]"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Inspect 3D layer slider (shown only in free 3D inspect mode) */}
      {inspect3DMode && (
        <div className="portfolio-surface pointer-events-auto fixed bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-lg border px-4 py-2 shadow-lg">
          <label className="flex items-center gap-2.5 whitespace-nowrap text-xs text-muted">
            <span>Monolith Layers</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={explodeAmount}
              aria-label="Separate monolith layers"
              onChange={(e) => setExplodeAmount(parseFloat(e.target.value))}
              className="brass-slider w-28"
            />
          </label>
          <span className="hidden text-xs text-muted sm:inline">
            · Click any pavilion for details
          </span>
        </div>
      )}

      {/* Subtle floating cursor hover hint when inspecting 3D directly */}
      {inspect3DMode && hoverHint && (
        <div
          className="portfolio-surface pointer-events-none fixed z-40 max-w-[240px] rounded-lg border px-3 py-2 shadow-lg"
          style={{
            left: Math.min(hoverHint.x + 16, window.innerWidth - 256),
            top: Math.max(hoverHint.y - 12, 76),
          }}
        >
          <p className="font-display text-sm font-semibold leading-tight">
            {hoverHint.label}
          </p>
          {hoverHint.subtitle && (
            <p className="mt-0.5 text-xs text-muted">{hoverHint.subtitle}</p>
          )}
        </div>
      )}

      {/* ================= PAGE CONTENT ================= */}
      <main
        className={`relative z-10 transition-opacity duration-300 ${
          inspect3DMode ? 'pointer-events-none opacity-0' : 'pointer-events-auto opacity-100'
        }`}
      >
        {activePage === 'about' ? (
          /* ================= DEDICATED ABOUT PAGE ================= */
          <AboutPage
            profile={profile}
            copiedKey={copiedKey}
            onCopyText={handleCopyText}
            onNavigate={handleNavigate}
          />
        ) : activePage === 'freelance' ? (
          /* ================= DEDICATED FREELANCE PAGE ================= */
          <FreelancePage
            profile={profile}
            onNavigate={handleNavigate}
          />
        ) : (
          /* ================= HOME PAGE ================= */
          <>
            {/* SECTION 00 — HOME HERO */}
            <section
              id="overview"
              className="mx-auto flex min-h-screen w-full max-w-[1160px] flex-col justify-center px-6 pt-28 pb-16 md:px-10"
            >
              <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
                {/* Left: Intro + Short Summary + Primary Actions */}
                <div className="flex flex-col justify-center lg:col-span-7">
                  <p className="font-mono-tabular text-xs accent-brass">
                    {profile.location}
                    <span aria-hidden="true"> · </span>
                    {profile.availability
                      .replace(/B\.?\s*Tech\s*CS\s*\([^)]*\)\s*[·•-]?\s*/i, '')
                      .trim() || 'Available for work / Open to Projects'}
                  </p>

                  <p className="mt-4 text-sm font-medium tracking-wide text-[var(--text-secondary)] md:text-base">
                    Full Stack AI Engineer
                  </p>

                  <h1 className="font-display mt-1 text-[clamp(2.65rem,5.4vw,4.6rem)] leading-[1.03] font-semibold tracking-tight text-balance">
                    {profile.fullName}
                  </h1>

                  <p className="mt-3 text-lg font-medium accent-brass md:text-2xl">
                    <TypewriterText phrases={HOME_TYPEWRITER_PHRASES} />
                  </p>

                  <p className="mt-5 max-w-xl text-sm leading-relaxed text-[var(--text-primary)]/90 md:text-base">
                    {HOME_SUMMARY}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <a
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-5 py-2.5 text-sm font-semibold text-[#0d1016] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brass)]"
                      style={{ backgroundColor: 'var(--accent-brass)' }}
                    >
                      <Linkedin className="h-4 w-4" aria-hidden="true" />
                      <span>Connect on LinkedIn</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={() => handleNavigate('about')}
                      className="portfolio-surface inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border px-5 py-2.5 text-sm font-medium transition-colors hover:border-[var(--accent-brass)] focus-visible:outline-2 focus-visible:outline-[var(--accent-brass)]"
                    >
                      <span>About Me</span>
                      <ArrowRight className="h-4 w-4 accent-brass" aria-hidden="true" />
                    </button>

                    <a
                      href={profile.resumeUrl}
                      download="Cheshta_Patidar_Resume.pdf"
                      className="portfolio-surface inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md border px-5 py-2.5 text-sm font-medium transition-colors hover:border-[var(--accent-brass)] focus-visible:outline-2 focus-visible:outline-[var(--accent-brass)]"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>Resume PDF</span>
                    </a>
                  </div>
                </div>

                {/* Right: Profile Photo */}
                <div className="mx-auto w-full max-w-sm lg:col-span-5 lg:max-w-none">
                  <div className="portfolio-surface flex h-full flex-col justify-center rounded-2xl border p-4 shadow-xl">
                    <div className="overflow-hidden rounded-xl border border-hairline">
                      <ProfilePortrait
                        src={profile.avatarUrl}
                        alt={profile.fullName}
                        initials={profile.initials}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-14 flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => handleNavigate('experience')}
                  className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-muted transition-colors hover:text-[var(--text-primary)]"
                >
                  <span>Scroll down to explore</span>
                  <ArrowDown className="h-3.5 w-3.5 accent-brass" aria-hidden="true" />
                </button>
              </div>
            </section>

            {/* SECTION 01 — EXPERIENCE */}
            <section
              id="experience"
              className="mx-auto w-full max-w-[1160px] scroll-mt-20 px-6 py-24 md:px-10"
            >
              <div className="mb-10 max-w-2xl">
                <h2 className="font-display text-[clamp(1.85rem,3.4vw,2.75rem)] leading-tight font-semibold tracking-tight text-balance">
                  Professional Journey
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted md:text-base">
                  Full-stack software development and hands-on internships spanning web applications, REST APIs, Git workflows, and cybersecurity training.
                </p>
              </div>

              <div className="space-y-6">
                {profile.experience.map((item) => (
                  <article
                    key={item.id}
                    className="portfolio-surface rounded-2xl border p-7 shadow-xl transition-colors duration-200 hover:border-[var(--accent-brass)]/70 md:p-9"
                  >
                    <div
                      className="flex flex-col justify-between gap-3 border-b pb-6 md:flex-row md:items-start md:gap-6"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      <div className="min-w-0">
                        <h3 className="font-display text-2xl font-semibold leading-snug md:text-3xl">
                          {item.role}
                        </h3>
                        <p className="mt-1.5 text-sm font-medium md:text-base">
                          <span className="accent-brass">{item.company}</span>
                          <span aria-hidden="true" className="text-muted"> · </span>
                          <span className="text-muted">{item.location}</span>
                        </p>
                      </div>

                      <p className="shrink-0 whitespace-nowrap font-mono-tabular text-xs font-medium accent-brass md:pt-1.5 md:text-right">
                        {item.period}
                      </p>
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
                      <div className="space-y-3 lg:col-span-5">
                        <p className="text-sm leading-relaxed text-muted">{item.summary}</p>
                        <p className="text-sm font-medium">{item.impact}</p>
                      </div>

                      <ul className="space-y-3 text-sm leading-relaxed text-muted lg:col-span-7">
                        {item.highlights.map((hl, idx) => (
                          <li key={idx} className="flex gap-3">
                            <span aria-hidden="true" className="accent-brass shrink-0">
                              —
                            </span>
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {item.technologies && item.technologies.length > 0 && (
                      <div
                        className="mt-6 border-t pt-5"
                        style={{ borderColor: 'var(--border-hairline)' }}
                      >
                        <p className="font-mono-tabular text-xs font-medium accent-brass">
                          Technologies
                        </p>
                        <p className="mt-1.5 font-mono-tabular text-xs leading-relaxed text-[var(--text-primary)]/90">
                          {item.technologies.join(' · ')}
                        </p>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>

            {/* SECTION 02 — FEATURED PROJECTS */}
            <section
              id="projects"
              className="mx-auto w-full max-w-[1160px] scroll-mt-20 px-6 py-24 md:px-10"
            >
              <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <h2 className="font-display text-[clamp(1.85rem,3.4vw,2.75rem)] leading-tight font-semibold tracking-tight text-balance">
                    Featured Projects
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted md:text-base">
                    Full-stack web and machine learning applications built with clean component design and structured data pipelines.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleNavigate('freelance')}
                  className="shrink-0 cursor-pointer whitespace-nowrap text-xs font-semibold accent-brass underline underline-offset-4 hover:opacity-80"
                >
                  Open Freelance page
                </button>
              </div>

              <div className="grid grid-cols-1 items-stretch gap-8 md:grid-cols-2">
                {profile.projects.map((project, idx) => (
                  <article
                    key={project.id}
                    onClick={() =>
                      setSelection({
                        station: 'projects',
                        subId: project.id,
                        label: project.title,
                        subtitle: `${project.category} · ${project.year}`,
                      })
                    }
                    className="portfolio-surface group flex cursor-pointer flex-col overflow-hidden rounded-2xl border p-6 shadow-xl transition-colors duration-200 hover:border-[var(--accent-brass)]"
                  >
                    <div className="overflow-hidden rounded-xl border border-hairline">
                      <MediaCardImage
                        src={project.imageUrl}
                        alt={project.title}
                        title={project.title}
                        aspectClass="aspect-[4/3]"
                      />
                    </div>

                    <div className="mt-5 flex flex-1 flex-col">
                      <p className="font-mono-tabular text-xs text-muted">
                        {String(idx + 1).padStart(2, '0')}
                        <span aria-hidden="true"> · </span>
                        {project.category}
                        <span aria-hidden="true"> · </span>
                        {project.year}
                      </p>

                      <h3 className="font-display mt-2 text-2xl font-semibold leading-snug">
                        {project.title}
                      </h3>

                      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">
                        {project.summary}
                      </p>

                      <p className="mt-4 text-xs font-medium">{project.outcome}</p>

                      <p className="mt-2 font-mono-tabular text-xs text-muted">
                        {project.stack.join(' · ')}
                      </p>

                      <div
                        className="mt-5 flex items-center justify-between border-t pt-4"
                        style={{ borderColor: 'var(--border-hairline)' }}
                      >
                        <span className="text-xs font-semibold accent-brass underline underline-offset-4">
                          Inspect Project
                        </span>
                        <a
                          href={project.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-[var(--text-primary)]"
                        >
                          <span>Source</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* INTERACTIVE SYSTEM ARCHITECTURE EXPLORER */}
            <ArchitectureExplorer />

            {/* SECTION 03 — SKILLS, MODERN STACK & CERTIFICATIONS */}
            <section
              id="skills"
              className="mx-auto w-full max-w-[1160px] scroll-mt-20 px-6 py-24 md:px-10"
            >
              <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <h2 className="font-display text-[clamp(1.85rem,3.4vw,2.75rem)] leading-tight font-semibold tracking-tight text-balance">
                    Skills & Stack
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted md:text-base">
                    Core resume technologies complemented by modern cloud, DevOps, and AI engineering tools for today's hiring market.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleNavigate('about')}
                  className="shrink-0 cursor-pointer whitespace-nowrap text-xs font-semibold accent-brass underline underline-offset-4 hover:opacity-80"
                >
                  Read full About page
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {profile.skillGroups.map((group, idx) => (
                  <section
                    key={group.id}
                    className="portfolio-surface rounded-2xl border p-7 shadow-xl"
                  >
                    <div
                      className="flex items-baseline justify-between gap-4 border-b pb-4"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      <h3 className="font-display text-lg font-semibold leading-snug">
                        {String(idx + 1).padStart(2, '0')}. {group.discipline}
                      </h3>
                      <span className="shrink-0 whitespace-nowrap font-mono-tabular text-xs text-muted">
                        {group.level}
                      </span>
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-muted">
                      {group.skills.join(' · ')}
                    </p>
                  </section>
                ))}
              </div>

              {/* Certifications from Resume */}
              <div className="mt-16">
                <h3 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
                  Certifications
                </h3>
                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                  {profile.certifications.map((cert, idx) => (
                    <article
                      key={cert.id}
                      className="portfolio-surface rounded-2xl border p-7 shadow-xl"
                    >
                      <p className="font-mono-tabular text-xs accent-brass">
                        {String(idx + 1).padStart(2, '0')}
                        <span aria-hidden="true"> · </span>
                        {cert.date}
                      </p>
                      <h4 className="font-display mt-2 text-xl font-semibold leading-snug">
                        {cert.title}
                      </h4>
                      <p className="mt-1.5 text-sm text-muted">{cert.issuer}</p>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            {/* SECTION 04 — EDUCATION & CONNECT */}
            <section
              id="connect"
              className="mx-auto w-full max-w-[1160px] scroll-mt-20 px-6 pt-24 pb-16 md:px-10"
            >
              <div className="mb-10 max-w-2xl">
                <h2 className="font-display text-[clamp(1.85rem,3.4vw,2.75rem)] leading-tight font-semibold tracking-tight text-balance">
                  Education & Connect
                </h2>
              </div>

              <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
                <div className="portfolio-surface flex flex-col justify-between rounded-2xl border p-7 shadow-xl lg:col-span-6">
                  <div>
                    <p className="text-xs font-semibold text-muted">Education</p>
                    {profile.education.map((edu) => (
                      <div key={edu.id} className="mt-4 space-y-2">
                        <p className="font-mono-tabular text-xs accent-brass">{edu.period}</p>
                        <h3 className="font-display text-2xl font-semibold leading-snug">
                          {edu.degree}
                        </h3>
                        <p className="text-sm font-medium">{edu.institution}</p>
                        {edu.detail && (
                          <p className="text-sm leading-relaxed text-muted">{edu.detail}</p>
                        )}
                      </div>
                    ))}
                  </div>

                  <div
                    className="mt-8 flex flex-wrap gap-3 border-t pt-5"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyText(
                          `${profile.fullName} — ${profile.headline}\nLinkedIn: ${profile.linkedinUrl}\nEmail: ${profile.email}`,
                          'LinkedIn intro copied',
                          'intro',
                        )
                      }
                      className="inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border px-4 py-2 text-xs font-medium transition-colors hover:border-[var(--accent-brass)]"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      {copiedKey === 'intro' ? (
                        <Check className="h-3.5 w-3.5 accent-brass" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>Copy Intro</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadJson}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border px-4 py-2 text-xs font-medium transition-colors hover:border-[var(--accent-brass)]"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Export JSON</span>
                    </button>
                  </div>
                </div>

                <div className="portfolio-surface rounded-2xl border p-7 shadow-xl lg:col-span-6">
                  <p className="text-xs font-semibold text-muted">Direct Channels</p>
                  <div className="mt-4 divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
                    <a
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between py-4 text-sm font-medium transition-colors hover:text-[var(--accent-brass)]"
                    >
                      <span className="flex items-center gap-3">
                        <Linkedin className="h-4 w-4 accent-brass" aria-hidden="true" />
                        <span>LinkedIn Profile</span>
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-muted" aria-hidden="true" />
                    </a>

                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between py-4 text-sm font-medium transition-colors hover:text-[var(--accent-brass)]"
                    >
                      <span className="flex items-center gap-3">
                        <Github className="h-4 w-4 accent-brass" aria-hidden="true" />
                        <span>GitHub</span>
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-muted" aria-hidden="true" />
                    </a>

                    <a
                      href={profile.resumeUrl}
                      download="Cheshta_Patidar_Resume.pdf"
                      className="flex items-center justify-between py-4 text-sm font-medium transition-colors hover:text-[var(--accent-brass)]"
                    >
                      <span className="flex items-center gap-3">
                        <Download className="h-4 w-4 accent-brass" aria-hidden="true" />
                        <span>Download Resume (PDF)</span>
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-muted" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={() => handleCopyText(profile.phone, 'Phone number copied', 'phone')}
                      className="flex w-full cursor-pointer items-center justify-between py-4 text-left text-sm font-medium transition-colors hover:text-[var(--accent-brass)]"
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <Phone className="h-4 w-4 shrink-0 accent-brass" aria-hidden="true" />
                        <span className="truncate font-mono-tabular">{profile.phone}</span>
                      </span>
                      {copiedKey === 'phone' ? (
                        <Check className="h-4 w-4 shrink-0 accent-brass" aria-hidden="true" />
                      ) : (
                        <Copy className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyText(profile.email, 'Email copied', 'email')}
                      className="flex w-full cursor-pointer items-center justify-between py-4 text-left text-sm font-medium transition-colors hover:text-[var(--accent-brass)]"
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <Mail className="h-4 w-4 shrink-0 accent-brass" aria-hidden="true" />
                        <span className="truncate">{profile.email}</span>
                      </span>
                      {copiedKey === 'email' ? (
                        <Check className="h-4 w-4 shrink-0 accent-brass" aria-hidden="true" />
                      ) : (
                        <Copy className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <footer
                className="mt-20 flex flex-col items-start justify-between gap-4 border-t pt-8 pb-10 text-xs text-muted sm:flex-row sm:items-center"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <p>© {new Date().getFullYear()} {profile.fullName}</p>
                <div className="flex flex-wrap items-center gap-6">
                  <button
                    type="button"
                    onClick={() => handleNavigate('about')}
                    className="cursor-pointer whitespace-nowrap hover:text-[var(--text-primary)]"
                  >
                    About Page
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigate('freelance')}
                    className="cursor-pointer whitespace-nowrap hover:text-[var(--text-primary)]"
                  >
                    Freelance
                  </button>
                  <button
                    type="button"
                    onClick={handleScrollTop}
                    className="cursor-pointer whitespace-nowrap hover:text-[var(--text-primary)]"
                  >
                    Back to Top
                  </button>
                </div>
              </footer>
            </section>
          </>
        )}
      </main>

      {/* Detail Inspector Drawer */}
      <InspectorDrawer
        profile={profile}
        selection={selection}
        onClose={() => setSelection(null)}
        onCopyText={(text, label) => handleCopyText(text, label)}
      />

      {/* Non-blocking subtle toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="portfolio-elevated pointer-events-none fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-md border px-4 py-2 text-xs font-medium shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
