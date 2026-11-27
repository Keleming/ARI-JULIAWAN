import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '25mb' }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY belum dikonfigurasi pada environment server (Settings > Secrets).'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        msg.includes('503') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('429') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('high demand');

      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      const delayMs = 800 * Math.pow(2, attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

function extractReadableErrorMessage(raw: string): string {
  try {
    const parsed = JSON.parse(raw) as {
      error?: { message?: string; code?: number; status?: string };
      message?: string;
    };
    if (parsed?.error?.message) return parsed.error.message;
    if (parsed?.message) return parsed.message;
  } catch {
    // not JSON, use raw string
  }
  return raw;
}

function parseGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const readable = extractReadableErrorMessage(raw);

  if (raw.includes('GEMINI_API_KEY')) {
    return { status: 500, message: readable };
  }
  if (raw.includes('403') || raw.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message:
        'Akses API ditolak. Periksa GEMINI_API_KEY pada panel Settings > Secrets.',
    };
  }
  if (raw.includes('400') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 400,
      message:
        'Permintaan atau kunci API tidak valid. Periksa format audio atau konfigurasi GEMINI_API_KEY.',
    };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Batas kuota permintaan AI tercapai. Silakan tunggu beberapa saat lalu coba lagi.',
    };
  }
  if (
    raw.includes('503') ||
    raw.includes('UNAVAILABLE') ||
    raw.includes('high demand')
  ) {
    return {
      status: 503,
      message:
        'Layanan AI sedang mengalami trafik tinggi sementara. Silakan coba kembali beberapa detik lagi.',
    };
  }
  return {
    status: 502,
    message: readable || 'Terjadi kesalahan saat memproses permintaan AI.',
  };
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
  });
});

app.post('/api/transcribe', async (req: Request, res: Response) => {
  try {
    const { audioBase64, mimeType, speakersHint, segmentIndex, totalSegments } =
      req.body ?? {};

    if (typeof audioBase64 !== 'string' || audioBase64.trim().length < 10) {
      res.status(400).json({ error: 'Data audio tidak valid atau kosong.' });
      return;
    }

    const safeMime =
      typeof mimeType === 'string' &&
      (mimeType.startsWith('audio/') || mimeType === 'video/webm')
        ? mimeType.split(';')[0]
        : 'audio/mp3';

    const rosterText =
      typeof speakersHint === 'string' && speakersHint.trim()
        ? speakersHint.slice(0, 4000)
        : '';

    const segmentContext =
      typeof segmentIndex === 'number' && typeof totalSegments === 'number'
        ? `Ini adalah segmen audio ke-${segmentIndex + 1} dari total ${totalSegments} segmen.`
        : '';

    const prompt = `Anda adalah Notulis Resmi Sekretariat DPRD Kabupaten Jembrana.
Transkripsikan rekaman audio rapat ini ke dalam Bahasa Indonesia baku untuk dokumen Risalah Rapat DPRD Kabupaten Jembrana.
${segmentContext}

Aturan format wajib:
1. Pisahkan setiap pergantian pembicara dengan satu baris kosong.
2. Tulis nama pembicara atau jabatannya diikuti tanda titik dua pada baris pembuka gilirannya (contoh: PIMPINAN RAPAT:, Sukri, S.Sos:, I Ketut Suastika, S.Sos., MH:, Bupati Jembrana:, FORUM RAPAT:).
3. Referensi nama Pimpinan & Anggota DPRD Kabupaten Jembrana yang benar: ${rosterText}
4. Rapikan kata-kata gumaman lisan menjadi kalimat risalah dinas yang rapi dan formal tanpa mengurangi atau mengubah substansi pembicaraan.
5. Jika segmen audio sunyi atau tidak terdengar ucapan jelas, kembalikan teks kosong tanpa mengarang dialog.`;

    const ai = getGeminiClient();
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: safeMime,
                data: audioBase64,
              },
            },
            { text: prompt },
          ],
        },
      })
    );

    res.json({ text: (response.text ?? '').trim() });
  } catch (err) {
    const parsed = parseGeminiError(err);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

async function generateTextWithFallback(
  ai: GoogleGenAI,
  contents: string,
  systemInstruction: string
): Promise<string> {
  try {
    const primary = await withRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: { systemInstruction },
      })
    );
    return (primary.text ?? '').trim();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const isOverloaded =
      msg.includes('503') ||
      msg.includes('UNAVAILABLE') ||
      msg.includes('high demand');
    if (!isOverloaded) throw err;

    const fallback = await withRetry(() =>
      ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents,
        config: { systemInstruction },
      })
    );
    return (fallback.text ?? '').trim();
  }
}

