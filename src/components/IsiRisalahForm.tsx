import React, { useState } from 'react';
import { Loader2, Sparkles, UserPlus } from 'lucide-react';
import { RisalahFields } from '../types/risalah';
import { postJsonApi } from '../utils/formatters';

interface IsiRisalahFormProps {
  fields: RisalahFields;
  onFieldChange: <K extends keyof RisalahFields>(
    key: K,
    value: RisalahFields[K]
  ) => void;
  onOpenSpeakerModal: () => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const IsiRisalahForm: React.FC<IsiRisalahFormProps> = ({
  fields,
  onFieldChange,
  onOpenSpeakerModal,
  onToast,
}) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateConclusion = async () => {
    if (!fields.pembahasan.trim()) {
      onToast('info', 'Isi bagian Pembahasan terlebih dahulu.');
      return;
    }

    setIsGenerating(true);
    try {
      const data = await postJsonApi<{ text?: string }>(
        '/api/generate-conclusion',
        {
          pembahasan: fields.pembahasan,
          acara: fields.acara,
          tanyaJawab: fields.tanyaJawab,
        }
      );
      if (data.text) {
        onFieldChange('kesimpulan', data.text);
        onToast('success', 'Butir kesimpulan berhasil disusun otomatis.');
      }
    } catch (err) {
      onToast(
        'error',
        err instanceof Error
          ? err.message
          : 'Gagal menyusun kesimpulan otomatis.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Isi Jalannya Sidang
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Bagian a sampai d pada dokumen resmi risalah rapat.
          </p>
        </div>
        <button
          type="button"
          onClick={handleGenerateConclusion}
          disabled={isGenerating}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#162C49] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          {isGenerating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          <span>{isGenerating ? 'Menyusun...' : 'Auto Kesimpulan'}</span>
        </button>
      </div>

      <div className="space-y-1">
        <label
          htmlFor="inp-pengantar"
          className="block text-xs font-semibold text-slate-700"
        >
          a. Kata Pengantar Pimpinan Rapat
        </label>
        <textarea
          id="inp-pengantar"
          rows={5}
          value={fields.pengantar}
          onChange={(e) => onFieldChange('pengantar', e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-xs leading-relaxed text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
        />
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="inp-pembahasan"
            className="text-xs font-semibold text-slate-700"
          >
            b. Pembahasan (Format: NAMA PEMBICARA: Isi)
          </label>
          <button
            type="button"
            onClick={onOpenSpeakerModal}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A5F] hover:underline whitespace-nowrap"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Sisipkan Nama Pembicara</span>
          </button>
        </div>
        <textarea
          id="inp-pembahasan"
          rows={8}
          value={fields.pembahasan}
          onChange={(e) => onFieldChange('pembahasan', e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-xs leading-relaxed text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
        />
      </div>

      <div className="space-y-1">
        <label
          htmlFor="inp-tanyajawab"
          className="block text-xs font-semibold text-slate-700"
        >
          c. Tanya Jawab
        </label>
        <textarea
          id="inp-tanyajawab"
          rows={4}
          value={fields.tanyaJawab}
          onChange={(e) => onFieldChange('tanyaJawab', e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-xs leading-relaxed text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
        />
      </div>

      <div className="space-y-1">
        <label
          htmlFor="inp-kesimpulan"
          className="block text-xs font-semibold text-slate-700"
        >
          d. Penutup / Kesimpulan (Satu baris satu poin)
        </label>
        <textarea
          id="inp-kesimpulan"
          rows={4}
          value={fields.kesimpulan}
          onChange={(e) => onFieldChange('kesimpulan', e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-xs leading-relaxed text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
        />
      </div>
    </div>
  );
};
