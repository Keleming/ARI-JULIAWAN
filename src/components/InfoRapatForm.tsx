import React, { useRef } from 'react';
import { ImagePlus, RotateCcw } from 'lucide-react';
import { RisalahFields } from '../types/risalah';

interface InfoRapatFormProps {
  fields: RisalahFields;
  hasCustomPhoto: boolean;
  onFieldChange: <K extends keyof RisalahFields>(
    key: K,
    value: RisalahFields[K]
  ) => void;
  onPhotoUpload: (dataUrl: string) => void;
  onResetPhoto: () => void;
}

export const InfoRapatForm: React.FC<InfoRapatFormProps> = ({
  fields,
  hasCustomPhoto,
  onFieldChange,
  onPhotoUpload,
  onResetPhoto,
}) => {
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        onPhotoUpload(ev.target.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <div className="border-b border-slate-200 pb-3">
        <h2 className="text-base font-semibold text-slate-900">
          Identitas & Foto Rapat
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Data pada formulir ini otomatis mengisi kop dokumen dan tabel identitas 1–6.
        </p>
      </div>

      {/* Photo Documentation */}
      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-slate-700">
          Foto Dokumentasi Rapat (Bingkai Ganda)
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            <span>Unggah Foto Rapat</span>
          </button>
          {hasCustomPhoto && (
            <button
              type="button"
              onClick={onResetPhoto}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Pakai Foto Bawaan</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Title */}
      <div className="space-y-1">
        <label
          htmlFor="inp-judul"
          className="block text-xs font-semibold text-slate-700"
        >
          Judul Utama Rapat
        </label>
        <input
          id="inp-judul"
          type="text"
          value={fields.judul}
          onChange={(e) => onFieldChange('judul', e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label
            htmlFor="inp-jenis"
            className="block text-xs font-semibold text-slate-700"
          >
            1. Jenis Rapat
          </label>
          <input
            id="inp-jenis"
            type="text"
            value={fields.jenis}
            onChange={(e) => onFieldChange('jenis', e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
          />
        </div>
        <div className="space-y-1">
          <label
            htmlFor="inp-sifat"
            className="block text-xs font-semibold text-slate-700"
          >
            2. Sifat Rapat
          </label>
          <select
            id="inp-sifat"
            value={fields.sifat}
            onChange={(e) =>
              onFieldChange(
                'sifat',
                e.target.value === 'Tertutup' ? 'Tertutup' : 'Terbuka'
              )
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
          >
            <option value="Terbuka">Terbuka</option>
            <option value="Tertutup">Tertutup</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label
            htmlFor="inp-tanggal"
            className="block text-xs font-semibold text-slate-700"
          >
            3. Hari dan Tanggal Rapat
          </label>
          <input
            id="inp-tanggal"
            type="text"
            value={fields.tanggal}
            onChange={(e) => onFieldChange('tanggal', e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
          />
        </div>
        <div className="space-y-1">
          <label
            htmlFor="inp-waktu-buka"
            className="block text-xs font-semibold text-slate-700"
          >
            5. Waktu Pembukaan
          </label>
          <input
            id="inp-waktu-buka"
            type="text"
            value={fields.waktuBuka}
            onChange={(e) => onFieldChange('waktuBuka', e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label
          htmlFor="inp-tempat"
          className="block text-xs font-semibold text-slate-700"
        >
          4. Tempat Rapat
        </label>
        <input
          id="inp-tempat"
          type="text"
          value={fields.tempat}
          onChange={(e) => onFieldChange('tempat', e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
        />
      </div>

      <div className="space-y-1">
        <label
          htmlFor="inp-acara"
          className="block text-xs font-semibold text-slate-700"
        >
          6. Acara Rapat (Satu baris satu agenda)
        </label>
        <textarea
          id="inp-acara"
          rows={3}
          value={fields.acara}
          onChange={(e) => onFieldChange('acara', e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs leading-relaxed text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-200 pt-3">
        <div className="space-y-1">
          <label
            htmlFor="inp-waktu-tutup"
            className="block text-xs font-semibold text-slate-700"
          >
            e. Waktu Penutupan
          </label>
          <input
            id="inp-waktu-tutup"
            type="text"
            value={fields.waktuTutup}
            onChange={(e) => onFieldChange('waktuTutup', e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
          />
        </div>
        <div className="space-y-1">
          <label
            htmlFor="inp-jabatan-pimpinan"
            className="block text-xs font-semibold text-slate-700"
          >
            Jabatan Pimpinan Rapat
          </label>
          <input
            id="inp-jabatan-pimpinan"
            type="text"
            value={fields.jabatanPimpinan}
            onChange={(e) => onFieldChange('jabatanPimpinan', e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
        <div className="space-y-1">
          <label
            htmlFor="inp-nama-pimpinan"
            className="block text-xs font-semibold text-slate-700"
          >
            Nama Pimpinan Rapat
          </label>
          <input
            id="inp-nama-pimpinan"
            type="text"
            value={fields.namaPimpinan}
            onChange={(e) => onFieldChange('namaPimpinan', e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
          />
        </div>
        <label className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={fields.showBsre}
            onChange={(e) => onFieldChange('showBsre', e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-[#1E3A5F]"
          />
          <span>Tampilkan Footer TTE BSrE</span>
        </label>
      </div>
    </div>
  );
};
