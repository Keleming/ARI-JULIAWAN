export function terbilang(n: number): string {
  const satuan = [
    'nol',
    'satu',
    'dua',
    'tiga',
    'empat',
    'lima',
    'enam',
    'tujuh',
    'delapan',
    'sembilan',
    'sepuluh',
    'sebelas',
  ];
  if (n < 0) return `minus ${terbilang(Math.abs(n))}`;
  if (n < 12) return satuan[n];
  if (n < 20) return `${terbilang(n - 10)} belas`;
  if (n < 100) {
    const puluh = Math.floor(n / 10);
    const sisa = n % 10;
    return `${terbilang(puluh)} puluh${sisa > 0 ? ` ${terbilang(sisa)}` : ''}`;
  }
  if (n < 200) {
    const sisa = n - 100;
    return `seratus${sisa > 0 ? ` ${terbilang(sisa)}` : ''}`;
  }
  if (n < 1000) {
    const ratus = Math.floor(n / 100);
    const sisa = n % 100;
    return `${terbilang(ratus)} ratus${sisa > 0 ? ` ${terbilang(sisa)}` : ''}`;
  }
  return String(n);
}

export interface DialogBlock {
  speaker?: string;
  body: string;
}

export function parseDialogBlocks(rawText: string): DialogBlock[] {
  if (!rawText.trim()) {
    return [{ body: '-' }];
  }
  const blocks = rawText.split(/\n\s*\n/).filter((b) => b.trim().length > 0);
  return blocks.map((block) => {
    const colonIdx = block.indexOf(':');
    if (colonIdx > 0 && colonIdx < 85) {
      return {
        speaker: block.substring(0, colonIdx + 1).trim(),
        body: block.substring(colonIdx + 1).trim(),
      };
    }
    return { body: block.trim() };
  });
}

export function parseConclusionLines(rawText: string): string[] {
  return rawText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.replace(/^\d+\.\s*/, ''));
}

export function formatDuration(totalSeconds: number): string {
  const hrs = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const mins = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const secs = String(totalSeconds % 60).padStart(2, '0');
  return `${hrs}:${mins}:${secs}`;
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const parts = result.split(',');
      resolve(parts[1] || '');
    };
    reader.onerror = () => reject(new Error('Gagal membaca file audio.'));
    reader.readAsDataURL(blob);
  });
}

async function imageSrcToDataUrl(src: string): Promise<string | null> {
  if (!src || src.startsWith('data:')) return src || null;
  try {
    const res = await fetch(src);
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function exportRisalahToWord(
  printElement: HTMLElement,
  tanggal: string
): Promise<void> {
  const clone = printElement.cloneNode(true) as HTMLElement;
  const imgs = clone.querySelectorAll('img');
  for (const img of Array.from(imgs)) {
    const dataUrl = await imageSrcToDataUrl(img.getAttribute('src') || '');
    if (dataUrl) {
      img.setAttribute('src', dataUrl);
      img.setAttribute('width', '460');
    }
  }

  const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
<head><meta charset='utf-8'><title>Risalah Rapat DPRD Kabupaten Jembrana</title>
<style>
  body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5; color: #000; }
  table { border-collapse: collapse; width: 100%; }
  .doc-table th, .doc-table td { border: 1px solid #000; padding: 5px 8px; vertical-align: top; }
  .doc-table th { background-color: #f8fafc; font-weight: bold; text-align: center; }
  .meta-table td { border: none; padding: 3px 4px; vertical-align: top; }
  .photo-double-border { border: 3px solid #000; padding: 3px; display: inline-block; }
</style></head><body>`;
  const footer = '</body></html>';
  const htmlContent = header + clone.innerHTML + footer;

  const blob = new Blob(['\ufeff', htmlContent], {
    type: 'application/msword;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeDate =
    tanggal.replace(/[^a-zA-Z0-9]/g, '_').replace(/_+/g, '_') || 'DPRD';
  link.href = url;
  link.download = `RISALAH_DPRD_JEMBRANA_${safeDate}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function postJsonApi<T>(
  url: string,
  payload: unknown
): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const rawText = await response.text();
  let parsed: (T & { error?: string }) | null = null;

  if (rawText) {
    try {
      parsed = JSON.parse(rawText) as T & { error?: string };
    } catch {
      const trimmed = rawText.trim().toLowerCase();
      if (trimmed.startsWith('<!doctype') || trimmed.startsWith('<html')) {
        if (response.status === 413) {
          throw new Error(
            'Ukuran segmen audio terlalu besar untuk jaringan ini. Coba rekam dengan durasi lebih singkat.'
          );
        }
        throw new Error(
          'Endpoint server AI belum aktif pada tautan pratinjau ini. Pastikan aplikasi dijalankan via server atau dipublikasikan melalui Deploy app.'
        );
      }
      throw new Error(
        `Respons server tidak valid (${response.status}): ${rawText.slice(0, 120)}`
      );
    }
  }

  if (!response.ok) {
    throw new Error(
      parsed?.error || `Permintaan gagal dengan kode status ${response.status}.`
    );
  }

  if (!parsed) {
    throw new Error('Server mengembalikan respons kosong.');
  }

  return parsed;
}

export function formatTranscriptLocally(rawText: string): string {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const formattedBlocks: string[] = [];
  let currentBlock: string[] = [];

  for (const line of lines) {
    const colonIdx = line.indexOf(':');
    const hasSpeakerPrefix =
      colonIdx > 1 && colonIdx < 70 && !line.slice(0, colonIdx).includes('http');

    if (hasSpeakerPrefix) {
      if (currentBlock.length > 0) {
        formattedBlocks.push(currentBlock.join('\n'));
        currentBlock = [];
      }
      const speaker = line.slice(0, colonIdx).trim();
      const rest = line.slice(colonIdx + 1).trim();
      currentBlock.push(`${speaker}:`);
      if (rest) currentBlock.push(rest);
    } else {
      currentBlock.push(line);
    }
  }

  if (currentBlock.length > 0) {
    formattedBlocks.push(currentBlock.join('\n'));
  }

  return formattedBlocks.join('\n\n');
}


