import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileDown,
  FileText,
  Info,
  PenSquare,
  Printer,
  RotateCcw,
  Share2,
  XCircle,
} from 'lucide-react';
import { AudioRecorderPanel } from './components/AudioRecorderPanel';
import { DaftarHadirForm } from './components/DaftarHadirForm';
import { InfoRapatForm } from './components/InfoRapatForm';
import { IsiRisalahForm } from './components/IsiRisalahForm';
import { RisalahPreview } from './components/RisalahPreview';
import { SpeakerModal } from './components/SpeakerModal';
import { createInitialState, MEETING_TEMPLATES } from './data/defaultRisalah';
import {
  MobileView,
  RisalahFields,
  RisalahState,
  TabId,
  ToastMessage,
  UndanganMode,
} from './types/risalah';
import { exportRisalahToWord } from './utils/formatters';

const STORAGE_KEY = 'erisalah_jembrana_state_v2';

const STEPS: Array<{ id: TabId; label: string; navLabel: string }> = [
  { id: 'audio', label: 'Langkah 1 · Rekaman & Transkrip', navLabel: '1. Rekaman' },
  { id: 'info', label: 'Langkah 2 · Identitas Rapat', navLabel: '2. Info Rapat' },
  { id: 'isi', label: 'Langkah 3 · Isi Risalah', navLabel: '3. Isi Risalah' },
  { id: 'hadir', label: 'Langkah 4 · Daftar Hadir', navLabel: '4. Daftar Hadir' },
];

