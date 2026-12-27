import type { PageRoute, StationId } from '../types/portfolio';

export type NavItemId =
  | 'home'
  | 'about'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'freelance'
  | 'connect';

interface TopBarProps {
  brandName: string;
  activePage: PageRoute;
  activeStation: StationId;
  scrollProgress?: number;
  onNavigate: (target: NavItemId) => void;
}

const NAV_ITEMS: Array<{ id: NavItemId; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'freelance', label: 'Freelance' },
  { id: 'connect', label: 'Connect' },
];

export function TopBar({
  brandName,
  activePage,
  activeStation,
  scrollProgress = 0,
  onNavigate,
}: TopBarProps) {
  const isItemActive = (id: NavItemId) => {
    if (activePage === 'about') return id === 'about';
    if (activePage === 'freelance') return id === 'freelance';
    if (id === 'about' || id === 'freelance') return false;
    if (id === 'home') return activeStation === 'overview';
    return activeStation === id;
  };

  return (
    <header
      className="pointer-events-auto fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between gap-4 border-b px-6 transition-colors duration-200 md:px-6 lg:gap-8 lg:px-10"
      style={{
        backgroundColor: 'var(--surface-panel)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      {/* Zone 1: Single-line Brand wordmark */}
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="font-display shrink-0 cursor-pointer whitespace-nowrap text-lg font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-brass)]"
      >
        {brandName}
      </button>

      {/* Zone 2: Concise single-line text nav links */}
      <nav
        aria-label="Portfolio navigation"
        className="hidden items-center gap-4 md:flex lg:gap-6"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = isItemActive(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative shrink-0 cursor-pointer whitespace-nowrap py-1 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-brass)] lg:text-sm ${
                isActive
                  ? 'text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item.label}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-0.5 h-[1.5px]"
                  style={{ backgroundColor: 'var(--accent-brass)' }}
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Subtle brass scroll progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-16 h-[2px] origin-left transition-transform duration-75 ease-out"
        style={{
          backgroundColor: 'var(--accent-brass)',
          transform: `scaleX(${Math.min(Math.max(scrollProgress, 0), 1)})`,
        }}
      />
    </header>
  );
}
