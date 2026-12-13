import type { ProjectItem } from './types';

/**
 * DATA PROYEK PILIHAN
 * Dua proyek unggulan ditempatkan di awal agar recruiter langsung menilai karya Michael.
 * Proyek 01 menyediakan ruang studi kasus lengkap (masalah, kontribusi, pendekatan AI, evaluasi, hasil).
 */
export const projectsData: ProjectItem[] = [
  {
    id: 'proyek-01',
    number: 'No.001',
    title: 'Proyek 01',
    category: 'AI Case Study',
    year: '2026',
    featured: true,
    thumbnail: '/images/projects/proyek-01.svg',
    summary: {
      id: 'Ringkasan singkat Proyek 01 — proyek unggulan pertama dengan ruang studi kasus AI lengkap. Ganti teks ini di src/data/projects.ts.',
      en: 'Short summary for Proyek 01 — first featured project with a complete AI case study layout. Edit this text in src/data/projects.ts.',
    },
    tags: ['AI Engineering', 'Studi Kasus', 'Evaluasi Model'],
    // Isi tautan demo & repositori jika sudah tersedia. Kosongkan ("") bila belum siap.
    demoUrl: '',
    repoUrl: '',
    caseStudy: {
      problem: {
        id: 'Jelaskan masalah nyata yang ingin diselesaikan, konteks pengguna, serta batasan data atau sistem yang dihadapi.',
        en: 'Describe the real-world problem, user context, and data or system constraints addressed.',
      },
      contribution: {
        id: 'Jelaskan peran dan kontribusi pribadi Michael secara spesifik (misalnya perancangan pipeline, pelatihan model, integrasi API, atau pengujian).',
        en: 'Detail Michael’s specific personal contribution (e.g., pipeline architecture, model training, API integration, or testing).',
      },
      aiApproach: {
        id: 'Uraikan pendekatan AI yang dipilih (arsitektur model, strategi data/prompt/retrieval, baseline pembanding, dan alasan pemilihan).',
        en: 'Outline the AI approach chosen (model architecture, data/prompt/retrieval strategy, baseline comparison, and trade-offs).',
      },
      evaluation: {
        id: 'Jelaskan cara mengevaluasi kualitas model atau sistem (metrik, dataset uji, skenario edge-case, dan cara mencegah error).',
        en: 'Explain how system quality was evaluated (metrics, test datasets, edge-case checks, and error analysis).',
      },
      outcome: {
        id: 'Tuliskan hasil aktual atau pembelajaran utama setelah proyek berjalan — isi hanya berdasarkan hasil nyata Michael.',
        en: 'Share verified results or key learnings from running the system — fill only with Michael’s actual outcomes.',
      },
    },
  },
  {
    id: 'proyek-02',
    number: 'No.002',
    title: 'Proyek 02',
    category: 'Applied AI',
    year: '2026',
    featured: true,
    thumbnail: '/images/projects/proyek-02.svg',
    summary: {
      id: 'Ringkasan singkat Proyek 02 — proyek unggulan kedua. Tambahkan konteks masalah, peran pribadi, teknologi, serta tautan di src/data/projects.ts.',
      en: 'Short summary for Proyek 02 — second featured project. Add problem context, personal role, stack, and links in src/data/projects.ts.',
    },
    tags: ['Applied AI', 'Pipeline', 'Prototipe'],
    demoUrl: '',
    repoUrl: '',
    caseStudy: {
      problem: {
        id: 'Masalah dan konteks proyek — menyusul.',
        en: 'Problem statement and context — to be filled.',
      },
      contribution: {
        id: 'Kontribusi pribadi Michael pada Proyek 02 — menyusul.',
        en: 'Michael’s personal contribution on Proyek 02 — to be filled.',
      },
      aiApproach: {
        id: 'Pendekatan teknis dan komponen AI yang digunakan — menyusul.',
        en: 'Technical approach and AI components used — to be filled.',
      },
      evaluation: {
        id: 'Metode evaluasi dan pengujian — menyusul.',
        en: 'Evaluation and testing method — to be filled.',
      },
      outcome: {
        id: 'Hasil yang dicapai dan catatan pengembangan — menyusul.',
        en: 'Observed outcomes and iteration notes — to be filled.',
      },
    },
  },
];