function loadSavedState(): RisalahState {
  const fallback = createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<RisalahState>;
    return {
      fields: { ...fallback.fields, ...(parsed.fields ?? {}) },
      dewan:
        Array.isArray(parsed.dewan) && parsed.dewan.length > 0
          ? parsed.dewan
          : fallback.dewan,
      undangan: Array.isArray(parsed.undangan) ? parsed.undangan : [],
      photoDataUrl:
        typeof parsed.photoDataUrl === 'string' ? parsed.photoDataUrl : '',
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const [state, setState] = useState<RisalahState>(loadSavedState);
  const [activeTab, setActiveTab] = useState<TabId>('audio');
  const [mobileView, setMobileView] = useState<MobileView>('edit');
  const [rawTranscript, setRawTranscript] = useState('');
  const [speakerModalOpen, setSpeakerModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [isExportingWord, setIsExportingWord] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const printAreaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const addToast = useCallback(
    (type: ToastMessage['type'], text: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, type, text }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const handleFieldChange = useCallback(
    <K extends keyof RisalahFields>(key: K, value: RisalahFields[K]) => {
      setState((prev) => ({
        ...prev,
        fields: {
          ...prev.fields,
          [key]: value,
        },
      }));
    },
    []
  );

  const handleApplyTemplate = useCallback(
    (templateId: string) => {
      const tpl = MEETING_TEMPLATES.find((t) => t.id === templateId);
      if (!tpl) return;
      setState((prev) => ({
        ...prev,
        fields: {
          ...prev.fields,
          judul: tpl.judul,
          jenis: tpl.jenis,
          jenisUndangan: tpl.jenisUndangan,
          acara: tpl.acara,
        },
      }));
      addToast('success', `Template "${tpl.label}" diterapkan.`);
    },
    [addToast]
  );

  const handleAppendPembahasan = useCallback((formattedText: string) => {
    setState((prev) => ({
      ...prev,
      fields: {
        ...prev.fields,
        pembahasan: prev.fields.pembahasan.trim()
          ? `${prev.fields.pembahasan.trim()}\n\n${formattedText.trim()}`
          : formattedText.trim(),
      },
    }));
    setActiveTab('isi');
  }, []);

  const handleToggleDewan = useCallback((no: number) => {
    setState((prev) => ({
      ...prev,
      dewan: prev.dewan.map((member) =>
        member.no === no ? { ...member, hadir: !member.hadir } : member
      ),
    }));
  }, []);

  const handleSetAllDewan = useCallback((hadir: boolean) => {
    setState((prev) => ({
      ...prev,
      dewan: prev.dewan.map((member) => ({ ...member, hadir })),
    }));
  }, []);

  const handleChangeJenisUndangan = useCallback((mode: UndanganMode) => {
    setState((prev) => ({
      ...prev,
      fields: { ...prev.fields, jenisUndangan: mode },
    }));
  }, []);

  const handleAddUndangan = useCallback((nama: string, jabatan: string) => {
    setState((prev) => ({
      ...prev,
      undangan: [
        ...prev.undangan,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          nama,
          jabatan,
          ket: 'Hadir',
        },
      ],
    }));
  }, []);

  const handleRemoveUndangan = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      undangan: prev.undangan.filter((u) => u.id !== id),
    }));
  }, []);

  const handleSelectSpeaker = useCallback((speakerName: string) => {
    setState((prev) => ({
      ...prev,
      fields: {
        ...prev.fields,
        pembahasan: `${prev.fields.pembahasan.trimEnd()}${
          prev.fields.pembahasan.trim() ? '\n\n' : ''
        }${speakerName}:\n`,
      },
    }));
    setSpeakerModalOpen(false);
  }, []);

  const handleConfirmReset = useCallback(() => {
    const initial = createInitialState();
    setState(initial);
    setRawTranscript('');
    localStorage.removeItem(STORAGE_KEY);
    setResetModalOpen(false);
    addToast('info', 'Formulir dikembalikan ke contoh bawaan Risalah Paripurna.');
  }, [addToast]);

  const handleExportWord = async () => {
    if (!printAreaRef.current) return;
    setIsExportingWord(true);
    try {
      await exportRisalahToWord(printAreaRef.current, state.fields.tanggal);
      addToast('success', 'Dokumen Word (.doc) berhasil diunduh.');
    } catch {
      addToast('error', 'Gagal mengekspor dokumen ke format Word.');
    } finally {
      setIsExportingWord(false);
    }
  };

  const handleShareLink = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      addToast('success', 'Tautan aplikasi disalin. Siap dibagikan untuk uji coba.');
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        addToast('success', 'Tautan aplikasi disalin. Siap dibagikan untuk uji coba.');
      } catch {
        addToast('info', `Salin tautan berikut: ${url}`);
      }
      document.body.removeChild(textarea);
    }
  };

  const handleNavClick = (tabId: TabId) => {
    setActiveTab(tabId);
    setMobileView('edit');
  };

  const currentStepIdx = STEPS.findIndex((s) => s.id === activeTab);
  const currentStep = STEPS[currentStepIdx] ?? STEPS[0];
  const hadirCount = useMemo(
    () => state.dewan.filter((d) => d.hadir).length,
    [state.dewan]
  );

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-slate-900 print:bg-white">
      {/* Top Bar Contract: 1 row, 3 zones (Wordmark | 4 Nav Steps | 1 Primary CTA) */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 py-3.5">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('audio');
            }}
            className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            e-Risalah DPRD Jembrana
          </a>

          <nav
            aria-label="Langkah penyusunan risalah"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            {STEPS.map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => handleNavClick(step.id)}
                className={`whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
                  activeTab === step.id
                    ? 'border-[#1E3A5F] text-slate-900 font-semibold'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                {step.navLabel}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#162C49] whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>PDF / Cetak</span>
          </button>
        </div>
      </header>

      {/* Workspace Utility Bar: Quick Templates + Document Actions */}
      <div className="no-print border-b border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <label htmlFor="quick-template" className="font-medium text-slate-800">
              Template Rapat:
            </label>
            <select
              id="quick-template"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  handleApplyTemplate(e.target.value);
                  e.target.value = '';
                }
              }}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 focus:border-[#1E3A5F] focus:outline-none"
            >
              <option value="" disabled>
                Pilih jenis rapat...
              </option>
              {MEETING_TEMPLATES.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.label}
                </option>
              ))}
            </select>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              {hadirCount}/{state.dewan.length} Hadir
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleShareLink}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap"
            >
              <Share2 className="h-3.5 w-3.5 text-[#1E3A5F]" />
              <span>Bagikan</span>
            </button>
            <button
              type="button"
              onClick={handleExportWord}
              disabled={isExportingWord}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 disabled:opacity-50 whitespace-nowrap"
            >
              <FileDown className="h-3.5 w-3.5 text-[#1E3A5F]" />
              <span>{isExportingWord ? 'Menyiapkan...' : 'Ekspor Word (.doc)'}</span>
            </button>
            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Mobile Form vs Preview Toggle */}
        <div className="lg:hidden grid grid-cols-2 border-t border-slate-200 bg-white text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMobileView('edit')}
            className={`inline-flex items-center justify-center gap-1.5 py-2.5 border-b-2 transition-colors ${
              mobileView === 'edit'
                ? 'border-[#1E3A5F] text-[#1E3A5F]'
                : 'border-transparent text-slate-500'
            }`}
          >
            <PenSquare className="h-3.5 w-3.5" />
            <span>Isi Risalah</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileView('preview')}
            className={`inline-flex items-center justify-center gap-1.5 py-2.5 border-b-2 transition-colors ${
              mobileView === 'preview'
                ? 'border-[#1E3A5F] text-[#1E3A5F]'
                : 'border-transparent text-slate-500'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Lihat Dokumen</span>
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <main className="mx-auto max-w-[1440px] px-3 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start print:block print:max-w-none print:p-0">
        {/* Left Panel: Guided 4-Step Editor */}
        <section
          aria-label="Panel penyuntingan risalah"
          className={`no-print lg:col-span-5 space-y-3 ${
            mobileView === 'edit' ? 'block' : 'hidden lg:block'
          }`}
        >
          {/* Compact Mobile Step Switcher (only shown on < md where top nav is hidden) */}
          <div className="md:hidden grid grid-cols-4 gap-1 rounded-xl border border-slate-200 bg-white p-1">
            {STEPS.map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveTab(step.id)}
                className={`rounded-lg px-1.5 py-2 text-[11px] font-semibold transition-colors truncate ${
                  activeTab === step.id
                    ? 'bg-[#1E3A5F] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {step.navLabel}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold text-[#1E3A5F]">
                {currentStep.label}
              </span>
              <span>Tersimpan otomatis</span>
            </div>

            {activeTab === 'audio' && (
              <AudioRecorderPanel
                dewan={state.dewan}
                undangan={state.undangan}
                rawTranscript={rawTranscript}
                onRawTranscriptChange={setRawTranscript}
                onAppendPembahasan={handleAppendPembahasan}
                onToast={addToast}
              />
            )}

            {activeTab === 'info' && (
              <InfoRapatForm
                fields={state.fields}
                hasCustomPhoto={Boolean(state.photoDataUrl)}
                onFieldChange={handleFieldChange}
                onPhotoUpload={(dataUrl) => {
                  setState((prev) => ({ ...prev, photoDataUrl: dataUrl }));
                  addToast('success', 'Foto dokumentasi rapat diperbarui.');
                }}
                onResetPhoto={() => {
                  setState((prev) => ({ ...prev, photoDataUrl: '' }));
                  addToast('info', 'Foto dikembalikan ke dokumentasi bawaan.');
                }}
              />
            )}

            {activeTab === 'isi' && (
              <IsiRisalahForm
                fields={state.fields}
                onFieldChange={handleFieldChange}
                onOpenSpeakerModal={() => setSpeakerModalOpen(true)}
                onToast={addToast}
              />
            )}

            {activeTab === 'hadir' && (
              <DaftarHadirForm
                dewan={state.dewan}
                undangan={state.undangan}
                jenisUndangan={state.fields.jenisUndangan}
                onToggleDewan={handleToggleDewan}
                onSetAllDewan={handleSetAllDewan}
                onChangeJenisUndangan={handleChangeJenisUndangan}
                onAddUndangan={handleAddUndangan}
                onRemoveUndangan={handleRemoveUndangan}
                onToast={addToast}
              />
            )}

            {/* Linear Step Footer Navigation */}
            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <button
                type="button"
                disabled={currentStepIdx <= 0}
                onClick={() => setActiveTab(STEPS[currentStepIdx - 1].id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Sebelumnya</span>
              </button>

              {currentStepIdx < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setActiveTab(STEPS[currentStepIdx + 1].id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#162C49]"
                >
                  <span>Lanjut</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Selesai & Cetak PDF</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Right Panel: Live A4 Document Preview */}
        <section
          aria-label="Pratinjau dokumen risalah A4"
          className={`lg:col-span-7 overflow-x-auto pb-8 print:overflow-visible print:p-0 ${
            mobileView === 'preview' ? 'block' : 'hidden lg:block'
          }`}
        >
          <RisalahPreview state={state} printRef={printAreaRef} />
        </section>
      </main>

      {/* Speaker Quick-Insert Modal */}
      <SpeakerModal
        open={speakerModalOpen}
        dewan={state.dewan}
        onClose={() => setSpeakerModalOpen(false)}
        onSelectSpeaker={handleSelectSpeaker}
      />

      {/* Reset Confirmation Modal */}
      {resetModalOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi reset formulir"
        >
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-xl space-y-4">
            <div className="space-y-1.5">
              <h3 className="text-sm font-semibold text-slate-900">
                Kembalikan Contoh Data Risalah?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Seluruh isian yang tersimpan saat ini akan dikembalikan ke contoh bawaan Rapat Paripurna DPRD Kabupaten Jembrana.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-500"
              >
                Ya, Reset Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div className="no-print fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs font-medium shadow-lg ${
                toast.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : toast.type === 'error'
                    ? 'border-rose-200 bg-rose-50 text-rose-900'
                    : 'border-slate-200 bg-white text-slate-800'
              }`}
            >
              {toast.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : toast.type === 'error' ? (
                <XCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
              ) : (
                <Info className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
              )}
              <span>{toast.text}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
