export type TabId = 'audio' | 'info' | 'isi' | 'hadir';
export type MobileView = 'edit' | 'preview';
export type UndanganMode = 'tidak_ada' | 'ada';

export interface DewanMember {
  no: number;
  nama: string;
  jabatan: string;
  hadir: boolean;
}

export interface UndanganGuest {
  id: string;
  nama: string;
  jabatan: string;
  ket: string;
}

export interface RisalahFields {
  judul: string;
  jenis: string;
  sifat: 'Terbuka' | 'Tertutup';
  tanggal: string;
  waktuBuka: string;
  tempat: string;
  acara: string;
  waktuTutup: string;
  jabatanPimpinan: string;
  namaPimpinan: string;
  showBsre: boolean;
  pengantar: string;
  pembahasan: string;
  tanyaJawab: string;
  kesimpulan: string;
  jenisUndangan: UndanganMode;
}

export interface RisalahState {
  fields: RisalahFields;
  dewan: DewanMember[];
  undangan: UndanganGuest[];
  photoDataUrl: string;
}

export interface TranscribeProgress {
  active: boolean;
  current: number;
  total: number;
  percent: number;
  label: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}
