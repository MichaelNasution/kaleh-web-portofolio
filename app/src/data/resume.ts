import type { ResumeData } from './types';

/**
 * DATA RIWAYAT, PENDIDIKAN, TEKNOLOGI, SERTIFIKAT & KONEKSI
 * Seluruh entri saat ini menggunakan penanda singkat agar tidak mengarang pencapaian.
 * Ganti setiap baris di bawah ini dengan data asli Michael.
 */
export const resumeData: ResumeData = {
  experienceIntro: {
    id: 'Ringkasan pengalaman proyek, riset, atau organisasi yang relevan dengan AI Engineering — segera diisi.',
    en: 'Summary of project, research, or organizational experience relevant to AI Engineering — to be filled.',
  },
  experiences: [
    {
      title: {
        id: 'Pengalaman 01 (Menyusul)',
        en: 'Experience 01 (Pending)',
      },
      organization: {
        id: 'Institusi / Organisasi — isi di src/data/resume.ts',
        en: 'Organization / Team — edit in src/data/resume.ts',
      },
      period: {
        id: 'Tahun menyusul',
        en: 'Year pending',
      },
    },
    {
      title: {
        id: 'Pengalaman 02 (Menyusul)',
        en: 'Experience 02 (Pending)',
      },
      organization: {
        id: 'Peran atau kontribusi singkat menyusul',
        en: 'Brief role or contribution pending',
      },
      period: {
        id: 'Tahun menyusul',
        en: 'Year pending',
      },
    },
  ],
  educationIntro: {
    id: 'Menempuh pendidikan tinggi di Institut Teknologi Del dengan fokus pada pemrograman sistem, arsitektur perangkat lunak, dan pengembangan AI.',
    en: 'Pursuing higher education at Del Institute of Technology with a focus on systems programming, software architecture, and AI development.',
  },
  educations: [
    {
      title: {
        id: 'Sarjana Sistem Informasi (S1)',
        en: 'Bachelor of Information Systems (S1)',
      },
      organization: {
        id: 'Institut Teknologi Del',
        en: 'Del Institute of Technology',
      },
      period: {
        id: '2024 – Sekarang',
        en: '2024 – Present',
      },
    },
    {
      title: {
        id: 'Ilmu Pengetahuan Alam (IPA)',
        en: 'Natural Sciences (IPA)',
      },
      organization: {
        id: 'SMA Negeri 15 Medan',
        en: 'SMA Negeri 15 Medan',
      },
      period: {
        id: '2021 – 2024',
        en: '2021 – 2024',
      },
    },
  ],
  technologiesIntro: {
    id: 'Bahasa dan perkakas yang digunakan pada proyek perangkat lunak dan sistem (stack AI/ML akan diperbarui seiring pengisian proyek).',
    en: 'Languages and tools used across software and systems projects (AI/ML stack will be expanded alongside project entries).',
  },
  focusAreas: [
    { id: 'AI Engineering', en: 'AI Engineering' },
    { id: 'Keamanan & Sistem', en: 'Security & Systems' },
    { id: 'Arsitektur Perangkat Lunak', en: 'Software Architecture' },
    { id: 'Pemrograman Sistem', en: 'Systems Programming' },
  ],
  technologies: [
    'C',
    'Java',
    'JavaScript',
    'TypeScript',
    'React',
    'Laravel',
    'Golang',
    'JDBC',
    'Data Mapper / ORM',
    'HTML & CSS',
    'Git & GitHub',
  ],
  certificatesIntro: {
    id: 'Daftar sertifikat pelatihan atau kursus. Tautan dokumen akan aktif setelah berkas ditambahkan.',
    en: 'Completed courses and certifications. Document links activate once files are added.',
  },
  certificates: [
    {
      title: {
        id: 'Sertifikat 01 (Menyusul)',
        en: 'Certificate 01 (Pending)',
      },
      organization: {
        id: 'Penerbit sertifikat — isi di src/data/resume.ts',
        en: 'Issuing organization — edit in src/data/resume.ts',
      },
      period: {
        id: 'Tahun',
        en: 'Year',
      },
      documentUrl: '',
    },
  ],
  connectIntro: {
    id: 'Terbuka untuk peluang magang AI Engineer, diskusi teknis, dan kolaborasi proyek.',
    en: 'Open to AI Engineer internship opportunities, technical discussions, and project collaboration.',
  },
  connectMeta: [
    {
      id: 'Terbuka untuk magang AI Engineer',
      en: 'Open for AI Engineer internships',
    },
    {
      id: 'Medan, Indonesia · Institut Teknologi Del',
      en: 'Medan, Indonesia · Del Institute of Technology',
    },
  ],
};
