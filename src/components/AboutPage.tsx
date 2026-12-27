import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Linkedin,
  Mail,
  Phone,
} from 'lucide-react';
import type { PortfolioProfile } from '../types/portfolio';
import type { NavItemId } from './TopBar';

interface AboutPageProps {
  profile: PortfolioProfile;
  copiedKey: string | null;
  onCopyText: (text: string, label: string, key?: string) => void;
  onNavigate: (target: NavItemId) => void;
}

const MODERN_JOB_STACK = [
  {
    index: '01',
    title: 'Generative AI & Agentic Engineering',
    note: 'High hiring priority',
    description:
      'Production AI integration patterns that extend full-stack web apps with reasoning, search, and workflow automation.',
    technologies: [
      'OpenAI & Gemini APIs',
      'LangChain',
      'RAG Pipelines',
      'Vector DBs (Pinecone / pgvector)',
      'Prompt Engineering',
      'AI Agents / MCP',
    ],
  },
  {
    index: '02',
    title: 'Cloud, Containers & DevOps',
    note: 'Deployment readiness',
    description:
      'Reproducible containerized applications, automated CI/CD pipelines, and scalable cloud runtime infrastructure.',
    technologies: [
      'Docker & Docker Compose',
      'Kubernetes (Basics)',
      'GitHub Actions (CI/CD)',
      'AWS (EC2, S3, Lambda)',
      'Linux',
      'Nginx',
    ],
  },
  {
    index: '03',
    title: 'Modern Full-Stack Web',
    note: 'Core product engineering',
    description:
      'End-to-end strongly typed web systems combining fast server rendering, relational/NoSQL data, and caching.',
    technologies: [
      'Next.js (App Router)',
      'TypeScript',
      'React 19',
      'Node.js & Express',
      'PostgreSQL',
      'Redis',
      'GraphQL',
      'Prisma',
    ],
  },
  {
    index: '04',
    title: 'Security, Auth & Quality',
    note: 'Production standards',
    description:
      'Secure authentication, cybersecurity fundamentals, automated end-to-end testing, and measurable performance.',
    technologies: [
      'JWT & OAuth 2.0',
      'Network Security Fundamentals',
      'Playwright / Vitest',
      'Postman & OpenAPI',
      'Core Web Vitals',
    ],
  },
];