app.post('/api/format-transcript', async (req: Request, res: Response) => {
  try {
    const { rawText, rosterNames, opdNames } = req.body ?? {};

    if (typeof rawText !== 'string' || !rawText.trim()) {
      res.status(400).json({ error: 'Teks transkrip mentah tidak boleh kosong.' });
      return;
    }

    const dewanList = Array.isArray(rosterNames)
      ? rosterNames.filter((x): x is string => typeof x === 'string').join(', ')
      : '';
    const opdList = Array.isArray(opdNames)
      ? opdNames.filter((x): x is string => typeof x === 'string').join(', ')
      : '';

    const ai = getGeminiClient();
    const text = await generateTextWithFallback(
      ai,
      `Rapikan transkrip mentah rapat berikut menjadi bagian "b. Pembahasan" pada Risalah Rapat DPRD Kabupaten Jembrana.

Daftar resmi nama Anggota DPRD Kabupaten Jembrana: ${dewanList}
Daftar perangkat daerah / undangan terkait: ${opdList || 'Sekwan, Kepala Bagian Persidangan, Bupati/Wakil Bupati/Sekda'}

Aturan penulisan:
1. Format setiap pembicara dengan pola:
NAMA PEMBICARA:
Paragraf ucapan resmi dalam Bahasa Indonesia baku.
2. Pisahkan antar pembicara dengan satu baris kosong.
3. Cocokkan dan perbaiki penulisan nama serta gelar anggota dewan jika terdengar mirip dengan daftar resmi.
4. Pertahankan seluruh substansi, angka, dan keputusan rapat tanpa menambah fakta fiktif.

Transkrip mentah:
${rawText.slice(0, 35000)}`,
      'Anda adalah editor risalah resmi Sekretariat DPRD Kabupaten Jembrana yang menulis dalam Bahasa Indonesia tata naskah dinas pemerintahan yang baku, ringkas, dan akurat.'
    );

    res.json({ text });
  } catch (err) {
    const parsed = parseGeminiError(err);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

app.post('/api/generate-conclusion', async (req: Request, res: Response) => {
  try {
    const { pembahasan, acara, tanyaJawab } = req.body ?? {};

    if (typeof pembahasan !== 'string' || !pembahasan.trim()) {
      res.status(400).json({ error: 'Isi bagian Pembahasan terlebih dahulu.' });
      return;
    }

    const ai = getGeminiClient();
    const text = await generateTextWithFallback(
      ai,
      `Berdasarkan agenda, pembahasan, dan tanya jawab rapat DPRD Kabupaten Jembrana berikut, susun 3 sampai 5 poin "d. Penutup/Kesimpulan" yang resmi, lugas, dan sesuai tata naskah dinas DPRD.

Aturan output:
- Tulis satu poin kesimpulan per baris.
- Jangan beri nomor urut (1., 2., - ) di awal baris karena dokumen akan menomori otomatis.
- Gunakan kalimat keputusan kelembagaan yang baku (misalnya: "Pimpinan dan Anggota DPRD Kabupaten Jembrana menyepakati...").

Acara Rapat:
${typeof acara === 'string' ? acara.slice(0, 3000) : '-'}

Pembahasan:
${pembahasan.slice(0, 25000)}

Tanya Jawab:
${typeof tanyaJawab === 'string' ? tanyaJawab.slice(0, 8000) : '-'}`,
      'Anda adalah Sekretaris Risalah DPRD Kabupaten Jembrana. Hasilkan butir kesimpulan rapat yang objektif, formal, dan tepat sesuai konteks.'
    );

    res.json({ text });
  } catch (err) {
    const parsed = parseGeminiError(err);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

app.all('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'Endpoint API tidak ditemukan.' });
});

app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  if (req.path.startsWith('/api/')) {
    const errObj = err as { status?: number; type?: string; message?: string };
    if (errObj?.type === 'entity.too.large' || errObj?.status === 413) {
      res.status(413).json({
        error: 'Ukuran segmen audio melebihi batas pengiriman server.',
      });
      return;
    }
    if (errObj?.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Format data JSON tidak valid.' });
      return;
    }
    res.status(errObj?.status || 500).json({
      error: errObj?.message || 'Terjadi kesalahan internal pada server.',
    });
    return;
  }
  next(err);
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`e-Risalah DPRD Jembrana server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
