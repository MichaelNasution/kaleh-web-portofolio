import type { ArticleItem } from './types';

/**
 * DATA ARTIKEL LOKAL
 * Sesuai spesifikasi: menu "Artikel" di navigasi (atas, menu mobile, footer, dan dock)
 * baru tampil otomatis setelah ada minimal satu artikel dengan `published: true`.
 *
 * Cara mengaktifkan artikel:
 * 1. Edit draf di bawah (atau tambahkan objek artikel baru)
 * 2. Ubah `published: false` menjadi `published: true`
 */
export const articlesData: ArticleItem[] = [
  {
    slug: 'draf-catatan-ai-pertama',
    published: false,
    title: 'Draf Catatan AI Pertama (Contoh Struktur Halaman Baca)',
    excerpt:
      'Template artikel lokal untuk menguji tampilan halaman baca. Ubah published menjadi true di src/data/articles.ts setelah tulisan Michael siap.',
    date: 'Menyusul',
    category: 'AI Notes',
    readTime: {
      id: '3 mnt baca',
      en: '3 min read',
    },
    languageTag: {
      id: 'Bahasa Indonesia',
      en: 'In Indonesian',
    },
    tags: ['ai-engineering', 'catatan'],
    blocks: [
      {
        type: 'paragraph',
        text: 'Ini adalah contoh paragraf pembuka pada halaman baca artikel lokal. Anda dapat mengganti seluruh isi artikel ini langsung di file src/data/articles.ts.',
      },
      {
        type: 'heading',
        text: 'Struktur yang Didukung',
      },
      {
        type: 'list',
        items: [
          'Paragraf teks utama dengan tipografi Inter Tight yang nyaman dibaca.',
          'Subjudul (heading & subheading), kutipan (quote), daftar poin, serta blok kode JetBrains Mono.',
          'Navigasi langsung antar artikel berikutnya dan tombol bagikan tautan.',
        ],
      },
      {
        type: 'quote',
        text: 'Gunakan halaman artikel untuk mendokumentasikan eksperimen, evaluasi model, atau catatan belajar AI.',
      },
      {
        type: 'code',
        text: '// Contoh blok kode evaluasi sederhana\nconst metrics = { precision: 0.0, recall: 0.0 };',
      },
    ],
  },
];

export function getPublishedArticles(): ArticleItem[] {
  return articlesData.filter((article) => article.published);
}
