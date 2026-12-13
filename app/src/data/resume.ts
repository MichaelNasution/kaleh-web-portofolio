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
    id: 'Ringkasan pendidikan formal dan fokus studi yang sedang ditempuh — segera diisi.',
    en: 'Summary of formal education and current study focus — to be filled.',
  },
  educations: [
    {
      title: {
        id: 'Program Studi / Jurusan (Menyusul)',
        en: 'Degree / Major (Pending)',
      },
      organization: {
        id: 'Nama Universitas / Institusi — isi di src/data/resume.ts',
        en: 'University / Institution — edit in src/data/resume.ts',
      },
      period: {
        id: 'Tahun menyusul',
        en: 'Year pending',
      },
    },
  ],
  technologiesIntro: {
    id: 'Daftar bahasa, framework, dan perkakas AI yang digunakan dalam proyek — sesuaikan dengan keahlian Michael.',
    en: 'Languages, frameworks, and AI tools used across projects — update to match Michael’s stack.',
  },
  focusAreas: [
    { id: 'AI / Machine Learning', en: 'AI / Machine Learning' },
    { id: 'LLM & Evaluasi', en: 'LLM & Evaluation' },
    { id: 'Data & Pipeline', en: 'Data & Pipeline' },
    { id: 'Aplikasi AI', en: 'Applied AI Systems' },
  ],
  technologies: [
    'Stack 01',
    'Stack 02',
    'Stack 03',
    'Stack 04',
    'Stack 05',
    'Stack 06',
    'Stack 07',
    'Stack 08',
    'Stack 09',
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
      id: 'Indonesia',
      en: 'Indonesia',
    },
  ],
};
