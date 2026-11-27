import { DewanMember, RisalahFields, RisalahState } from '../types/risalah';

export const DEFAULT_PHOTO_URL =
  '/src/assets/images/sidang_paripurna_jembrana_1795441273682.jpg';

export const DEFAULT_DEWAN: DewanMember[] = [
  { no: 1, nama: 'Ni Made Sri Sutharmi, S.M', jabatan: 'Ketua', hadir: true },
  { no: 2, nama: 'I Made Sabda, S.M', jabatan: 'Wakil Ketua', hadir: false },
  { no: 3, nama: 'Drs. I Wayan Wardana', jabatan: 'Wakil Ketua', hadir: false },
  { no: 4, nama: 'I Dewa Putu Merta Yasa, S.T', jabatan: 'Anggota', hadir: true },
  { no: 5, nama: 'I Made Putu Yudha Baskara, S.AP', jabatan: 'Anggota', hadir: true },
  { no: 6, nama: 'I Putu Sudiasa', jabatan: 'Anggota', hadir: true },
  { no: 7, nama: 'H. Adrimin', jabatan: 'Anggota', hadir: true },
  { no: 8, nama: 'H. Sajidin', jabatan: 'Anggota', hadir: true },
  { no: 9, nama: 'I Made Gangga Paribasa, S.M', jabatan: 'Anggota', hadir: true },
  { no: 10, nama: 'I Ketut Wijaya', jabatan: 'Anggota', hadir: true },
  { no: 11, nama: 'Luh Putu Diah Puspayanthi, SH.,M.M', jabatan: 'Anggota', hadir: true },
  { no: 12, nama: "Hasbil Ma'ani, S.Pd", jabatan: 'Anggota', hadir: true },
  { no: 13, nama: 'Ni Komang Sri Kendel, S.P', jabatan: 'Anggota', hadir: true },
  { no: 14, nama: 'Firlinand Taufieq', jabatan: 'Anggota', hadir: false },
  { no: 15, nama: 'I Ketut Suastika, S.Sos., MH', jabatan: 'Anggota', hadir: true },
  { no: 16, nama: 'I Made Supartika', jabatan: 'Anggota', hadir: true },
  { no: 17, nama: 'I Wayan Suparta', jabatan: 'Anggota', hadir: true },
  { no: 18, nama: 'I Gede Riawa', jabatan: 'Anggota', hadir: true },
  { no: 19, nama: 'H. Hairul Adib', jabatan: 'Anggota', hadir: false },
  { no: 20, nama: 'Ni Wayan Wirti, S.H', jabatan: 'Anggota', hadir: true },
  { no: 21, nama: 'I Nyoman Sudiasa, SH', jabatan: 'Anggota', hadir: true },
  { no: 22, nama: 'I Ketut Sadwi Darmawan, SE', jabatan: 'Anggota', hadir: false },
  { no: 23, nama: 'Ni Made Artini, S.M', jabatan: 'Anggota', hadir: true },
  { no: 24, nama: 'I Komang Gde Leon Satriana Wijaya, S.M', jabatan: 'Anggota', hadir: true },
  { no: 25, nama: 'I Gusti Putu Putra Legawa, A.Md., Keu', jabatan: 'Anggota', hadir: true },
  { no: 26, nama: 'I Gede Putu Suegardana Cita, SE', jabatan: 'Anggota', hadir: true },
  { no: 27, nama: 'I Nyoman Trisna Wirayudha, SH', jabatan: 'Anggota', hadir: true },
  { no: 28, nama: 'I Kadek Sadnyana', jabatan: 'Anggota', hadir: true },
  { no: 29, nama: 'I Dewa Komang Wiratnadi, ST', jabatan: 'Anggota', hadir: true },
  { no: 30, nama: 'I Kade Joni Asmara Adi Putra, S.AP', jabatan: 'Anggota', hadir: true },
  { no: 31, nama: 'Ir. I Ketut Suastika Yasa', jabatan: 'Anggota', hadir: true },
  { no: 32, nama: 'Adi Oktariana', jabatan: 'Anggota', hadir: true },
  { no: 33, nama: 'I Nengah Budiasa', jabatan: 'Anggota', hadir: true },
  { no: 34, nama: 'H. Muhamad Yunus', jabatan: 'Anggota', hadir: true },
  { no: 35, nama: 'I Gusti Putu Wiradi', jabatan: 'Anggota', hadir: false },
];

