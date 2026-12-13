export type Lang = 'id' | 'en';

export interface LocalizedText {
  id: string;
  en: string;
}

export interface SocialLink {
  id: string;
  label: string;
  /** Kosongkan ("") jika tautan belum tersedia; tombol akan aktif otomatis setelah diisi. */
  url: string;
  icon: 'github' | 'linkedin' | 'instagram' | 'globe';
}

export interface ProfileData {
  fullName: string;
  nickname: string;
  role: string;
  heroLinesDesktop: [string, string];
  heroLinesMobile: [string, string];
  location: LocalizedText;
  shortLocation: string;
  availability: LocalizedText;
  footerStatus: LocalizedText;
  /** Kosongkan ("") jika email belum diisi; formulir mailto & tombol salin aktif otomatis setelah diisi. */
  email: string;
  emailPlaceholder: string;
  photoSrc: string;
  photoAlt: LocalizedText;
  filmstripImages: Array<{
    src: string;
    alt: string;
  }>;
  statement: LocalizedText;
  introLead: LocalizedText;
  introFocus: LocalizedText;
  introApproach: LocalizedText;
  cv: {
    /** Ubah menjadi true setelah meletakkan file PDF CV di public/cv/ */
    available: boolean;
    filePath: string;
    fileName: string;
  };
  socials: SocialLink[];
}

export interface TimelineEntry {
  title: LocalizedText;
  organization: LocalizedText;
  period: LocalizedText;
  /** Opsional: tautan dokumen sertifikat atau bukti (misal "./images/sertifikat/nama.pdf") */
  documentUrl?: string;
}

export interface ResumeData {
  experienceIntro: LocalizedText;
  experiences: TimelineEntry[];
  educationIntro: LocalizedText;
  educations: TimelineEntry[];
  technologiesIntro: LocalizedText;
  focusAreas: LocalizedText[];
  technologies: string[];
  certificatesIntro: LocalizedText;
  certificates: TimelineEntry[];
  connectIntro: LocalizedText;
  connectMeta: LocalizedText[];
}

export interface CaseStudySection {
  problem: LocalizedText;
  contribution: LocalizedText;
  aiApproach: LocalizedText;
  evaluation: LocalizedText;
  outcome: LocalizedText;
}

export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  category: string;
  year: string;
  featured?: boolean;
  thumbnail: string;
  summary: LocalizedText;
  tags: string[];
  /** Kosongkan ("") jika tautan demo/repositori belum tersedia */
  demoUrl: string;
  repoUrl: string;
  caseStudy?: CaseStudySection;
}

export interface ArticleBlock {
  type: 'paragraph' | 'heading' | 'subheading' | 'quote' | 'list' | 'code';
  text?: string;
  items?: string[];
}

export interface ArticleItem {
  slug: string;
  /** Ubah menjadi true agar artikel tampil di daftar dan menu navigasi */
  published: boolean;
  title: string;
  excerpt: string;
  date: string;
  category: string;
  readTime: LocalizedText;
  languageTag: LocalizedText;
  coverImage?: string;
  tags: string[];
  blocks: ArticleBlock[];
}
