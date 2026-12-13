export interface SscasnJabatanSpec {
  name: string;
  group: string;
  kisiBatch1: string;
  kisiBatch2: string;
}

export const SSCASN_INSTANSI_LIST: string[] = [
  "Kementerian Hukum",
  "Kementerian Hak Asasi Manusia",
  "Kementerian Imigrasi dan Pemasyarakatan",
  "Kementerian Keuangan",
  "Kementerian Komunikasi dan Digital",
  "Kementerian Kesehatan",
  "Kementerian Pendidikan Tinggi, Sains, dan Teknologi",
  "Kementerian Pendidikan Dasar dan Menengah",
  "Kementerian Pendayagunaan Aparatur Negara dan Reformasi Birokrasi",
  "Kementerian Dalam Negeri",
  "Kementerian Luar Negeri",
  "Kementerian Pekerjaan Umum",
  "Kementerian Perhubungan",
  "Kementerian Pertanian",
  "Kementerian Lingkungan Hidup",
  "Kementerian Kehutanan",
  "Kementerian Energi dan Sumber Daya Mineral",
  "Kementerian Ketenagakerjaan",
  "Kementerian Perindustrian",
  "Kementerian Perdagangan",
  "Kementerian Agama",
  "Kementerian Sosial",
  "Badan Kepegawaian Negara (BKN)",
  "Badan Pengawasan Keuangan dan Pembangunan (BPKP)",
  "Badan Pemeriksa Keuangan (BPK)",
  "Badan Pusat Statistik (BPS)",
  "Badan Siber dan Sandi Negara (BSSN)",
  "Badan Riset dan Inovasi Nasional (BRIN)",
  "Kejaksaan Agung Republik Indonesia",
  "Mahkamah Agung Republik Indonesia",
  "Komisi Pemberantasan Korupsi (KPK)",
  "Otorita Ibu Kota Nusantara (OIKN)",
  "Pemerintah Provinsi DKI Jakarta",
  "Pemerintah Provinsi Jawa Barat",
  "Pemerintah Provinsi Jawa Tengah",
  "Pemerintah Provinsi Jawa Timur",
  "Pemerintah Provinsi Sumatera Utara",
  "Pemerintah Provinsi Sulawesi Selatan",
  "Pemerintah Provinsi Bali",
  "Pemerintah Provinsi Kalimantan Timur",
];

