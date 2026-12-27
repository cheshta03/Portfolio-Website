import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  MessageCircle,
} from 'lucide-react';
import type { PortfolioProfile } from '../types/portfolio';
import type { NavItemId } from './TopBar';

interface FreelancePageProps {
  profile: PortfolioProfile;
  onNavigate: (target: NavItemId) => void;
}

const SERVICES = [
  {
    index: '01',
    title: 'RAG & AI Chatbot Systems',
    detail: 'Multi-tenant retrieval pipelines, vector search, and grounded LLM assistants.',
  },
  {
    index: '02',
    title: 'Full-Stack Web Applications',
    detail: 'End-to-end interfaces and backends using React.js, FastAPI, Node.js, and Java.',
  },
  {
    index: '03',
    title: 'REST API Architecture',
    detail: 'Structured, documented endpoints with authentication, validation, and scaling in mind.',
  },
  {
    index: '04',
    title: 'Real-time Dashboards',
    detail: 'Live WebSocket interfaces for streaming metrics, monitoring, and collaborative workflows.',
  },
];

const ENGAGEMENT_MODELS = [
  {
    id: 'project-based',
    title: 'Project-Based',
    description: 'Fixed scope, fixed price',
  },
  {
    id: 'contract',
    title: 'Contract',
    description: 'Ongoing monthly retainer',
  },
  {
    id: 'consultation',
    title: 'Consultation',
    description: '1-on-1 sessions & code review',
  },
];

export function FreelancePage({
  profile,
  onNavigate,
}: FreelancePageProps) {
  const [selectedService, setSelectedService] = useState<string>(SERVICES[0].title);
  const [selectedModel, setSelectedModel] = useState<string>(ENGAGEMENT_MODELS[0].title);

  const sanitizedPhone = useMemo(() => profile.phone.replace(/\D/g, ''), [profile.phone]);

  const inquirySummary = useMemo(
    () =>
      `Hi ${profile.fullName.split(' ')[0]}, I'd like to discuss a ${selectedModel.toLowerCase()} engagement for ${selectedService}.`,
    [profile.fullName, selectedModel, selectedService],
  );

  const mailtoUrl = useMemo(() => {
    const subject = encodeURIComponent(`Freelance Inquiry — ${selectedService} (${selectedModel})`);
    const body = encodeURIComponent(`${inquirySummary}\n\nProject overview:\n`);
    return `mailto:${profile.email}?subject=${subject}&body=${body}`;
  }, [inquirySummary, profile.email, selectedModel, selectedService]);

  const whatsappUrl = useMemo(() => {
    const text = encodeURIComponent(inquirySummary);
    return `https://wa.me/${sanitizedPhone}?text=${text}`;
  }, [inquirySummary, sanitizedPhone]);

  return (
    <div className="mx-auto w-full max-w-[1160px] px-6 pt-28 pb-16 md:px-10">
      {/* Back navigation */}
      <button
        type="button"
        onClick={() => onNavigate('projects')}
        className="mb-8 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-muted transition-colors hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5 accent-brass" aria-hidden="true" />
        <span>Back to Projects</span>
      </button>

      {/* Freelance Hero */}
      <section className="max-w-3xl">
        <p className="font-mono-tabular text-xs accent-brass">
          Available for Freelance Work
          <span aria-hidden="true"> · </span>
          {profile.location}
        </p>

        <h1 className="font-display mt-3 text-[clamp(2.85rem,6.5vw,5.2rem)] leading-[0.98] font-semibold tracking-tight text-balance">
          Let&apos;s Build
          <br />
          <span className="accent-brass">Something.</span>
        </h1>

        <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted md:text-base">
          Select a focus area and collaboration style below to pre-fill your project inquiry via email or WhatsApp.
        </p>
      </section>

      {/* Main 2-Column Freelance Details (matching screenshot content in site theme) */}
      <section className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: What I Build */}
        <div className="lg:col-span-6">
          <h2 className="font-mono-tabular mb-5 text-xs font-semibold tracking-wide text-[var(--text-primary)]">
            What I Build
          </h2>

          <div className="space-y-3.5">
            {SERVICES.map((service) => {
              const active = selectedService === service.title;
              return (
                <button
                  key={service.index}
                  type="button"
                  onClick={() => setSelectedService(service.title)}
                  aria-pressed={active}
                  className={`portfolio-surface flex w-full cursor-pointer items-start gap-5 rounded-xl border px-6 py-5 text-left shadow-lg transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brass)] ${
                    active
                      ? 'border-[var(--accent-brass)]'
                      : 'hover:border-[var(--accent-brass)]/70'
                  }`}
                >
                  <span
                    className={`font-mono-tabular mt-0.5 shrink-0 text-xs font-semibold ${
                      active ? 'accent-brass' : 'text-muted'
                    }`}
                  >
                    {service.index}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-display text-lg font-medium leading-snug">
                        {service.title}
                      </span>
                      {active && (
                        <span className="font-mono-tabular shrink-0 text-[11px] font-medium accent-brass">
                          Selected
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      {service.detail}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: How We Work */}
        <div className="lg:col-span-6">
          <h2 className="font-mono-tabular mb-5 text-xs font-semibold tracking-wide text-[var(--text-primary)]">
            How We Work
          </h2>

          <div className="space-y-3.5">
            {ENGAGEMENT_MODELS.map((model) => {
              const active = selectedModel === model.title;
              return (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => setSelectedModel(model.title)}
                  aria-pressed={active}
                  className={`portfolio-surface flex w-full cursor-pointer flex-col rounded-xl border px-6 py-6 text-left shadow-lg transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brass)] ${
                    active
                      ? 'border-[var(--accent-brass)]'
                      : 'hover:border-[var(--accent-brass)]/70'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-3">
                    <span className="font-display text-lg font-semibold leading-snug">
                      {model.title}
                    </span>
                    {active && (
                      <span className="font-mono-tabular shrink-0 text-[11px] font-medium accent-brass">
                        Selected
                      </span>
                    )}
                  </div>
                  <span className="mt-1.5 text-sm text-muted">{model.description}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTAs */}
      <section
        className="mt-14 flex flex-col justify-between gap-6 border-t pt-8 sm:flex-row sm:items-center"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex flex-wrap items-center gap-4">
          <a
            href={mailtoUrl}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-6 py-3 text-sm font-semibold text-[#0d1016] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brass)]"
            style={{ backgroundColor: 'var(--accent-brass)' }}
          >
            <span>Start a Project</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="portfolio-surface inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md border px-6 py-3 text-sm font-medium transition-colors hover:border-[var(--accent-brass)] focus-visible:outline-2 focus-visible:outline-[var(--accent-brass)]"
          >
            <MessageCircle className="h-4 w-4 accent-brass" aria-hidden="true" />
            <span>Message on WhatsApp</span>
            <ArrowUpRight className="h-4 w-4 text-muted" aria-hidden="true" />
          </a>
        </div>

        <p className="font-mono-tabular text-xs text-muted">
          {selectedService}
          <span aria-hidden="true"> · </span>
          {selectedModel}
        </p>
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
            onClick={() => onNavigate('about')}
            className="cursor-pointer whitespace-nowrap hover:text-[var(--text-primary)]"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="cursor-pointer whitespace-nowrap hover:text-[var(--text-primary)]"
          >
            Projects
          </button>
        </div>
      </footer>
    </div>
  );
}
