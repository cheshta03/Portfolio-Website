import { useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface PipelineStage {
  step: string;
  label: string;
  role: string;
  whatHappens: string;
  tradeoff: string;
  safeguard: string;
  tools: string[];
}

interface ArchitectureBlueprint {
  id: string;
  tabLabel: string;
  title: string;
  context: string;
  stages: PipelineStage[];
}

const BLUEPRINTS: ArchitectureBlueprint[] = [
  {
    id: 'rag-pipeline',
    tabLabel: 'Multi-Tenant RAG',
    title: 'Multi-Tenant Retrieval-Augmented Generation Pipeline',
    context:
      'Designed so separate teams query private documents through one shared FastAPI + React.js backend without cross-tenant data leakage.',
    stages: [
      {
        step: '01',
        label: 'Document Ingestion',
        role: 'Parse & normalize',
        whatHappens:
          'Uploaded PDFs, text notes, and structured files are extracted, cleaned, and tagged with workspace tenant IDs and source metadata before storage.',
        tradeoff:
          'Asynchronous background parsing keeps uploads responsive in the UI, at the cost of handling transient processing states.',
        safeguard:
          'File-type checks, size limits, and immutable tenant_id metadata attached at ingestion prevent cross-workspace contamination.',
        tools: ['FastAPI', 'Python', 'Async Workers'],
      },
      {
        step: '02',
        label: 'Semantic Chunking',
        role: 'Context boundaries',
        whatHappens:
          'Long documents are split along natural paragraph and heading boundaries with controlled overlap so facts are not severed mid-sentence.',
        tradeoff:
          'Smaller chunks improve retrieval precision for exact lookups; larger chunks preserve surrounding narrative for synthesis questions.',
        safeguard:
          'Overlap windows and source page pointers preserve traceability back to the original passage for inline citations.',
        tools: ['LangChain', 'Token Splitters', 'Metadata Indexing'],
      },
      {
        step: '03',
        label: 'Vector Indexing',
        role: 'Isolated storage',
        whatHappens:
          'Chunks are converted into dense vector embeddings and stored alongside tenant-scoped metadata filters for fast similarity lookup.',
        tradeoff:
          'Metadata-filtered shared collections simplify deployment versus spinning up a separate database per tenant.',
        safeguard:
          'Every index query enforces mandatory tenant filter predicates at the data-access layer—never relying on prompt instructions alone.',
        tools: ['Vector DB (pgvector)', 'Embeddings', 'PostgreSQL'],
      },
      {
        step: '04',
        label: 'Grounded Retrieval',
        role: 'Rank & assemble',
        whatHappens:
          'User queries retrieve top-matching passages filtered strictly by tenant, deduplicating overlapping snippets before assembling the prompt context.',
        tradeoff:
          'Including too many passages adds noise and token cost; too few risks missing nuance across multi-part questions.',
        safeguard:
          'Score thresholds reject weak matches so the assistant explicitly states when a document lacks the answer instead of guessing.',
        tools: ['Hybrid Search', 'Relevance Thresholds', 'Prompt Templates'],
      },
      {
        step: '05',
        label: 'Streaming Response',
        role: 'Cite & deliver',
        whatHappens:
          'The LLM generates a citation-backed answer streamed token-by-token to the React.js interface with clickable source references.',
        tradeoff:
          'Streaming sharply improves perceived responsiveness while requiring careful handling of partial markdown and disconnects.',
        safeguard:
          'Server-side rate limiting, timeout handling, and strict citation formatting keep responses verifiable and predictable.',
        tools: ['React.js', 'FastAPI Streaming', 'WebSockets'],
      },
    ],
  },
  {
    id: 'multi-agent',
    tabLabel: 'Multi-Agent Workflow',
    title: 'Multi-Agent Research & Report Synthesizer',
    context:
      'Breaks complex open-ended research into specialized, inspectable stages so accuracy improves before compiling the final report.',
    stages: [
      {
        step: '01',
        label: 'Task Planner',
        role: 'Decompose goal',
        whatHappens:
          'Parses the research prompt into discrete sub-questions, scope boundaries, and an execution plan for downstream agents.',
        tradeoff:
          'Explicit upfront planning adds one initial model call, but prevents wasted searches and unfocused reports later.',
        safeguard:
          'Structured JSON output validation caps the number of sub-tasks so runaway loops cannot spiral out of budget.',
        tools: ['Python', 'Structured Outputs', 'Schema Validation'],
      },
      {
        step: '02',
        label: 'Researcher Agent',
        role: 'Gather evidence',
        whatHappens:
          'Executes targeted queries across approved sources for each sub-question, collecting raw excerpts along with origin links and timestamps.',
        tradeoff:
          'Running sub-tasks concurrently reduces total turnaround time while requiring clean aggregation and error isolation.',
        safeguard:
          'Per-task retries with timeouts allow partial progress to continue gracefully if a single source fails to respond.',
        tools: ['AI Agents', 'AsyncIO', 'Source Attribution'],
      },
      {
        step: '03',
        label: 'Critic & Verifier',
        role: 'Cross-check claims',
        whatHappens:
          'Reviews gathered findings for contradictions, missing context, and unsupported claims before handing material to the writer.',
        tradeoff:
          'A dedicated critique pass catches hallucinations earlier at a modest extra step compared to single-prompt summarization.',
        safeguard:
          'Claims lacking traceable source excerpts are flagged or removed prior to drafting the final executive brief.',
        tools: ['Verification Prompts', 'Rule Checks', 'Confidence Flags'],
      },
      {
        step: '04',
        label: 'Writer Synthesizer',
        role: 'Draft structure',
        whatHappens:
          'Organizes verified findings into a coherent report with executive summary, key comparisons, and clearly attributed references.',
        tradeoff:
          'Fixed section templates guarantee scannable, repeatable output even across very different research topics.',
        safeguard:
          'Output schema verification confirms every section is populated and citations map cleanly to verified sources.',
        tools: ['Markdown Pipeline', 'Prompt Engineering', 'FastAPI'],
      },
      {
        step: '05',
        label: 'Live Dashboard',
        role: 'Stream progress',
        whatHappens:
          'Publishes stage transitions and intermediate logs over WebSockets so users watch progress live instead of staring at a spinner.',
        tradeoff:
          'WebSockets give instant bi-directional status updates while requiring reconnect logic for unstable networks.',
        safeguard:
          'Run state is persisted server-side so refreshing the browser restores the active report seamlessly.',
        tools: ['WebSockets', 'React.js', 'Docker'],
      },
    ],
  },
  {
    id: 'fullstack-api',
    tabLabel: 'Full-Stack & DevOps',
    title: 'Production Full-Stack Web & Deployment Architecture',
    context:
      'Clean separation of concerns from modular React UI through authenticated REST APIs to reproducible containerized deployments.',
    stages: [
      {
        step: '01',
        label: 'Modular Client',
        role: 'React + State',
        whatHappens:
          'Reusable React.js components render accessible views with typed API clients, responsive layouts, and optimistic feedback states.',
        tradeoff:
          'Component boundaries keep large features maintainable and testable rather than coupling API calls inside visual widgets.',
        safeguard:
          'Explicit loading, empty, and error fallbacks ensure users never hit a silent blank screen during API failures.',
        tools: ['React.js', 'TypeScript', 'Tailwind CSS'],
      },
      {
        step: '02',
        label: 'Auth & Gateway',
        role: 'Access control',
        whatHappens:
          'Incoming requests pass through reverse-proxy routing, CORS policies, and token-based authentication before reaching core handlers.',
        tradeoff:
          'Stateless JWT validation scales horizontally easily while requiring thoughtful token expiry and refresh handling.',
        safeguard:
          'Least-privilege route guards and server-side input validation block unauthorized or malformed requests early.',
        tools: ['JWT & OAuth 2.0', 'Nginx', 'Security Fundamentals'],
      },
      {
        step: '03',
        label: 'REST & Real-Time API',
        role: 'Business logic',
        whatHappens:
          'FastAPI, Node.js, or Java/Spring Boot services execute core domain logic, enforce rules, and expose OpenAPI-documented contracts.',
        tradeoff:
          'Strict schema contracts catch integration mismatches at development time instead of breaking frontend views in production.',
        safeguard:
          'Centralized error handling returns consistent status codes without leaking internal stack traces.',
        tools: ['FastAPI', 'REST APIs', 'Java / Spring Boot'],
      },
      {
        step: '04',
        label: 'Data Layer',
        role: 'Relational + NoSQL',
        whatHappens:
          'Structured transactional data lives in SQL (PostgreSQL / MySQL) while flexible documents and fast caches use MongoDB or Redis.',
        tradeoff:
          'Choosing the storage engine to fit the access pattern avoids awkward schemas and keeps queries fast.',
        safeguard:
          'Parameterized queries, indexed lookups, and clean connection pooling prevent injection risks and bottlenecks.',
        tools: ['PostgreSQL', 'MySQL', 'MongoDB'],
      },
      {
        step: '05',
        label: 'Docker & CI/CD',
        role: 'Ship reproducibly',
        whatHappens:
          'Every service packages into a Docker container with automated build and test checks on push before cloud deployment.',
        tradeoff:
          'Initial container setup adds upfront configuration, then eliminates environment drift across local and production hosts.',
        safeguard:
          'Environment-injected secrets, health checks, and reproducible builds keep releases predictable and rollback-ready.',
        tools: ['Docker', 'GitHub Actions', 'AWS (EC2, S3)'],
      },
    ],
  },
];

export function ArchitectureExplorer() {
  const [activeBlueprintId, setActiveBlueprintId] = useState<string>(BLUEPRINTS[0].id);
  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);

  const blueprint =
    BLUEPRINTS.find((b) => b.id === activeBlueprintId) ?? BLUEPRINTS[0];
  const stage = blueprint.stages[activeStageIdx] ?? blueprint.stages[0];

  const handleSelectBlueprint = (id: string) => {
    setActiveBlueprintId(id);
    setActiveStageIdx(0);
  };

  return (
    <section
      id="architecture"
      className="mx-auto w-full max-w-[1160px] scroll-mt-20 px-6 py-24 md:px-10"
    >
      <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <h2 className="font-display text-[clamp(1.85rem,3.4vw,2.75rem)] leading-tight font-semibold tracking-tight text-balance">
            How I Architect Systems
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted md:text-base">
            Click any blueprint and stage below to walk through the data flow, real engineering trade-offs, and safeguards behind my projects.
          </p>
        </div>

        {/* Interactive blueprint selector (functional segmented tabs) */}
        <div
          role="tablist"
          aria-label="System architecture blueprints"
          className="portfolio-surface inline-flex w-fit flex-wrap items-center gap-1 rounded-lg border p-1"
        >
          {BLUEPRINTS.map((bp) => {
            const active = bp.id === blueprint.id;
            return (
              <button
                key={bp.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectBlueprint(bp.id)}
                className={`cursor-pointer whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brass)] ${
                  active
                    ? 'bg-[var(--accent-brass)] text-[#0d1016] font-semibold'
                    : 'text-muted hover:text-[var(--text-primary)]'
                }`}
              >
                {bp.tabLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main architecture panel */}
      <div className="portfolio-surface rounded-2xl border p-6 shadow-xl md:p-9">
        <div
          className="border-b pb-5"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <h3 className="font-display text-xl font-semibold leading-snug md:text-2xl">
            {blueprint.title}
          </h3>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted">
            {blueprint.context}
          </p>
        </div>

        {/* Clickable 5-stage horizontal pipeline */}
        <div className="mt-7 grid grid-cols-1 gap-3 md:grid-cols-5 md:gap-2">
          {blueprint.stages.map((item, idx) => {
            const active = idx === activeStageIdx;
            const isLast = idx === blueprint.stages.length - 1;
            return (
              <div key={item.step} className="relative flex items-stretch gap-2">
                <button
                  type="button"
                  onClick={() => setActiveStageIdx(idx)}
                  aria-pressed={active}
                  className={`flex w-full cursor-pointer flex-col justify-between rounded-xl border px-4 py-4 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brass)] ${
                    active
                      ? 'border-[var(--accent-brass)] bg-[var(--accent-brass)]/10'
                      : 'border-[var(--border-hairline)] hover:border-[var(--accent-brass)]/60'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className={`font-mono-tabular text-[11px] font-semibold ${
                        active ? 'accent-brass' : 'text-muted'
                      }`}
                    >
                      {item.step}
                    </span>
                    {!isLast && (
                      <ArrowRight
                        aria-hidden="true"
                        className={`hidden h-3.5 w-3.5 md:block ${
                          active ? 'accent-brass' : 'text-muted/50'
                        }`}
                      />
                    )}
                  </div>
                  <div className="mt-3">
                    <p className="font-display text-sm font-semibold leading-snug md:text-[15px]">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">{item.role}</p>
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        {/* Selected stage deep-dive */}
        <div
          className="mt-7 grid grid-cols-1 gap-6 border-t pt-6 lg:grid-cols-12"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="lg:col-span-5">
            <p className="font-mono-tabular text-xs accent-brass">
              Stage {stage.step} · {stage.role}
            </p>
            <h4 className="font-display mt-1.5 text-xl font-semibold">
              {stage.label}
            </h4>
            <p className="mt-2.5 text-sm leading-relaxed text-muted">
              {stage.whatHappens}
            </p>
            <p className="mt-4 font-mono-tabular text-xs text-[var(--text-primary)]/90">
              {stage.tools.join(' · ')}
            </p>
          </div>

          <div
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7 lg:border-l lg:pl-7"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <div>
              <p className="font-mono-tabular text-xs font-medium accent-brass">
                Key Trade-Off
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {stage.tradeoff}
              </p>
            </div>

            <div>
              <p className="font-mono-tabular text-xs font-medium accent-brass">
                Safeguard & Reliability
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {stage.safeguard}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