export const QUICK_OPD_PRESETS: Array<{ label: string; jabatan: string }> = [
  { label: 'Bupati Jembrana', jabatan: 'Bupati Jembrana' },
  { label: 'Wakil Bupati', jabatan: 'Wakil Bupati Jembrana' },
  { label: 'Sekda', jabatan: 'Sekretaris Daerah Kabupaten Jembrana' },
  { label: 'Sekwan', jabatan: 'Sekretaris DPRD Kabupaten Jembrana' },
  { label: 'Kepala BPKAD', jabatan: 'Kepala BPKAD Kabupaten Jembrana' },
  { label: 'Kepala Bappeda', jabatan: 'Kepala Bappeda Kabupaten Jembrana' },
  { label: 'Kadis PMD', jabatan: 'Kepala Dinas PMD Kabupaten Jembrana' },
  { label: 'Kabag Hukum', jabatan: 'Kepala Bagian Hukum Setda Kab. Jembrana' },
];

export const EXTRA_SPEAKER_PRESETS: string[] = [
  'PIMPINAN RAPAT',
  'FORUM RAPAT',
  'Sukri, S.Sos (Kepala Bagian Persidangan dan Perundang-undangan)',
  'Bupati Jembrana',
  'Wakil Bupati Jembrana',
  'Sekretaris Daerah Kabupaten Jembrana',
  'Sekretaris DPRD Kabupaten Jembrana',
];

export const DEFAULT_FIELDS: RisalahFields = {
  judul: 'RISALAH RAPAT PARIPURNA',
  jenis: 'Rapat Paripurna',
  sifat: 'Terbuka',
  tanggal: 'Kamis, 1 Oktober 2026',
  waktuBuka: 'Pukul 09.30 Wita',
  tempat: 'Ruang Rapat DPRD Kabupaten Jembrana',
  acara:
    '- Penetapan Propemperda Tahun 2027.\n- Penetapan Renja DPRD Tahun 2027.\n- Laporan Pansus HPL Gilimanuk.',
  waktuTutup: 'Pukul 12.00 Wita',
  jabatanPimpinan: 'Ketua DPRD Kabupaten Jembrana',
  namaPimpinan: 'Ni Made Sri Sutharmi, S.M',
  showBsre: true,
  pengantar: `Yth. Sdr. Pimpinan dan Anggota DPRD Kabupaten Jembrana;
Sdr. Sekwan beserta Staf yang kami hormati pula.

Om Swastyastu
Assalamu'alaikum Warohmatulohi Wabarokatuh
Salam Sejahtera

Terlebih dahulu sebelum pertemuan ini kita mulai, marilah kita panjatkan puji syukur kehadapan Tuhan Yang Maha Esa/Ida Sanghyang Widhi Wasa, oleh karena berkat rahmat dan karunia-Nya kita dapat bertemu kembali dalam Rapat Paripurna hari ini.

Saudara - saudara sekalian yang saya hormati;
Demikianlah Agenda Rapat Paripurna yang perlu kita bahas pada hari ini, selanjutnya saya mohon pendapat Saudara - saudara sekalian apakah agenda tersebut dapat disetujui?
Pimpinan rapat : Terima kasih.....Tok.`,
  pembahasan: `PIMPINAN RAPAT:
Terima kasih. Kita lanjut ke agenda berikutnya, Bapak/Ibu, yaitu penyampaian rancangan kerja DPRD Tahun 2027. Untuk itu, Pak Kabag, silakan membacakan hasil kerja yang sudah diinput atau diberikan oleh masing-masing AKD.

Sukri, S.Sos (Kepala Bagian Persidangan dan Perundang-undangan):
Terima kasih, Ibu Ketua. Om Swastiastu. Assalamualaikum warahmatullahi wabarakatuh. Saya laporkan Renja DPRD dihimpun dari Renja alat kelengkapan DPRD dan telah dilakukan harmonisasi oleh Sekretariat DPRD serta disampaikan di Banggar.

FORUM RAPAT:
Sepakat.`,
  tanyaJawab: `H. Muhamad Yunus :
Izin Pimpinan, menyampaikan masukan terkait penjadwalan dan sinkronisasi anggaran kegiatan Dewan agar berjalan lancar sesuai ketentuan.

PIMPINAN RAPAT:
Baik, terima kasih atas masukannya. Nanti akan kita koordinasikan bersama Banggar dan Sekretariat DPRD.`,
  kesimpulan: `Pimpinan dan Anggota DPRD Kabupaten Jembrana menyepakati menetapkan Rencana Kerja DPRD Kabupaten Jembrana Tahun 2027.
Pimpinan dan Anggota DPRD Kabupaten Jembrana menyepakati menetapkan Program Pembentukan Perda Kabupaten Jembrana Tahun 2027.
Pansus HPL Gilimanuk telah menyampaikan hasil kerjanya di Rapat Paripurna.
Dari Laporan Pansus HPL Gilimanuk, Pimpinan dan Anggota DPRD Kabupaten Jembrana sepakat menyetujui usulan Bupati untuk melepaskan sebagian HPL Gilimanuk. Hasil kesepakatan dituangkan dalam Keputusan DPRD untuk nantinya disampaikan kepada Bupati Jembrana.`,
  jenisUndangan: 'tidak_ada',
};

