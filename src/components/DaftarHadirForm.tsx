import React, { useMemo, useState } from 'react';
import { Check, Plus, Search, Trash2, X } from 'lucide-react';
import { QUICK_OPD_PRESETS } from '../data/defaultRisalah';
import { DewanMember, UndanganGuest, UndanganMode } from '../types/risalah';

interface DaftarHadirFormProps {
  dewan: DewanMember[];
  undangan: UndanganGuest[];
  jenisUndangan: UndanganMode;
  onToggleDewan: (no: number) => void;
  onSetAllDewan: (hadir: boolean) => void;
  onChangeJenisUndangan: (mode: UndanganMode) => void;
  onAddUndangan: (nama: string, jabatan: string) => void;
  onRemoveUndangan: (id: string) => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const DaftarHadirForm: React.FC<DaftarHadirFormProps> = ({
  dewan,
  undangan,
  jenisUndangan,
  onToggleDewan,
  onSetAllDewan,
  onChangeJenisUndangan,
  onAddUndangan,
  onRemoveUndangan,
  onToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [newOpdNama, setNewOpdNama] = useState('');
  const [newOpdJabatan, setNewOpdJabatan] = useState('');

  const hadirCount = useMemo(
    () => dewan.filter((d) => d.hadir).length,
    [dewan]
  );
  const tidakHadirCount = dewan.length - hadirCount;

  const filteredDewan = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return dewan;
    return dewan.filter(
      (d) =>
        d.nama.toLowerCase().includes(q) ||
        d.jabatan.toLowerCase().includes(q)
    );
  }, [dewan, searchQuery]);

  const handleAddCustomOpd = () => {
    const jab = newOpdJabatan.trim();
    if (!jab) {
      onToast('info', 'Isi jabatan atau nama OPD terlebih dahulu.');
      return;
    }
    onAddUndangan(newOpdNama.trim() || '-', jab);
    setNewOpdNama('');
    setNewOpdJabatan('');
  };

  return (
    <div className="space-y-5">
      {/* Section g: 35 Anggota DPRD */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              g. Daftar Hadir Pimpinan & Anggota DPRD (35 Orang)
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 font-mono-tabular">
              <span className="font-semibold text-emerald-700">
                {hadirCount} Hadir
              </span>
              <span className="mx-1.5 text-slate-400">·</span>
              <span className="font-semibold text-rose-700">
                {tidakHadirCount} Tidak Hadir
              </span>
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSetAllDewan(true)}
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 whitespace-nowrap"
            >
              Hadir Semua
            </button>
            <button
              type="button"
              onClick={() => onSetAllDewan(false)}
              className="rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200 whitespace-nowrap"
            >
              Kosongkan
            </button>
          </div>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama Pimpinan atau Anggota DPRD..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
          />
        </div>

        <div className="max-h-72 overflow-y-auto rounded-lg border border-slate-200 bg-white divide-y divide-slate-100">
          {filteredDewan.length === 0 ? (
            <div className="px-4 py-6 text-center text-xs text-slate-500">
              Tidak ada nama anggota yang cocok dengan pencarian.
            </div>
          ) : (
            filteredDewan.map((item) => (
              <label
                key={item.no}
                className="flex items-center justify-between gap-2 px-3 py-2 text-xs hover:bg-slate-50 cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={item.hadir}
                    onChange={() => onToggleDewan(item.no)}
                    className="h-4 w-4 rounded border-slate-300 text-[#1E3A5F] shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-medium text-slate-900 truncate">
                      <span className="font-mono-tabular text-slate-500 mr-1">
                        {item.no}.
                      </span>
                      {item.nama}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {item.jabatan}
                    </div>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-semibold shrink-0 ${
                    item.hadir ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {item.hadir ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <X className="h-3.5 w-3.5" />
                  )}
                  <span>{item.hadir ? 'Hadir' : 'Tidak Hadir'}</span>
                </span>
              </label>
            ))
          )}
        </div>
      </div>

      {/* Section h: Undangan / Eksekutif / OPD */}
      <div className="space-y-3 border-t border-slate-200 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">
            h. Undangan / Eksekutif / OPD yang Hadir
          </h3>
          <select
            value={jenisUndangan}
            onChange={(e) =>
              onChangeJenisUndangan(
                e.target.value === 'ada' ? 'ada' : 'tidak_ada'
              )
            }
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-[#1E3A5F] focus:outline-none"
          >
            <option value="tidak_ada">Rapat Internal (Tidak Ada)</option>
            <option value="ada">Paripurna / Rapat Kerja (Ada OPD)</option>
          </select>
        </div>

        {jenisUndangan === 'ada' && (
          <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-xs font-medium text-slate-700">
              Tambah Cepat Jajaran Eksekutif / OPD Kabupaten Jembrana:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_OPD_PRESETS.map((preset) => (
                <button
                  key={preset.jabatan}
                  type="button"
                  onClick={() => onAddUndangan('-', preset.jabatan)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-800 transition-colors hover:bg-slate-100"
                >
                  <Plus className="h-3 w-3 text-slate-500" />
                  <span>{preset.label}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-12 gap-2 pt-1">
              <input
                type="text"
                value={newOpdNama}
                onChange={(e) => setNewOpdNama(e.target.value)}
                placeholder="Nama Pejabat (Opsional)"
                className="col-span-5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
              />
              <input
                type="text"
                value={newOpdJabatan}
                onChange={(e) => setNewOpdJabatan(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomOpd();
                  }
                }}
                placeholder="Jabatan / Instansi OPD"
                className="col-span-5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddCustomOpd}
                aria-label="Tambah Undangan"
                className="col-span-2 inline-flex items-center justify-center rounded-lg bg-slate-900 text-white transition-colors hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {undangan.length > 0 && (
              <div className="max-h-44 overflow-y-auto space-y-1.5 pt-1">
                {undangan.map((u, idx) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs"
                  >
                    <div className="min-w-0 truncate">
                      <span className="font-mono-tabular text-slate-500 mr-1.5">
                        {idx + 1}.
                      </span>
                      <span className="font-semibold text-slate-900">
                        {u.jabatan}
                      </span>
                      {u.nama !== '-' && (
                        <span className="text-slate-500"> ({u.nama})</span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveUndangan(u.id)}
                      aria-label={`Hapus ${u.jabatan}`}
                      className="rounded p-1 text-rose-600 hover:bg-rose-50 hover:text-rose-800 shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
