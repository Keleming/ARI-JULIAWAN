import React, { useEffect, useRef, useState } from 'react';
import {
  FileAudio,
  Loader2,
  Mic,
  Sparkles,
  Square,
  Upload,
  Wand2,
} from 'lucide-react';
import { DewanMember, TranscribeProgress, UndanganGuest } from '../types/risalah';
import {
  blobToBase64,
  formatDuration,
  formatTranscriptLocally,
  postJsonApi,
} from '../utils/formatters';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface AudioRecorderPanelProps {
  dewan: DewanMember[];
  undangan: UndanganGuest[];
  rawTranscript: string;
  onRawTranscriptChange: (val: string) => void;
  onAppendPembahasan: (formattedText: string) => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const AudioRecorderPanel: React.FC<AudioRecorderPanelProps> = ({
  dewan,
  undangan,
  rawTranscript,
  onRawTranscriptChange,
  onAppendPembahasan,
  onToast,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [livePreview, setLivePreview] = useState('');
  const [levels, setLevels] = useState<number[]>([18, 28, 22, 32, 20, 26, 18]);
  const [isFormatting, setIsFormatting] = useState(false);
  const [progress, setProgress] = useState<TranscribeProgress>({
    active: false,
    current: 0,
    total: 0,
    percent: 0,
    label: '',
  });

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (animFrameRef.current) window.cancelAnimationFrame(animFrameRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const processAudioBlobWithChunking = async (
    blob: Blob,
    fileName: string
  ) => {
    const CHUNK_SIZE = 2.5 * 1024 * 1024;
    const totalChunks = Math.max(1, Math.ceil(blob.size / CHUNK_SIZE));
    const speakersHint = dewan.map((d) => d.nama).join(', ');
    let combinedResult = '';

    setProgress({
      active: true,
      current: 0,
      total: totalChunks,
      percent: 5,
      label: `Menyiapkan segmen audio (${fileName})...`,
    });

    for (let i = 0; i < totalChunks; i++) {
      const pct = Math.max(8, Math.round((i / totalChunks) * 100));
      setProgress({
        active: true,
        current: i + 1,
        total: totalChunks,
        percent: pct,
        label: `Mentranskrip segmen ${i + 1} dari ${totalChunks}...`,
      });

      const slice = blob.slice(
        i * CHUNK_SIZE,
        (i + 1) * CHUNK_SIZE,
        blob.type || 'audio/mp3'
      );
      const audioBase64 = await blobToBase64(slice);

      const data = await postJsonApi<{ text?: string }>('/api/transcribe', {
        audioBase64,
        mimeType: blob.type || 'audio/mp3',
        speakersHint,
        segmentIndex: i,
        totalSegments: totalChunks,
      });

      if (data.text) {
        combinedResult += (combinedResult ? '\n\n' : '') + data.text.trim();
      }
    }

    setProgress({
      active: true,
      current: totalChunks,
      total: totalChunks,
      percent: 100,
      label: 'Transkripsi audio selesai.',
    });

    if (combinedResult) {
      onRawTranscriptChange(combinedResult);
      onAppendPembahasan(combinedResult);
      onToast(
        'success',
        `Transkripsi ${totalChunks} segmen berhasil dimasukkan ke Pembahasan.`
      );
    } else {
      onToast(
        'info',
        'Tidak ada ucapan jelas yang terdeteksi pada rekaman audio.'
      );
    }

    window.setTimeout(() => {
      setProgress((prev) => ({ ...prev, active: false }));
    }, 2000);
  };

  const startRecording = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Browser ini tidak mendukung akses mikrofon.');
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const preferredMime = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : '';
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);
      const actualMime = recorder.mimeType || preferredMime || 'audio/webm';
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        if (animFrameRef.current) {
          window.cancelAnimationFrame(animFrameRef.current);
          animFrameRef.current = null;
        }
        if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
          audioCtxRef.current.close().catch(() => {});
          audioCtxRef.current = null;
        }

        const blob = new Blob(audioChunksRef.current, { type: actualMime });
        if (blob.size > 0) {
          try {
            await processAudioBlobWithChunking(blob, 'rekaman_sidang');
          } catch (err) {
            setProgress((prev) => ({ ...prev, active: false }));
            onToast(
              'error',
              err instanceof Error
                ? err.message
                : 'Gagal mentranskrip rekaman audio.'
            );
          }
        }
      };

      // Real-time Web Audio AnalyserNode level metering
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 32;
        source.connect(analyser);
        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const updateMeter = () => {
          analyser.getByteFrequencyData(dataArray);
          const bars = [1, 2, 3, 4, 5, 6, 7].map((idx) => {
            const val = dataArray[idx] ?? 0;
            return Math.max(14, Math.min(100, Math.round((val / 255) * 100)));
          });
          setLevels(bars);
          animFrameRef.current = window.requestAnimationFrame(updateMeter);
        };
        updateMeter();
      }

      recorder.start(5000);
      setIsRecording(true);
      setRecordSeconds(0);
      setLivePreview('');

      timerRef.current = window.setInterval(() => {
        setRecordSeconds((prev) => prev + 1);
      }, 1000);

      const SpeechRec =
        (
          window as unknown as {
            SpeechRecognition?: new () => SpeechRecognitionLike;
            webkitSpeechRecognition?: new () => SpeechRecognitionLike;
          }
        ).SpeechRecognition ||
        (
          window as unknown as {
            webkitSpeechRecognition?: new () => SpeechRecognitionLike;
          }
        ).webkitSpeechRecognition;

      if (SpeechRec) {
        const rec = new SpeechRec();
        rec.lang = 'id-ID';
        rec.continuous = true;
        rec.interimResults = true;
        let accumulatedFinal = rawTranscript;

        rec.onresult = (event) => {
          let finalStr = '';
          let interimStr = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const chunk = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalStr += chunk + ' ';
            } else {
              interimStr += chunk;
            }
          }
          setLivePreview(finalStr || interimStr);
          if (finalStr) {
            accumulatedFinal = `${accumulatedFinal}${accumulatedFinal && !accumulatedFinal.endsWith(' ') ? ' ' : ''}${finalStr}`;
            onRawTranscriptChange(accumulatedFinal);
          }
        };
        rec.onerror = () => {};
        rec.start();
        recognitionRef.current = rec;
      }
    } catch (err) {
      onToast(
        'error',
        err instanceof Error
          ? `Izin mikrofon diperlukan: ${err.message}`
          : 'Mikrofon tidak dapat diakses.'
      );
    }
  };

  const stopRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      mediaRecorderRef.current.stop();
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsRecording(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    try {
      await processAudioBlobWithChunking(file, file.name);
    } catch (err) {
      setProgress((prev) => ({ ...prev, active: false }));
      onToast(
        'error',
        err instanceof Error
          ? err.message
          : 'Gagal mentranskrip file rekaman audio.'
      );
    }
  };

  const handleFormatRawTranscript = async () => {
    const trimmed = rawTranscript.trim();
    if (!trimmed) {
      onToast('info', 'Tempel atau rekam teks transkrip mentah terlebih dahulu.');
      return;
    }
    setIsFormatting(true);
    try {
      const data = await postJsonApi<{ text?: string }>(
        '/api/format-transcript',
        {
          rawText: trimmed,
          rosterNames: dewan.map((d) => d.nama),
          opdNames: undangan.map((u) => u.jabatan),
        }
      );
      if (data.text) {
        onAppendPembahasan(data.text);
        onToast(
          'success',
          'Transkrip berhasil dirapikan dan ditambahkan ke Pembahasan.'
        );
      }
    } catch (err) {
      onToast(
        'error',
        err instanceof Error ? err.message : 'Gagal merapikan transkrip.'
      );
    } finally {
      setIsFormatting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h2 className="text-base font-semibold text-slate-900">
          Transkripsi Audio Sidang ke Risalah
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Mendukung rekaman langsung dan unggahan audio rapat berdurasi panjang dengan pemecahan segmen otomatis.
        </p>
      </div>

      {/* Live Recording Control */}
      <div className="rounded-lg border border-slate-200 bg-slate-900 p-4 text-white space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
            <Mic className="h-4 w-4 text-amber-400" />
            <span>Rekam Sidang Langsung</span>
            {isRecording && (
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                Merekam
              </span>
            )}
          </div>
          <span className="font-mono-tabular rounded bg-slate-950 px-2.5 py-1 text-sm font-semibold text-emerald-400">
            {formatDuration(recordSeconds)}
          </span>
        </div>

        {isRecording && (
          <div
            className="flex h-8 items-end justify-center gap-1.5 rounded bg-slate-950/60 px-3 py-1.5"
            aria-label="Indikator level mikrofon"
          >
            {levels.map((lv, idx) => (
              <div
                key={idx}
                className="w-1.5 rounded-sm bg-amber-400 transition-all duration-75"
                style={{ height: `${Math.max(18, lv)}%` }}
              />
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={startRecording}
            disabled={isRecording || progress.active}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
          >
            <Mic className="h-3.5 w-3.5" />
            <span>Mulai Rekam</span>
          </button>
          <button
            type="button"
            onClick={stopRecording}
            disabled={!isRecording}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 whitespace-nowrap"
          >
            <Square className="h-3.5 w-3.5" />
            <span>Selesai & Proses</span>
          </button>
        </div>

        {livePreview && (
          <p className="rounded bg-slate-950/70 px-3 py-2 text-xs text-slate-300 leading-relaxed">
            <span className="font-semibold text-amber-300">Teks langsung: </span>
            {livePreview}
          </p>
        )}
      </div>

      {/* Upload Long Audio File */}
      <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5 text-center space-y-2.5">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700">
          <FileAudio className="h-5 w-5" />
        </div>
        <div className="text-xs font-semibold text-slate-800">
          Unggah File Rekaman Rapat (MP3, WAV, M4A, OGG, WEBM)
        </div>
        <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
          File rekaman berdurasi panjang otomatis dibagi menjadi segmen terkelola agar proses transkripsi tetap stabil.
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          onChange={handleFileUpload}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isRecording || progress.active}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Pilih File Rekaman</span>
        </button>
      </div>

      {/* Transcription Progress */}
      {progress.active && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-900">
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>{progress.label}</span>
            </span>
            <span className="font-mono-tabular">{progress.percent}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-amber-200">
            <div
              className="h-full bg-amber-600 transition-all duration-300"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
        </div>
      )}

      {/* Raw Transcript Formatter */}
      <div className="space-y-2 border-t border-slate-200 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="raw-transcript-input"
            className="text-xs font-semibold text-slate-800"
          >
            Transkrip Mentah & Penyelarasan Pembicara
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                const trimmed = rawTranscript.trim();
                if (!trimmed) {
                  onToast(
                    'info',
                    'Tempel atau rekam teks transkrip mentah terlebih dahulu.'
                  );
                  return;
                }
                const formatted = formatTranscriptLocally(trimmed);
                onAppendPembahasan(formatted);
                onToast('success', 'Teks diformat dan masuk ke Pembahasan.');
              }}
              disabled={!rawTranscript.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
            >
              <span>Format Lokal</span>
            </button>
            <button
              type="button"
              onClick={handleFormatRawTranscript}
              disabled={isFormatting || !rawTranscript.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#162C49] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
            >
              {isFormatting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Wand2 className="h-3.5 w-3.5" />
              )}
              <span>{isFormatting ? 'Merapikan...' : 'Rapikan dengan AI'}</span>
            </button>
          </div>
        </div>
        <textarea
          id="raw-transcript-input"
          rows={5}
          value={rawTranscript}
          onChange={(e) => onRawTranscriptChange(e.target.value)}
          placeholder="Tempel teks transkrip rekaman atau hasil dikte di sini, lalu klik Rapikan ke Pembahasan untuk menyelaraskan nama Anggota DPRD dan OPD."
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-xs leading-relaxed text-slate-800 focus:border-[#1E3A5F] focus:outline-none"
        />
        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span>Penyelarasan mencocokkan 35 nama Anggota DPRD Jembrana</span>
          <span className="inline-flex items-center gap-1 text-slate-600">
            <Sparkles className="h-3 w-3 text-amber-600" />
            Format Tata Naskah Dinas
          </span>
        </div>
      </div>
    </div>
  );
};