export const SSCASN_JABATAN_LIST: SscasnJabatanSpec[] = [
  {
    name: "Pranata Komputer Ahli Pertama",
    group: "Teknologi Informasi",
    kisiBatch1:
      "Tata Kelola TI & SPBE (Perpres 95/2018), Infrastruktur Jaringan Komputer (TCP/IP, Routing, Switching, Firewall), Sistem Operasi, Basis Data Relasional (SQL, Normalisasi, Indexing, ACID), dan Manajemen Layanan TI (ITIL)",
    kisiBatch2:
      "Rekayasa Perangkat Lunak (SDLC, Agile/Scrum, Design Patterns, Testing), Pemrograman Web & REST API (HTTP, JSON, Auth), Keamanan Informasi & Kriptografi (OWASP Top 10, Enkripsi, ISO 27001), Data Analytics, dan Cloud Computing",
  },
  {
    name: "Pranata Komputer Terampil",
    group: "Teknologi Informasi",
    kisiBatch1:
      "Operasional Komputer & Sistem Operasi, Perakitan & Pemeliharaan Perangkat Keras, Jaringan Komputer Dasar (LAN, Subnetting, TCP/IP, Troubleshooting), dan Pengelolaan Database Operasional (SQL Dasar, Backup/Restore)",
    kisiBatch2:
      "Pengembangan & Pengujian Aplikasi Tingkat Terampil, Layanan Helpdesk TI, Keamanan Endpoint & Antivirus, Dokumentasi Teknis Sistem, serta Implementasi SPBE Operasional",
  },
  {
    name: "Penata Kelola Sistem dan Teknologi Informasi",
    group: "Teknologi Informasi",
    kisiBatch1:
      "Arsitektur SPBE Nasional, Tata Kelola Data Pemerintah (Satu Data Indonesia / Perpres 39/2019), Manajemen Layanan TI, dan Infrastruktur Cloud & Data Center",
    kisiBatch2:
      "Analisis Kebutuhan Sistem Informasi, Integrasi Antar-Sistem (API & Interoperabilitas), Keamanan Siber & Manajemen Risiko TI, serta Transformasi Digital Layanan Publik",
  },
  {
    name: "Manggala Informatika Ahli Pertama",
    group: "Keamanan Siber",
    kisiBatch1:
      "Keamanan Informasi & Kriptografi (Simetris, Asimetris, Hash, PKI, Sertifikat Elektronik), Keamanan Jaringan (IDS/IPS, VPN, Zero Trust), dan Standar ISO/IEC 27001",
    kisiBatch2:
      "Penanganan Insiden Siber (CSIRT), Forensik Digital, Vulnerability Assessment & Penetration Testing (VAPT), OWASP Top 10, serta Regulasi UU PDP & UU ITE",
  },
  {
    name: "Sandiman Ahli Pertama",
    group: "Keamanan Siber",
    kisiBatch1:
      "Persandian Negara, Kriptografi Klasik & Modern, Manajemen Kunci Kriptografi, Keamanan Komunikasi Elektronik, dan Proteksi Informasi Berklasifikasi",
    kisiBatch2:
      "Analisis Kerentanan Sistem Informasi, Pengamanan Sinyal & Jaringan, Audit Keamanan Persandian, serta Regulasi BSSN terkait Keamanan Siber",
  },
  {
    name: "Analis Hukum Ahli Pertama",
    group: "Hukum & Peradilan",
    kisiBatch1:
      "Hukum Tata Negara, Hukum Administrasi Negara (UU 30/2014), Asas-Asas Umum Pemerintahan yang Baik (AUPB), serta Sistem Hukum Nasional dan Hierarki Peraturan Perundang-undangan",
    kisiBatch2:
      "Analisis & Evaluasi Peraturan Perundang-undangan, Hukum Perdata/Pidana Dasar, Penyusunan Pendapat Hukum (Legal Opinion), Advokasi/Bantuan Hukum Instansi, dan Perlindungan HAM",
  },
  {
    name: "Perancang Peraturan Perundang-undangan Ahli Pertama",
    group: "Hukum & Peradilan",
    kisiBatch1:
      "UU Nomor 12 Tahun 2011 jo. UU Nomor 13 Tahun 2022 tentang Pembentukan Peraturan Perundang-undangan, Naskah Akademik, Program Legislasi, serta Asas Pembentukan & Materi Muatan",
    kisiBatch2:
      "Teknik Penyusunan Peraturan Perundang-undangan (Legal Drafting), Harmonisasi, Pembulatan & Pemantapan Konsepsi, Sanksi Administratif/Pidana, dan Bahasa Hukum Indonesia",
  },
  {
    name: "Penyuluh Hukum Ahli Pertama",
    group: "Hukum & Peradilan",
    kisiBatch1:
      "Konsep Penyuluhan & Pembudayaan Hukum, Komunikasi Massa & Metode Penyuluhan (Langsung/Tidak Langsung), serta Pengenalan Hukum Positif Nasional",
    kisiBatch2:
      "Pemberdayaan Masyarakat Sadar Hukum (Kadarkum), Bantuan Hukum bagi Masyarakat Miskin (UU 16/2011), Evaluasi Dampak Penyuluhan, dan Mediasi/Restorative Justice",
  },
  {
    name: "Jaksa Ahli Pertama",
    group: "Hukum & Peradilan",
    kisiBatch1:
      "Hukum Pidana Materiil (KUHP baru & lama), Hukum Acara Pidana (KUHAP), Tugas & Wewenang Kejaksaan (UU 11/2021), Penyelidikan/Penyidikan Tindak Pidana Khusus (Tipikor/TPPU)",
    kisiBatch2:
      "Pra-penuntutan & Penyusunan Surat Dakwaan/Tuntutan, Eksekusi Putusan, Perdata & Tata Usaha Negara (Jaksa Pengacara Negara), serta Intelijen Penegakan Hukum",
  },
  {
    name: "Analis Perkara Peradilan",
    group: "Hukum & Peradilan",
    kisiBatch1:
      "Sistem Peradilan di Indonesia (Peradilan Umum, Agama, TUN, Militer), Hukum Acara Perdata & Pidana, Hukum Acara PTUN, dan Administrasi Kepaniteraan",
    kisiBatch2:
      "Penelaahan Berkas Perkara, Pembuatan Resume/Telaah Hukum Perkara, Eksekusi Putusan Pengadilan, Mediasi di Pengadilan, serta Kode Etik Aparatur Peradilan",
  },
  {
    name: "Auditor Ahli Pertama",
    group: "Pengawasan & Keuangan",
    kisiBatch1:
      "Standar Audit Intern Pemerintah Indonesia (SAIPI), Sistem Pengendalian Intern Pemerintah (PP 60/2008), Manajemen Risiko Sektor Publik, dan Tata Kelola Pemerintahan",
    kisiBatch2:
      "Audit Kinerja, Audit Kepatuhan, Audit Investigatif & Penghitungan Kerugian Keuangan Negara, Akuntansi Sektor Publik, serta Teknik Sampling & Kertas Kerja Audit",
  },
  {
    name: "Auditor Ahli Pertama (Rumpun Akuntansi)",
    group: "Pengawasan & Akuntansi (BPKP)",
    kisiBatch1:
      "Standar Audit Intern Pemerintah Indonesia (SAIPI), SPIP (PP 60/2008), Akuntansi Pemerintahan (SAP Akrual), Akuntansi Keuangan & Biaya, serta Pengelolaan Keuangan Negara",
    kisiBatch2:
      "Audit Keuangan, Audit Kepatuhan, Audit Investigatif & Penghitungan Kerugian Keuangan Negara, Analisis Laporan Keuangan Pemerintah, serta Teknik Sampling & Kertas Kerja Audit",
  },
  {
    name: "Auditor Ahli Pertama (Rumpun Manajemen)",
    group: "Pengawasan & Manajemen (BPKP)",
    kisiBatch1:
      "Standar Audit Intern Pemerintah Indonesia (SAIPI), SPIP (PP 60/2008), Manajemen Strategis & Organisasi Sektor Publik, Tata Kelola (GCG), serta Manajemen Risiko",
    kisiBatch2:
      "Audit Kinerja (3E: Ekonomis, Efisien, Efektif), Evaluasi Program & SAKIP, Manajemen Kinerja & SDM, Manajemen Operasional, serta Penyusunan Rekomendasi Audit",
  },
  {
    name: "Auditor Ahli Pertama (Rumpun Teknologi Informasi)",
    group: "Pengawasan & Audit TI (BPKP)",
    kisiBatch1:
      "Standar Audit Intern Pemerintah Indonesia (SAIPI), SPIP (PP 60/2008), Tata Kelola TI & SPBE (COBIT, ITIL, Perpres 95/2018), serta Keamanan Informasi (ISO 27001)",
    kisiBatch2:
      "Audit Sistem Informasi & Infrastruktur TI, Teknik Audit Berbantuan Komputer (TABK/CAATs), Analisis Data & Basis Data (SQL), Keamanan Siber, serta Risiko Proyek TI",
  },
  {
    name: "Auditor Ahli Pertama (Rumpun Teknik Sipil)",
    group: "Pengawasan & Konstruksi (BPKP)",
    kisiBatch1:
      "Standar Audit Intern Pemerintah Indonesia (SAIPI), SPIP (PP 60/2008), Manajemen Proyek Konstruksi, Pengadaan Barang/Jasa Konstruksi (Perpres 16/2018 jo. 12/2021), dan UU Jasa Konstruksi",
    kisiBatch2:
      "Audit Pekerjaan Konstruksi & Infrastruktur, Pemeriksaan Fisik & Volume Pekerjaan, Evaluasi RAB/HPS & Spesifikasi Teknis Sipil, serta Klaim & Denda Keterlambatan Kontrak",
  },
  {
    name: "Analis Keuangan Pusat dan Daerah Ahli Pertama",
    group: "Pengawasan & Keuangan",
    kisiBatch1:
      "Kebijakan Fiskal & Perimbangan Keuangan Pusat-Daerah (UU HKPD / UU 1/2022), Pengelolaan APBN/APBD, Perencanaan & Penganggaran Berbasis Kinerja",
    kisiBatch2:
      "Akuntansi Pemerintahan (SAP Akrual), Analisis Laporan Keuangan Pemerintah (LRA, Neraca, LO, LPE), Pajak & Retribusi Daerah, serta Transfer ke Daerah (TKD)",
  },
  {
    name: "Analis Kebijakan Ahli Pertama",
    group: "Kebijakan & Perencanaan",
    kisiBatch1:
      "Siklus Kebijakan Publik (Agenda Setting, Formulasi, Adopsi, Implementasi, Evaluasi), Analisis Masalah Publik, dan Metode Riset Kebijakan (Kuantitatif & Kualitatif)",
    kisiBatch2:
      "Penyusunan Policy Brief & Policy Paper, Regulatory Impact Assessment (RIA), Analisis Biaya-Manfaat (Cost-Benefit Analysis), serta Advokasi & Komunikasi Kebijakan",
  },
  {
    name: "Perencana Ahli Pertama",
    group: "Kebijakan & Perencanaan",
    kisiBatch1:
      "Sistem Perencanaan Pembangunan Nasional (UU 25/2004), RPJPN, RPJMN/RPJMD, Renstra, Renja, dan Sinkronisasi Perencanaan-Penganggaran",
    kisiBatch2:
      "SAKIP & Indikator Kinerja Utama (IKU), Pengukuran & Evaluasi Program Pembangunan, Analisis Ekonomi Regional/Sektoral, serta Manajemen Proyek Pemerintah",
  },
  {
    name: "Analis Sumber Daya Manusia Aparatur Ahli Pertama",
    group: "Manajemen ASN",
    kisiBatch1:
      "UU Nomor 20 Tahun 2023 tentang ASN, Manajemen PNS & PPPK (PP 11/2017 jo. PP 17/2020 & PP 49/2018), Sistem Merit, serta Core Values ASN BerAKHLAK",
    kisiBatch2:
      "Analisis Jabatan (Anjab) & Analisis Beban Kerja (ABK), Manajemen Talenta & Pola Karier ASN, Penilaian Kinerja (PermenPANRB 6/2022), serta Disiplin PNS (PP 94/2021)",
  },
  {
    name: "Pengelola Pengadaan Barang/Jasa Ahli Pertama",
    group: "Pengadaan & Logistik",
    kisiBatch1:
      "Perpres 16/2018 jo. Perpres 12/2021 tentang Pengadaan Barang/Jasa Pemerintah, Prinsip & Etika Pengadaan, Perencanaan Pengadaan, dan Penyusunan HPS/Spesifikasi Teknis",
    kisiBatch2:
      "Pemilihan Penyedia (E-Purchasing/E-Katalog, Tender, Seleksi, Penunjukan Langsung), Pengelolaan Kontrak PBJ, Swakelola, serta Manajemen Risiko & Sengketa Kontrak",
  },
  {
    name: "Statistisi Ahli Pertama",
    group: "Data & Statistik",
    kisiBatch1:
      "Statistika Deskriptif & Inferensia, Teori Peluang, Teknik Sampling & Survei Rumah Tangga/Instansi, serta Rancangan Percobaan & Regresi",
    kisiBatch2:
      "Sistem Statistik Nasional (UU 16/1997), Satu Data Indonesia, Pengolahan & Visualisasi Data, Indikator Makroekonomi/Sosial, serta Quality Assurance Data Statistik",
  },
  {
    name: "Pranata Hubungan Masyarakat Ahli Pertama",
    group: "Komunikasi & Publikasi",
    kisiBatch1:
      "Teori Komunikasi Publik & Kehumasan Pemerintah, Manajemen Isu & Krisis Komunikasi, Keterbukaan Informasi Publik (UU 14/2008 / KIP), serta Riset Opini Publik",
    kisiBatch2:
      "Strategi Komunikasi Digital & Media Sosial Instansi, Penulisan Siaran Pers & Editorial, Manajemen Media Relations, Protokoler, dan Kampanye Publik",
  },
  {
    name: "Arsiparis Ahli Pertama",
    group: "Kearsipan & Administrasi",
    kisiBatch1:
      "UU Nomor 43 Tahun 2009 tentang Kearsipan, Siklus Hidup Arsip (Penciptaan, Penggunaan, Pemeliharaan, Penyusutan), Tata Naskah Dinas, dan Klasifikasi Arsip",
    kisiBatch2:
      "Jadwal Retensi Arsip (JRA), Penilaian & Akuisisi Arsip Statis, Pengelolaan Arsip Dinamis & Elektronik (SRIKANDI), serta Preservasi & Autentikasi Arsip Digital",
  },
  {
    name: "Dokter Ahli Pertama",
    group: "Kesehatan",
    kisiBatch1:
      "Standar Kompetensi Dokter Indonesia (SKDI), Ilmu Penyakit Dalam, Bedah Dasar, Obstetri & Ginekologi, Pediatri, serta Kegawatdaruratan Medis",
    kisiBatch2:
      "Kesehatan Masyarakat & Kedokteran Pencegahan, Farmakologi Klinis, Etika Kedokteran & Hukum Kesehatan (UU 17/2023), serta Sistem JKN & Manajemen Puskesmas/RS",
  },
  {
    name: "Perawat Ahli Pertama",
    group: "Kesehatan",
    kisiBatch1:
      "Proses Asuhan Keperawatan (Pengkajian, Diagnosis SDKI, Luaran SLKI, Intervensi SIKI), Keperawatan Medikal Bedah, Gawat Darurat, dan Kritis",
    kisiBatch2:
      "Keperawatan Komunitas, Jiwa, Maternitas & Anak, Keselamatan Pasien (Patient Safety), Pencegahan & Pengendalian Infeksi (PPI), serta Etika Keperawatan",
  },
  {
    name: "Guru Ahli Pertama",
    group: "Pendidikan",
    kisiBatch1:
      "Kompetensi Pedagogik (Kurikulum Merdeka, Pembelajaran Berdiferensiasi, Asesmen Formatif/Sumatif, Modul Ajar), Teori Belajar, dan Psikologi Perkembangan Peserta Didik",
    kisiBatch2:
      "Kompetensi Profesional & Literasi/Numerasi, Pengelolaan Kelas Inklusif, Pemanfaatan Teknologi Pendidikan, Penelitian Tindakan Kelas (PTK), dan Kode Etik Guru",
  },
];

