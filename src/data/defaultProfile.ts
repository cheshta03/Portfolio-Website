import type { PortfolioProfile } from '../types/portfolio';

export const DEFAULT_PROFILE: PortfolioProfile = {
  fullName: 'Cheshta Patidar',
  initials: 'CP',
  headline: 'Full Stack Developer (MERN) · Generative AI & Machine Learning',
  roleTag: 'MERN Stack · Java & Python · Gen AI & ML',
  location: 'Indore, Madhya Pradesh',
  phone: '+91-8319247335',
  availability: 'Available for work / Open to Projects',
  summary:
    'A Full Stack Developer specializing in the MERN Stack, combined with a strong foundation in Generative AI and Machine Learning focusing on writing clean, scalable code and solving complex algorithmic challenges. Passionate about engineering high performance web applications with hands-on experience building across Java, Python and JavaScript. I leverage Gen AI tools to build intelligent features and optimize development workflows.',
  linkedinUrl: 'https://www.linkedin.com/in/cheshta-patidar-994b96282',
  githubUrl: 'https://github.com/cheshta03',
  websiteUrl: 'https://github.com/cheshta03',
  resumeUrl: '/assets/aistudio/Cheshta_Resume_cf6eceb0.pdf',
  email: 'cheshtapatidar9@gmail.com',
  avatarUrl: '/assets/aistudio/New_DP__46ca47bd.jpeg',
  metrics: [
    { label: 'Experience', value: '1 Year' },
    { label: 'Internships', value: '3' },
    { label: 'Projects', value: '8+' },
    { label: 'Dockerized Apps', value: '100%' },
  ],
  experience: [
    {
      id: 'exp-techlyser',
      role: 'Software Developer',
      company: 'Techlyser Web Solutions',
      period: 'May 2026 — Present',
      location: 'Indore',
      yearsSpan: 0.75,
      summary:
        'Engineering full-stack web applications and AI-integrated software solutions with a focus on clean architecture, responsive interfaces, and scalable backend APIs.',
      impact: 'Active software development across full-stack web & AI systems',
      highlights: [
        'Developing and maintaining full-stack web features using React.js, REST APIs, and modern backend services.',
        'Building reliable, scalable workflows and collaborating across design, API integration, and deployment lifecycles.',
        'Applying clean coding practices, debugging, and iterative performance improvements across production applications.',
      ],
      technologies: [
        'React.js',
        'FastAPI',
        'Python',
        'JavaScript',
        'REST APIs',
        'WebSockets',
        'Git',
        'Docker',
      ],
      learned:
        'Gained hands-on experience designing end-to-end full-stack architectures, connecting responsive React interfaces with FastAPI and REST services, handling real-time updates, and shipping maintainable production code collaboratively.',
    },
    {
      id: 'exp-codeveda',
      role: 'Java Development Intern',
      company: 'CodeVeda Technologies',
      period: 'May 2026 — June 2026',
      location: 'Remote',
      yearsSpan: 0.7,
      summary:
        'Built object-oriented Java applications and completed practical engineering assignments spanning Core Java, Git workflows, and REST API concepts.',
      impact: 'Completed 10+ Java programming tasks & built 3+ console-based applications',
      highlights: [
        'Completed 10+ Java Programming tasks using Core Java, OOP, Git, and REST APIs Concepts.',
        'Built 3+ console-based Java applications by applying object-oriented design principles and debugging techniques.',
        'Improved problem-solving, analytical thinking, and software engineering skills while contributing to project-based development tasks.',
      ],
      technologies: [
        'Core Java',
        'OOP',
        'REST APIs',
        'Git',
        'GitHub',
        'IntelliJ IDEA',
      ],
      learned:
        'Strengthened object-oriented programming, clean modular design, systematic debugging, version control workflows with Git, and foundational REST API concepts through structured engineering tasks.',
    },
    {
      id: 'exp-techlyser-react',
      role: 'React Developer Intern',
      company: 'Techlyser Web Solutions',
      period: 'Jan 2026 — May 2026',
      location: 'Indore',
      yearsSpan: 0.6,
      summary:
        'Built responsive frontend interfaces and reusable component systems using React.js, JavaScript, and modern CSS while collaborating closely on API integration.',
      impact: 'Transitioned into full-time Software Developer role at Techlyser Web Solutions',
      highlights: [
        'Developed reusable UI components and responsive layouts using React.js, JavaScript, HTML5, and Tailwind CSS.',
        'Integrated frontend views with REST APIs, managing client-side state, loading feedback, and error handling.',
        'Worked with Git/GitHub workflows, debugging browser issues, and refining user experience across screens.',
      ],
      technologies: [
        'React.js',
        'JavaScript',
        'Tailwind CSS',
        'HTML5',
        'CSS3',
        'REST APIs',
        'Git',
        'GitHub',
      ],
      learned:
        'Built strong fluency in component-driven React architecture, state and lifecycle management, responsive styling with Tailwind CSS, clean REST API integration, and collaborative version control.',
    },
    {
      id: 'exp-fortinet',
      role: 'Fortinet Intern – In-House Training Program',
      company: 'Fortinet Training Institute',
      period: 'June 2025 — July 2025',
      location: 'Medicaps University, Indore',
      yearsSpan: 0.55,
      summary:
        'Completed structured hands-on cybersecurity training covering core defense principles, threat landscapes, and network protection.',
      impact: 'Earned Fortinet Certified Fundamentals in Cybersecurity credential',
      highlights: [
        'Completed the Fortinet Certified Fundamentals in Cybersecurity training program.',
        'Developed foundational knowledge of cybersecurity principles, cyber threats and network security.',
        'Studied security best practices and concepts related to protecting digital systems and networks.',
        'Gained exposure to modern cybersecurity concepts and their applications in IT environments.',
      ],
      technologies: [
        'Cybersecurity Fundamentals',
        'Network Security',
        'Threat Analysis',
        'Security Best Practices',
      ],
      learned:
        'Learned how modern cyber threats operate, core network defense mechanisms, and practical security best practices for protecting digital systems and application infrastructure.',
    },
  ],
  projects: [
    {
      id: 'proj-ecommerce',
      title: 'MegaMart — Electronics E-Commerce',
      category: 'Web Application',
      year: '2026',
      role: 'Frontend & Integration Developer',
      summary:
        'A sleek, responsive electronics storefront showcasing smartphones, audio gear, wearables, and laptops. Designed around modular React components with instant product search, interactive shopping-cart workflows, clean catalog browsing, and seamless backend API integration for live inventory and order data.',
      outcome: 'Modern gadget catalog · Instant search, cart state & API-driven storefront',
      stack: ['React.js', 'JavaScript', 'HTML5', 'CSS3'],
      linkUrl: 'https://github.com/cheshta03',
      imageUrl: '/src/assets/images/megamart_electronic_gadgets_1798297792688.jpg',
    },
    {
      id: 'proj-visionsense',
      title: 'VisionSense — Human Activity Recognition System',
      category: 'Machine Learning',
      year: '2025',
      role: 'ML Developer',
      summary:
        'An intelligent activity recognition pipeline that interprets everyday human movement—such as walking, jogging, stretching, and climbing stairs—from structured motion data. Built in Python and Jupyter Notebook using NumPy for feature preprocessing alongside TensorFlow and Keras neural models to classify actions accurately.',
      outcome: 'Multi-activity classification · Structured data prep & deep learning evaluation',
      stack: ['Python', 'NumPy', 'TensorFlow', 'Keras'],
      linkUrl: 'https://github.com/cheshta03',
      imageUrl: '/src/assets/images/visionsense_human_activities_1798297791371.jpg',
    },
    {
      id: 'proj-ai-rag-chatbot',
      title: 'AI & RAG ChatBot',
      category: 'Generative AI',
      year: '2026',
      role: 'Full Stack AI Developer',
      summary:
        'A multi-tenant Retrieval-Augmented Generation (RAG) chatbot engineered to answer context-grounded questions directly from private knowledge bases and uploaded documents. Combines semantic chunking, vector-database retrieval, citation-backed responses, and a responsive React.js + FastAPI conversational interface with streaming updates.',
      outcome: 'Multi-tenant vector retrieval · Grounded answers & real-time streaming chat',
      stack: ['FastAPI', 'React.js', 'LangChain', 'Vector DB', 'Python', 'Docker'],
      linkUrl: 'https://github.com/cheshta03',
      imageUrl: '/src/assets/images/ai_rag_chatbot_visual_1798298231618.jpg',
    },
    {
      id: 'proj-multi-agent-research',
      title: 'Multi-Agent Research & Report Synthesizer',
      category: 'Agentic AI',
      year: '2026',
      role: 'AI Systems Engineer',
      summary:
        'An orchestrated multi-agent workflow that coordinates specialized researcher, analyst, critic, and writer agents to investigate complex topics, cross-check findings, and compile structured executive reports automatically. Tracks live synthesis stages through WebSocket updates and delivers clean, source-attributed briefs ready for decision-making.',
      outcome: 'Autonomous agent pipeline · Structured briefs & live synthesis dashboard',
      stack: ['Python', 'AI Agents', 'FastAPI', 'WebSockets', 'React.js', 'Docker'],
      linkUrl: 'https://github.com/cheshta03',
      imageUrl: '/src/assets/images/multi_agent_research_visual_1798298231903.jpg',
    },
  ],
  skillGroups: [
    {
      id: 'skill-languages',
      discipline: 'Programming Languages',
      level: 'Core',
      skills: ['Java', 'Python', 'C++'],
    },
    {
      id: 'skill-frontend',
      discipline: 'Frontend Technologies',
      level: 'Primary',
      skills: ['HTML5', 'CSS3', 'JavaScript', 'React.js', 'Tailwind CSS', 'Bootstrap'],
    },
    {
      id: 'skill-backend',
      discipline: 'Backend Technologies',
      level: 'APIs',
      skills: ['Node.js', 'REST APIs', 'SpringBoot'],
    },
    {
      id: 'skill-database',
      discipline: 'Database Management',
      level: 'Data',
      skills: ['MySQL', 'MongoDB'],
    },
    {
      id: 'skill-tools',
      discipline: 'Version Tools',
      level: 'Workflow',
      skills: ['Git', 'GitHub', 'VS Code', 'IntelliJ IDEA'],
    },
    {
      id: 'skill-core',
      discipline: 'Core Skills',
      level: 'CS Foundations',
      skills: ['OOPs', 'DBMS', 'Operating System', 'Machine Learning (Basics)'],
    },
    {
      id: 'skill-modern-ai',
      discipline: 'AI & Agentic Stack',
      level: 'AI & RAG',
      skills: ['Generative AI', 'OpenAI & Gemini APIs', 'LangChain', 'RAG Pipelines', 'Vector DBs (pgvector)', 'AI Agents'],
    },
    {
      id: 'skill-modern-cloud',
      discipline: 'Cloud & DevOps',
      level: 'Deployment Tools',
      skills: ['Docker', 'Docker Compose', 'Kubernetes (Basics)', 'GitHub Actions (CI/CD)', 'AWS (EC2, S3)', 'Linux & Nginx'],
    },
    {
      id: 'skill-modern-web',
      discipline: 'Modern Web & Quality',
      level: 'Industry Demand',
      skills: ['Next.js', 'TypeScript', 'PostgreSQL', 'Redis', 'GraphQL', 'JWT & OAuth 2.0', 'Playwright / Vitest'],
    },
  ],
  education: [
    {
      id: 'edu-medicaps',
      degree: 'Bachelor of Technology in Computer Science',
      institution: 'Medicaps University, Indore',
      period: 'Aug 2022 — June 2026',
      detail: '',
    },
  ],
  certifications: [
    {
      id: 'cert-aws-devops',
      title: 'AWS Certified DevOps Engineer',
      issuer: 'Amazon Web Services (AWS)',
      date: '2026',
    },
    {
      id: 'cert-techlyser-internship',
      title: 'Internship Completion Certificate',
      issuer: 'Techlyser Web Solutions, Indore',
      date: 'May 2026',
    },
    {
      id: 'cert-genai',
      title: 'Generative AI, Agentic AI and DevOps Certification',
      issuer: 'Datagami, Lead Digital Technology',
      date: 'Apr 2026',
    },
    {
      id: 'cert-fortinet',
      title: 'Fortinet Certified Fundamentals in Cybersecurity',
      issuer: 'Fortinet Training Institute',
      date: 'June 2025',
    },
  ],
};

export const STORAGE_KEY = 'cheshta_3d_linkedin_portfolio_v13';

export function loadSavedProfile(): PortfolioProfile {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<PortfolioProfile>;
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      experience:
        Array.isArray(parsed.experience) && parsed.experience.length > 0
          ? parsed.experience
          : DEFAULT_PROFILE.experience,
      projects:
        Array.isArray(parsed.projects) && parsed.projects.length > 0
          ? parsed.projects
          : DEFAULT_PROFILE.projects,
      skillGroups:
        Array.isArray(parsed.skillGroups) && parsed.skillGroups.length > 0
          ? parsed.skillGroups
          : DEFAULT_PROFILE.skillGroups,
      education:
        Array.isArray(parsed.education) && parsed.education.length > 0
          ? parsed.education
          : DEFAULT_PROFILE.education,
      certifications:
        Array.isArray(parsed.certifications) && parsed.certifications.length > 0
          ? parsed.certifications
          : DEFAULT_PROFILE.certifications,
      metrics:
        Array.isArray(parsed.metrics) && parsed.metrics.length > 0
          ? parsed.metrics
          : DEFAULT_PROFILE.metrics,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: PortfolioProfile): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Storage quota or privacy mode fallback
  }
}

export function clearSavedProfile(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
