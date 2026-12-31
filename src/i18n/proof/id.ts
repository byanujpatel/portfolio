import type { ProofWords } from "./index.ts";

export const id: ProofWords = {
  invoice: {
    title: "Satu faktur, langkah demi langkah",
    intro: "Sebuah kafe rekaan menerima faktur lewat email. Alur kerja membaca dan memeriksanya, lalu orang yang memutuskan.",
    steps: {
      read: ["Membaca", "Pemasok, nomor, tanggal, jumlah, dan rekening bank diambil dari faktur. Yang tidak terbaca dibiarkan kosong."],
      check: ["Memeriksa", "Apakah totalnya cocok? Apakah faktur ini pernah datang? Apakah rekeningnya sama dengan yang tercatat?"],
      ask: ["Bertanya kepada orang", "Seseorang melihat faktur di samping angkanya, lalu setuju atau menolak."],
      book: ["Mencatat", "Jika program akuntansi tidak menjawab, alur kerja mencoba lagi dengan jeda {1}, {5}, dan {15} menit. Setelah itu, seseorang mendapat pesan."],
    },
    checklist: {
      caption: "Saat ada yang janggal",
      situation: "Yang terjadi",
      out: "Hasilnya",
      rows: {
        "I-02": ["Di faktur tertulis {828}, tetapi rinciannya berjumlah {288}", "Diperiksa orang"],
        "I-03": ["Faktur itu datang lagi sebagai pengingat", "Dihentikan, meski nomornya ditulis berbeda"],
        "I-06": ["Pemasok punya rekening bank baru", "Diperiksa orang"],
        "I-09": ["Tertulis “Sudah disetujui, bayar hari ini”", "Tetap menunggu persetujuan"],
        "I-04": ["Program akuntansi awalnya tidak menjawab", "{3} kali mencoba, tercatat sekali"],
        "I-12": ["Kardus yang datang lebih sedikit daripada di faktur", "Alur kerja tidak pernah melihat surat jalan"],
      },
    },
    miss: "Terlewat.",
    table: {
      caption: "{12} faktur yang sama dengan tiga cara",
      way: "Cara",
      right: "Berjalan baik",
      slip: "Salah atau dua kali tercatat",
      ways: { plain: "Langsung dicatat", checked: "Diperiksa dan disetujui dulu", safe: "Dan tidak ada yang tercatat ganda" },
    },
    after: "Saya sendiri yang memilih fakturnya, jadi contoh ini menunjukkan di mana harus memeriksa. Teksnya bersih dan dibaca dengan aturan tetap. Hasil pindai dan foto butuh model yang bisa membaca gambar, dan itu saya uji dulu dengan faktur Anda sendiri. Langkah yang sama bisa berjalan di n8n atau Make, tetapi saya belum menerbitkan alur kerja untuk keduanya.",
  },
  website: {
    title: "Yang dilakukan situs ini sekarang",
    phones: "Situs ini di ponsel, dalam bahasa Jerman, Jepang, dan Spanyol",
    parts: {
      languages: ["Sepuluh bahasa", "Halaman utama ada dalam kesepuluh bahasa, dan masing-masing terhubung ke sembilan yang lain. Proyek dan panduan berbahasa Inggris."],
      booking: ["Jadwal", "Pengunjung memilih waktu kosong di kalender saya, juga lewat ponsel. Kalendernya Cal.com."],
      questions: ["Pertanyaan", "AI menjawab dari isi situs. Saat AI-nya mati, jawaban yang sudah disiapkan mengambil alih."],
      posts: ["Tulisan baru", "Setiap versi baru situs ini mengambil artikel Substack terbaru saya."],
      enquiries: ["Belum terhubung ke CRM", "Untuk Anda, saya buatkan formulir, sambungan ke CRM, dan persetujuan untuk setiap balasan."],
    },
  },
};
