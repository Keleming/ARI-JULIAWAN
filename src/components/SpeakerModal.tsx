import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { EXTRA_SPEAKER_PRESETS } from '../data/defaultRisalah';
import { DewanMember } from '../types/risalah';

interface SpeakerModalProps {
  open: boolean;
  dewan: DewanMember[];
  onClose: () => void;
  onSelectSpeaker: (name: string) => void;
}

export const SpeakerModal: React.FC<SpeakerModalProps> = ({
  open,
  dewan,
  onClose,
  onSelectSpeaker,
}) => {
  const [query, setQuery] = useState('');

  const allSpeakers = useMemo(() => {
    const combined = [...EXTRA_SPEAKER_PRESETS, ...dewan.map((d) => d.nama)];
    const q = query.trim().toLowerCase();
    if (!q) return combined;
    return combined.filter((name) => name.toLowerCase().includes(q));
  }, [dewan, query]);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sisipkan Nama Pembicara"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="text-sm font-semibold text-slate-900">
            Sisipkan Nama Pembicara ke Pembahasan
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama pembicara..."
            autoFocus
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
          />
        </div>

        <div className="max-h-72 overflow-y-auto space-y-1.5 pr-0.5">
          {allSpeakers.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => {
                onSelectSpeaker(name);
                setQuery('');
              }}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-left text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 hover:border-slate-300"
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