export function AboutPage({
  profile,
  copiedKey,
  onCopyText,
  onNavigate,
}: AboutPageProps) {
  return (
    <div className="mx-auto w-full max-w-[1160px] px-6 pt-28 pb-16 md:px-10">
      {/* Back to Home link */}
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="mb-8 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-muted transition-colors hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5 accent-brass" aria-hidden="true" />
        <span>Back to Home</span>
      </button>

      {/* Section 01: Full Summary (Left) + Square 2x2 Metrics Box (Right) */}
      <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        {/* Left: Full About Summary */}
        <div className="portfolio-surface flex h-full flex-col justify-between rounded-2xl border p-8 shadow-xl md:p-10 lg:col-span-7">
          <div>
            <p className="font-mono-tabular text-xs accent-brass">
              About Me
              <span aria-hidden="true"> · </span>
              {profile.location}
            </p>
            <h1 className="font-display mt-2 text-[clamp(2rem,3.8vw,3rem)] leading-[1.08] font-semibold tracking-tight text-balance">
              Engineering scalable web apps & intelligent systems
            </h1>

            <p className="mt-5 text-base leading-relaxed text-[var(--text-primary)]/90">
              {profile.summary}
            </p>
          </div>

          <div className="mt-8 space-y-5">
            <div className="flex flex-wrap items-center gap-4">
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-5 py-2.5 text-sm font-semibold text-[#0d1016] transition-opacity hover:opacity-90"
                style={{ backgroundColor: 'var(--accent-brass)' }}
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
                <span>LinkedIn Profile</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href={profile.resumeUrl}
                download="Cheshta_Patidar_Resume.pdf"
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md border px-5 py-2.5 text-sm font-medium transition-colors hover:border-[var(--accent-brass)]"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Resume</span>
              </a>

              <button
                type="button"
                onClick={() =>
                  onCopyText(
                    `${profile.fullName} — ${profile.headline}\n${profile.summary}`,
                    'Bio summary copied',
                    'about-bio',
                  )
                }
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap text-xs font-medium text-muted underline decoration-[var(--border-hairline)] underline-offset-4 transition-colors hover:text-[var(--text-primary)]"
              >
                {copiedKey === 'about-bio' ? (
                  <Check className="h-3.5 w-3.5 accent-brass" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>Copy Bio</span>
              </button>
            </div>

            <div
              className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t pt-4"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <button
                type="button"
                onClick={() => onCopyText(profile.email, 'Email copied', 'about-email')}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-[var(--text-primary)]"
              >
                {copiedKey === 'about-email' ? (
                  <Check className="h-3.5 w-3.5 accent-brass" aria-hidden="true" />
                ) : (
                  <Mail className="h-3.5 w-3.5 accent-brass" aria-hidden="true" />
                )}
                <span>{profile.email}</span>
              </button>

              <button
                type="button"
                onClick={() => onCopyText(profile.phone, 'Phone copied', 'about-phone')}
                className="inline-flex cursor-pointer items-center gap-1.5 font-mono-tabular text-xs font-medium text-muted transition-colors hover:text-[var(--text-primary)]"
              >
                {copiedKey === 'about-phone' ? (
                  <Check className="h-3.5 w-3.5 accent-brass" aria-hidden="true" />
                ) : (
                  <Phone className="h-3.5 w-3.5 accent-brass" aria-hidden="true" />
                )}
                <span>{profile.phone}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Square 2x2 Metrics Box */}
        <div className="mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none">
          <div className="portfolio-surface grid aspect-square w-full grid-cols-2 grid-rows-2 overflow-hidden rounded-2xl border shadow-xl">
            {profile.metrics.slice(0, 4).map((metric, idx) => (
              <div
                key={metric.label}
                className={`flex flex-col items-center justify-center p-6 text-center ${
                  idx % 2 === 0 ? 'border-r' : ''
                } ${idx < 2 ? 'border-b' : ''}`}
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <div className="font-mono-tabular text-3xl font-semibold tracking-tight accent-brass sm:text-4xl">
                  {metric.value}
                </div>
                <div className="mt-2 text-xs font-medium text-muted sm:text-sm">
                  {metric.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Education Card directly below Summary & Square Metrics */}
      <section className="portfolio-surface mt-8 rounded-2xl border p-8 shadow-xl">
        <p className="font-mono-tabular text-xs accent-brass">Education</p>
        {profile.education.map((edu) => (
          <div key={edu.id} className="mt-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
            <div>
              <h2 className="font-display text-xl font-semibold md:text-2xl">{edu.degree}</h2>
              <p className="mt-1 text-sm font-medium accent-brass">{edu.institution}</p>
            </div>
            <div className="sm:text-right">
              <p className="font-mono-tabular text-xs text-muted">{edu.period}</p>
              {edu.detail && (
                <p className="mt-1 font-mono-tabular text-xs text-muted">{edu.detail}</p>
              )}
            </div>
          </div>
        ))}
      </section>

      {/* Section 02: Today's Job-Market Technologies (2026 Industry Stack) */}
      <section className="mt-24">
        <div className="mb-10 max-w-2xl">
          <h2 className="font-display text-[clamp(1.85rem,3.4vw,2.75rem)] leading-tight font-semibold tracking-tight text-balance">
            Modern Technologies for Today's Job Market
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-muted md:text-base">
            Curated additions complementing my core MERN, Java, Python, and ML foundation to match what engineering teams actively hire for today.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {MODERN_JOB_STACK.map((group) => (
            <article
              key={group.index}
              className="portfolio-surface rounded-2xl border p-7 shadow-xl"
            >
              <div
                className="flex items-baseline justify-between gap-4 border-b pb-4"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <h3 className="font-display text-xl font-semibold leading-snug">
                  {group.index}. {group.title}
                </h3>
                <span className="shrink-0 whitespace-nowrap font-mono-tabular text-xs accent-brass">
                  {group.note}
                </span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted">{group.description}</p>
              <p className="mt-4 font-mono-tabular text-xs leading-relaxed text-[var(--text-primary)]">
                {group.technologies.join(' · ')}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Section 03: Certifications */}
      <section className="mt-24">
        <div className="mb-8 max-w-2xl">
          <h2 className="font-display text-[clamp(1.85rem,3.4vw,2.6rem)] leading-tight font-semibold tracking-tight">
            Certifications
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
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
              <h3 className="font-display mt-2 text-xl font-semibold leading-snug">
                {cert.title}
              </h3>
              <p className="mt-1.5 text-sm text-muted">{cert.issuer}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Quiet Footer */}
      <footer
        className="mt-20 flex flex-col items-start justify-between gap-4 border-t pt-8 pb-8 text-xs text-muted sm:flex-row sm:items-center"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <p>© {new Date().getFullYear()} {profile.fullName}</p>
        <div className="flex flex-wrap items-center gap-6">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="cursor-pointer whitespace-nowrap hover:text-[var(--text-primary)]"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => onNavigate('experience')}
            className="cursor-pointer whitespace-nowrap hover:text-[var(--text-primary)]"
          >
            Experience
          </button>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="cursor-pointer whitespace-nowrap hover:text-[var(--text-primary)]"
          >
            Projects
          </button>
          <button
            type="button"
            onClick={() => onNavigate('freelance')}
            className="cursor-pointer whitespace-nowrap hover:text-[var(--text-primary)]"
          >
            Freelance
          </button>
        </div>
      </footer>
    </div>
  );
}