export interface MeetingTemplate {
  id: string;
  label: string;
  judul: string;
  jenis: string;
  jenisUndangan: 'ada' | 'tidak_ada';
  acara: string;
}

export const MEETING_TEMPLATES: MeetingTemplate[] = [
  {
    id: 'paripurna',
    label: 'Rapat Paripurna',
    judul: 'RISALAH RAPAT PARIPURNA',
    jenis: 'Rapat Paripurna',
    jenisUndangan: 'ada',
    acara:
      '- Penyampaian / Penetapan Agenda Rapat Paripurna.\n- Pembahasan dan Pengambilan Keputusan.',
  },
  {
    id: 'komisi',
    label: 'Rapat Komisi',
    judul: 'RISALAH RAPAT KOMISI',
    jenis: 'Rapat Kerja Komisi',
    jenisUndangan: 'ada',
    acara:
      '- Rapat Kerja / Dengar Pendapat bersama Perangkat Daerah terkait.\n- Tanya Jawab dan Penyusunan Rekomendasi Komisi.',
  },
  {
    id: 'banggar',
    label: 'Rapat Banggar',
    judul: 'RISALAH RAPAT BADAN ANGGARAN',
    jenis: 'Rapat Badan Anggaran',
    jenisUndangan: 'ada',
    acara:
      '- Pembahasan Kebijakan Umum Anggaran (KUA) dan PPAS / RAPBD.\n- Sinkronisasi Program dengan TAPD.',
  },
  {
    id: 'banmus',
    label: 'Rapat Banmus',
    judul: 'RISALAH RAPAT BADAN MUSYAWARAH',
    jenis: 'Rapat Badan Musyawarah',
    jenisUndangan: 'tidak_ada',
    acara: '- Penjadwalan dan Penetapan Agenda Kegiatan DPRD.',
  },
  {
    id: 'pansus',
    label: 'Rapat Pansus',
    judul: 'RISALAH RAPAT PANITIA KHUSUS',
    jenis: 'Rapat Panitia Khusus (Pansus)',
    jenisUndangan: 'ada',
    acara:
      '- Pendalaman Materi Ranperda / Laporan Hasil Kerja Pansus.\n- Perumusan Kesimpulan Pansus.',
  },
];

export function createInitialState(): RisalahState {
  return {
    fields: { ...DEFAULT_FIELDS },
    dewan: DEFAULT_DEWAN.map((d) => ({ ...d })),
    undangan: [],
    photoDataUrl: '',
  };
}