export function getSkbKisiForJabatan(
  jabatan: string,
  instansi: string
): { kisiBatch1: string; kisiBatch2: string; matchedGroup: string } {
  const normalized = jabatan.trim().toLowerCase();
  const exact = SSCASN_JABATAN_LIST.find(
    (j) => j.name.toLowerCase() === normalized
  );
  if (exact) {
    return {
      kisiBatch1: exact.kisiBatch1,
      kisiBatch2: exact.kisiBatch2,
      matchedGroup: exact.group,
    };
  }

  const partial = SSCASN_JABATAN_LIST.find(
    (j) =>
      normalized.includes(j.name.toLowerCase()) ||
      j.name.toLowerCase().includes(normalized)
  );
  if (partial) {
    return {
      kisiBatch1: partial.kisiBatch1,
      kisiBatch2: partial.kisiBatch2,
      matchedGroup: partial.group,
    };
  }

  return {
    matchedGroup: "Teknis Umum Instansi",
    kisiBatch1: `Kompetensi teknis dasar, regulasi terbaru, standar kompetensi jabatan (SKJ) KemenPAN-RB untuk "${jabatan}" di lingkungan "${instansi}", serta UU ASN 20/2023 & tata kelola pemerintahan`,
    kisiBatch2: `Studi kasus teknis mendalam, analisis masalah operasional, standar operasional prosedur (SOP), dan implementasi layanan jabatan "${jabatan}" pada "${instansi}"`,
  };
}
