import type { ProjectItem } from './types';

/**
 * DATA PROYEK PILIHAN
 * 10 slot proyek mengikuti struktur referensi (5 / 2 / 1 / 1 / 1) dengan placeholder netral.
 * Dua proyek unggulan ditempatkan di awal dan dilengkapi ruang studi kasus AI lengkap.
 */
export const projectsData: ProjectItem[] = [
  {
    id: 'proyek-01',
    number: 'No.001',
    title: 'Proyek 01',
    category: 'AI Systems',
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
    category: 'AI Systems',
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
  {
    id: 'proyek-03',
    number: 'No.003',
    title: 'Proyek 03',
    category: 'AI Systems',
    year: '2026',
    thumbnail: '/images/projects/proyek-03.svg',
    summary: {
      id: 'Slot placeholder Proyek 03 (kategori AI Systems) — siap diisi karya AI nyata, arsitektur pipeline, dan tautan di src/data/projects.ts.',
      en: 'Placeholder slot for Proyek 03 (AI Systems) — ready for real AI project details, pipeline architecture, and links in src/data/projects.ts.',
    },
    tags: ['AI Systems', 'Pipeline', 'Placeholder'],
    demoUrl: '',
    repoUrl: '',
  },
  {
    id: 'proyek-04',
    number: 'No.004',
    title: 'Proyek 04',
    category: 'AI Systems',
    year: '2026',
    thumbnail: '/images/projects/proyek-04.svg',
    summary: {
      id: 'Slot placeholder Proyek 04 (kategori AI Systems) — siap diisi deskripsi sistem AI, metrik evaluasi, dan dokumentasi di src/data/projects.ts.',
      en: 'Placeholder slot for Proyek 04 (AI Systems) — ready for AI system description, evaluation metrics, and docs in src/data/projects.ts.',
    },
    tags: ['AI Systems', 'Evaluasi', 'Placeholder'],
    demoUrl: '',
    repoUrl: '',
  },
  {
    id: 'proyek-05',
    number: 'No.005',
    title: 'Proyek 05',
    category: 'AI Systems',
    year: '2025',
    thumbnail: '/images/projects/proyek-05.svg',
    summary: {
      id: 'Slot placeholder Proyek 05 (kategori AI Systems) — siap diisi proyek eksperimen atau sistem cerdas terapan di src/data/projects.ts.',
      en: 'Placeholder slot for Proyek 05 (AI Systems) — ready for applied AI experiment or system entry in src/data/projects.ts.',
    },
    tags: ['AI Systems', 'Model Inference', 'Placeholder'],
    demoUrl: '',
    repoUrl: '',
  },
  {
    id: 'proyek-06',
    number: 'No.006',
    title: 'Proyek 06',
    category: 'LLM & NLP',
    year: '2026',
    thumbnail: '/images/projects/proyek-06.svg',
    summary: {
      id: 'Slot placeholder Proyek 06 (kategori LLM & NLP) — siap diisi proyek pemrosesan bahasa, RAG, atau asisten teks di src/data/projects.ts.',
      en: 'Placeholder slot for Proyek 06 (LLM & NLP) — ready for language processing, RAG, or text assistant entry in src/data/projects.ts.',
    },
    tags: ['LLM & NLP', 'Retrieval', 'Placeholder'],
    demoUrl: '',
    repoUrl: '',
  },
  {
    id: 'proyek-07',
    number: 'No.007',
    title: 'Proyek 07',
    category: 'LLM & NLP',
    year: '2025',
    thumbnail: '/images/projects/proyek-07.svg',
    summary: {
      id: 'Slot placeholder Proyek 07 (kategori LLM & NLP) — siap diisi proyek analisis teks, klasifikasi, atau evaluasi prompt di src/data/projects.ts.',
      en: 'Placeholder slot for Proyek 07 (LLM & NLP) — ready for text analysis, classification, or prompt evaluation entry in src/data/projects.ts.',
    },
    tags: ['LLM & NLP', 'Text Classification', 'Placeholder'],
    demoUrl: '',
    repoUrl: '',
  },
  {
    id: 'proyek-08',
    number: 'No.008',
    title: 'Proyek 08',
    category: 'Computer Vision',
    year: '2025',
    thumbnail: '/images/projects/proyek-08.svg',
    summary: {
      id: 'Slot placeholder Proyek 08 (kategori Computer Vision) — siap diisi proyek deteksi objek, klasifikasi citra, atau OCR di src/data/projects.ts.',
      en: 'Placeholder slot for Proyek 08 (Computer Vision) — ready for object detection, image classification, or OCR entry in src/data/projects.ts.',
    },
    tags: ['Computer Vision', 'Citra', 'Placeholder'],
    demoUrl: '',
    repoUrl: '',
  },
  {
    id: 'proyek-09',
    number: 'No.009',
    title: 'Proyek 09',
    category: 'Security & Systems',
    year: '2025',
    thumbnail: '/images/projects/proyek-09.svg',
    summary: {
      id: 'Slot placeholder Proyek 09 (kategori Security & Systems) — siap diisi proyek keamanan, sistem operasi, atau perkakas C di src/data/projects.ts.',
      en: 'Placeholder slot for Proyek 09 (Security & Systems) — ready for security, operating systems, or C tooling entry in src/data/projects.ts.',
    },
    tags: ['Security & Systems', 'C', 'Placeholder'],
    demoUrl: '',
    repoUrl: '',
  },
  {
    id: 'proyek-10',
    number: 'No.010',
    title: 'Proyek 10',
    category: 'Software Architecture',
    year: '2025',
    thumbnail: '/images/projects/proyek-10.svg',
    summary: {
      id: 'Slot placeholder Proyek 10 (kategori Software Architecture) — siap diisi proyek arsitektur perangkat lunak atau pola data di src/data/projects.ts.',
      en: 'Placeholder slot for Proyek 10 (Software Architecture) — ready for software architecture or data pattern entry in src/data/projects.ts.',
    },
    tags: ['Software Architecture', 'Java', 'Placeholder'],
    demoUrl: '',
    repoUrl: '',
  },
];
