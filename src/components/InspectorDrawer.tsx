import { useState } from 'react';
import {
  X,
  ArrowUpRight,
  Copy,
  Check,
  Mail,
  Linkedin,
  Github,
  Phone,
  Download,
} from 'lucide-react';
import type { PortfolioProfile, SceneSelection } from '../types/portfolio';

interface InspectorDrawerProps {
  profile: PortfolioProfile;
  selection: SceneSelection | null;
  onClose: () => void;
  onCopyText: (text: string, label: string) => void;
}

function ImageWithFallback({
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

export function InspectorDrawer({
  profile,
  selection,
  onClose,
  onCopyText,
}: InspectorDrawerProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!selection) return null;

  const handleCopy = (value: string, label: string, key: string) => {
    onCopyText(value, label);
    setCopiedId(key);
    window.setTimeout(() => setCopiedId((prev) => (prev === key ? null : prev)), 1800);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(profile, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${profile.fullName.toLowerCase().replace(/\s+/g, '-')}-portfolio.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const focusedProject =
    selection.station === 'projects' && selection.subId
      ? profile.projects.find((p) => p.id === selection.subId)
      : undefined;

  const orderedProjects = focusedProject
    ? [focusedProject, ...profile.projects.filter((p) => p.id !== focusedProject.id)]
    : profile.projects;

  const focusedExp =
    selection.station === 'experience' && selection.subId
      ? profile.experience.find((e) => e.id === selection.subId)
      : undefined;

  const orderedExperience = focusedExp
    ? [focusedExp, ...profile.experience.filter((e) => e.id !== focusedExp.id)]
    : profile.experience;

  return (
    <aside
      aria-label="Portfolio detail inspector"
      className="portfolio-surface pointer-events-auto fixed top-16 right-0 bottom-0 z-25 flex w-full max-w-[440px] flex-col border-l shadow-2xl transition-transform duration-250 ease-out"
    >
      {/* Panel header */}
      <div
        className="flex shrink-0 items-start justify-between gap-4 border-b px-6 py-5"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <div className="min-w-0">
          <h2 className="font-display text-2xl leading-tight font-semibold tracking-tight text-balance">
            {selection.station === 'overview' && profile.fullName}
            {selection.station === 'experience' && 'Professional Journey'}
            {selection.station === 'projects' && 'Featured Projects'}
            {selection.station === 'skills' && 'Skills & Disciplines'}
            {selection.station === 'connect' && 'Education & Connect'}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close panel"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-brass)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-brass)]"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Scrollable body */}
      <div className="thin-scroll flex-1 overflow-y-auto px-6 py-6 pb-28">
        {selection.station === 'overview' && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-hairline">
                <ImageWithFallback
                  src={profile.avatarUrl}
                  alt={profile.fullName}
                  title={profile.initials}
                  aspectClass="h-full"
                />
              </div>
              <div className="min-w-0">
                <p className="text-sm leading-snug font-semibold">{profile.headline}</p>
                <p className="mt-1.5 text-xs text-muted">
                  {profile.location}
                  <span aria-hidden="true"> · </span>
                  {profile.availability}
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-muted">{profile.summary}</p>

            {/* Clean unboxed metrics strip */}
            <div
              className="grid grid-cols-2 gap-x-6 gap-y-4 border-y py-4"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              {profile.metrics.map((metric) => (
                <div key={metric.label}>
                  <div className="font-mono-tabular text-xl font-medium tracking-tight">
                    {metric.value}
                  </div>
                  <div className="mt-0.5 text-xs text-muted">{metric.label}</div>
                </div>
              ))}
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-medium text-muted">Direct Links</p>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-xs font-semibold text-[#0d1016] transition-opacity hover:opacity-90"
                  style={{ backgroundColor: 'var(--accent-brass)' }}
                >
                  <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => handleCopy(profile.email, 'Email copied', 'email-overview')}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border px-3.5 py-2 text-xs font-medium transition-colors hover:border-[var(--accent-brass)]"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  {copiedId === 'email-overview' ? (
                    <Check className="h-3.5 w-3.5 accent-brass" aria-hidden="true" />
                  ) : (
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>Copy Email</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {selection.station === 'experience' && (
          <div className="divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
            {orderedExperience.map((item, idx) => (
              <article
                key={item.id}
                className={`${idx === 0 ? 'pb-6' : 'py-6'} space-y-3`}
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-semibold leading-snug">
                      {item.role}
                    </h3>
                    <p className="text-sm font-medium accent-brass">
                      {item.company}
                      <span aria-hidden="true" className="text-muted"> · </span>
                      <span className="text-xs font-normal text-muted">{item.location}</span>
                    </p>
                  </div>
                  <span className="shrink-0 whitespace-nowrap pt-1 font-mono-tabular text-[11px] accent-brass">
                    {item.period}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-muted">{item.summary}</p>
                <p className="text-xs font-medium text-[var(--text-primary)]">
                  Key outcome: {item.impact}
                </p>
                <ul className="space-y-1.5 pt-1 text-xs leading-relaxed text-muted">
                  {item.highlights.map((hl, hi) => (
                    <li key={hi} className="flex gap-2">
                      <span aria-hidden="true" className="accent-brass">
                        —
                      </span>
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
                {item.technologies && item.technologies.length > 0 && (
                  <p className="font-mono-tabular text-[11px] leading-relaxed accent-brass">
                    {item.technologies.join(' · ')}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}

        {selection.station === 'projects' && (
          <div className="space-y-8">
            {orderedProjects.map((project, idx) => (
              <article
                key={project.id}
                className={`${idx > 0 ? 'border-t pt-7' : ''} space-y-3.5`}
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <ImageWithFallback
                  src={project.imageUrl}
                  alt={project.title}
                  title={project.title}
                  aspectClass="aspect-[4/3]"
                />
                <div className="space-y-1">
                  <p className="font-mono-tabular text-xs text-muted">
                    {project.category}
                    <span aria-hidden="true"> · </span>
                    {project.year}
                    <span aria-hidden="true"> · </span>
                    {project.role}
                  </p>
                  <h3 className="font-display text-xl font-semibold leading-snug">
                    {project.title}
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-muted">{project.summary}</p>
                <p className="text-xs font-medium">{project.outcome}</p>
                <p className="font-mono-tabular text-xs text-muted">
                  {project.stack.join(' · ')}
                </p>
                <div className="pt-1">
                  <a
                    href={project.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold accent-brass underline underline-offset-4 transition-opacity hover:opacity-80"
                  >
                    <span>View Case Study</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}

        {selection.station === 'skills' && (
          <div className="space-y-6">
            <p className="text-sm leading-relaxed text-muted">
              Disciplines and engineering capabilities represented across the radial rings of the studio constellation.
            </p>
            <div className="divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
              {profile.skillGroups.map((group, idx) => (
                <section
                  key={group.id}
                  className={`${idx === 0 ? 'pb-5' : 'py-5'} space-y-2.5`}
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-base font-semibold">
                      {String(idx + 1).padStart(2, '0')}. {group.discipline}
                    </h3>
                    <span className="shrink-0 whitespace-nowrap font-mono-tabular text-xs text-muted">
                      {group.level}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-muted">
                    {group.skills.join(' · ')}
                  </p>
                </section>
              ))}
            </div>
          </div>
        )}

        {selection.station === 'connect' && (
          <div className="space-y-7">
            <section className="space-y-3">
              <h3 className="text-xs font-semibold text-muted">Education</h3>
              {profile.education.map((edu) => (
                <div key={edu.id} className="space-y-1">
                  <p className="font-mono-tabular text-xs accent-brass">{edu.period}</p>
                  <h4 className="font-display text-lg font-semibold leading-snug">
                    {edu.degree}
                  </h4>
                  <p className="text-sm font-medium">{edu.institution}</p>
                  {edu.detail && (
                    <p className="text-xs leading-relaxed text-muted">{edu.detail}</p>
                  )}
                </div>
              ))}
            </section>

            <section
              className="space-y-3 border-t pt-6"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <h3 className="text-xs font-semibold text-muted">Certifications</h3>
              <div className="space-y-4">
                {profile.certifications.map((cert) => (
                  <div key={cert.id} className="space-y-0.5">
                    <p className="font-mono-tabular text-xs accent-brass">{cert.date}</p>
                    <h4 className="text-sm font-semibold leading-snug">{cert.title}</h4>
                    <p className="text-xs text-muted">{cert.issuer}</p>
                  </div>
                ))}
              </div>
            </section>

            <section
              className="space-y-3 border-t pt-6"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <h3 className="text-xs font-semibold text-muted">Channels</h3>
              <div className="divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between py-3 text-sm transition-colors hover:text-[var(--accent-brass)]"
                >
                  <span className="flex items-center gap-2.5">
                    <Linkedin className="h-4 w-4 accent-brass" aria-hidden="true" />
                    <span>LinkedIn Profile</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-muted" aria-hidden="true" />
                </a>

                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between py-3 text-sm transition-colors hover:text-[var(--accent-brass)]"
                >
                  <span className="flex items-center gap-2.5">
                    <Github className="h-4 w-4 accent-brass" aria-hidden="true" />
                    <span>GitHub</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-muted" aria-hidden="true" />
                </a>

                <a
                  href={profile.resumeUrl}
                  download="Cheshta_Patidar_Resume.pdf"
                  className="flex items-center justify-between py-3 text-sm transition-colors hover:text-[var(--accent-brass)]"
                >
                  <span className="flex items-center gap-2.5">
                    <Download className="h-4 w-4 accent-brass" aria-hidden="true" />
                    <span>Download Resume (PDF)</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-muted" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => handleCopy(profile.phone, 'Phone copied', 'phone-connect')}
                  className="flex w-full cursor-pointer items-center justify-between py-3 text-left text-sm transition-colors hover:text-[var(--accent-brass)]"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 accent-brass" aria-hidden="true" />
                    <span className="truncate font-mono-tabular">{profile.phone}</span>
                  </span>
                  {copiedId === 'phone-connect' ? (
                    <Check className="h-4 w-4 shrink-0 accent-brass" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleCopy(profile.email, 'Email copied', 'email-connect')}
                  className="flex w-full cursor-pointer items-center justify-between py-3 text-left text-sm transition-colors hover:text-[var(--accent-brass)]"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 accent-brass" aria-hidden="true" />
                    <span className="truncate">{profile.email}</span>
                  </span>
                  {copiedId === 'email-connect' ? (
                    <Check className="h-4 w-4 shrink-0 accent-brass" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                  )}
                </button>
              </div>
            </section>

            <section
              className="space-y-3 border-t pt-6"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <h3 className="text-xs font-semibold text-muted">Share & Export</h3>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      `${profile.fullName} — ${profile.headline}\nLinkedIn: ${profile.linkedinUrl}\nEmail: ${profile.email}`,
                      'LinkedIn intro copied',
                      'summary-copy',
                    )
                  }
                  className="inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border px-3.5 py-2 text-xs font-medium transition-colors hover:border-[var(--accent-brass)]"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  {copiedId === 'summary-copy' ? (
                    <Check className="h-3.5 w-3.5 accent-brass" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>Copy Intro</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border px-3.5 py-2 text-xs font-medium transition-colors hover:border-[var(--accent-brass)]"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export JSON</span>
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    </aside>
  );
}
