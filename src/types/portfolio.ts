export type StationId = 'overview' | 'experience' | 'projects' | 'skills' | 'connect';

export type PageRoute = 'home' | 'about' | 'freelance';

export type LightingMode = 'dusk' | 'gallery';

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  yearsSpan: number;
  summary: string;
  impact: string;
  highlights: string[];
  technologies?: string[];
  learned?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  year: string;
  role: string;
  summary: string;
  outcome: string;
  stack: string[];
  linkUrl: string;
  imageUrl?: string;
}

export interface SkillGroup {
  id: string;
  discipline: string;
  level: string;
  skills: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  detail: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
}

export interface ProfileMetric {
  label: string;
  value: string;
}

export interface PortfolioProfile {
  fullName: string;
  initials: string;
  headline: string;
  roleTag: string;
  location: string;
  phone: string;
  availability: string;
  summary: string;
  linkedinUrl: string;
  githubUrl: string;
  websiteUrl: string;
  resumeUrl: string;
  email: string;
  avatarUrl: string;
  metrics: ProfileMetric[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  skillGroups: SkillGroup[];
  education: EducationItem[];
  certifications: CertificationItem[];
}

export interface SceneSelection {
  station: StationId;
  subId?: string;
  label: string;
  subtitle?: string;
}

export interface HoverHint {
  label: string;
  subtitle: string;
  x: number;
  y: number;
}
