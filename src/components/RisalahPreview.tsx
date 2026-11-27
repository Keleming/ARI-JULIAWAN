import React, { useMemo, useState } from 'react';
import { Building2 } from 'lucide-react';
import { DEFAULT_PHOTO_URL } from '../data/defaultRisalah';
import { RisalahState } from '../types/risalah';
import {
  parseConclusionLines,
  parseDialogBlocks,
  terbilang,
} from '../utils/formatters';

interface RisalahPreviewProps {
  state: RisalahState;
  printRef: React.RefObject<HTMLDivElement | null>;
}

export const RisalahPreview: React.FC<RisalahPreviewProps> = ({
  state,
  printRef,
}) => {
  const { fields, dewan, undangan, photoDataUrl } = state;
  const [imgError, setImgError] = useState(false);

  const activePhotoSrc = photoDataUrl || DEFAULT_PHOTO_URL;
  const totalDewan = dewan.length;
  const hadirCount = useMemo(
    () => dewan.filter((d) => d.hadir).length,
    [dewan]
  );
  const tidakHadirCount = totalDewan - hadirCount;

  const pembahasanBlocks = useMemo(
    () => parseDialogBlocks(fields.pembahasan),
    [fields.pembahasan]
  );
  const tanyaJawabBlocks = useMemo(
    () => parseDialogBlocks(fields.tanyaJawab),
    [fields.tanyaJawab]
  );
  const kesimpulanLines = useMemo(
    () => parseConclusionLines(fields.kesimpulan),
    [fields.kesimpulan]
  );

  const showUndanganTable =
    fields.jenisUndangan === 'ada' && undangan.length > 0;

  return (
    <div id="print-area" ref={printRef} className="paper-document">
      {/* Double-Bordered Documentation Photo */}
      <div className="text-center mb-5">
        <div className="photo-double-border">
          {!imgError ? (
            <img
              src={activePhotoSrc}
              alt="Dokumentasi Rapat DPRD Kabupaten Jembrana"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="flex h-48 w-80 flex-col items-center justify-center bg-slate-100 text-slate-600 p-4 border border-black">
              <Building2 className="h-8 w-8 mb-2" />
              <span className="text-xs font-sans font-medium">
                Dokumentasi Rapat DPRD Kabupaten Jembrana
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Document Kop Header */}
      <div
        className="text-center font-bold uppercase leading-snug mb-5"
        style={{ fontSize: '13pt' }}
      >
        <div>{fields.judul || 'RISALAH RAPAT PARIPURNA'}</div>
        <div>DEWAN PERWAKILAN RAKYAT DAERAH</div>
        <div>KABUPATEN JEMBRANA</div>
      </div>

      <div className="font-bold underline mb-2">RISALAH RAPAT PARIPURNA</div>

      {/* Metadata Table 1 - 6 */}
      <table className="meta-table">
        <tbody>
          <tr>
            <td style={{ width: '24px' }}>1.</td>
            <td style={{ width: '195px' }}>Jenis Rapat</td>
            <td style={{ width: '14px' }}>:</td>
            <td>{fields.jenis}</td>
          </tr>
          <tr>
            <td>2.</td>
            <td>Sifat Rapat</td>
            <td>:</td>
            <td>{fields.sifat}</td>
          </tr>
          <tr>
            <td>3.</td>
            <td>Hari dan Tanggal Rapat</td>
            <td>:</td>
            <td>{fields.tanggal}</td>
          </tr>
          <tr>
            <td>4.</td>
            <td>Tempat Rapat</td>
            <td>:</td>
            <td>{fields.tempat}</td>
          </tr>
          <tr>
            <td>5.</td>
            <td>Waktu Pembukaan Rapat</td>
            <td>:</td>
            <td>{fields.waktuBuka}</td>
          </tr>
          <tr>
            <td>6.</td>
            <td>Acara Rapat</td>
            <td>:</td>
            <td style={{ whiteSpace: 'pre-line' }}>{fields.acara}</td>
          </tr>
        </tbody>
      </table>

      {/* Section a: Kata Pengantar */}
      <div className="mt-4">
        <div className="font-bold">a. Kata Pengantar Pimpinan Rapat</div>
        <div
          className="mt-1 text-justify"
          style={{ whiteSpace: 'pre-line', paddingLeft: '18px' }}
        >
          {fields.pengantar}
        </div>
      </div>

      {/* Section b: Pembahasan */}
      <div className="mt-4">
        <div className="font-bold">b. Pembahasan.</div>
        <div
          className="mt-1 space-y-2.5 text-justify"
          style={{ paddingLeft: '18px' }}
        >
          {pembahasanBlocks.map((block, idx) =>
            block.speaker ? (
              <div key={idx}>
                <div className="font-bold">{block.speaker}</div>
                <div style={{ whiteSpace: 'pre-line' }}>{block.body}</div>
              </div>
            ) : (
              <p key={idx} style={{ whiteSpace: 'pre-line' }}>
                {block.body}
              </p>
            )
          )}
        </div>
      </div>

      {/* Section c: Tanya Jawab */}
      <div className="mt-4">
        <div className="font-bold">c. TANYA JAWAB:</div>
        <div
          className="mt-1 space-y-2 text-justify"
          style={{ paddingLeft: '18px' }}
        >
          {tanyaJawabBlocks.map((block, idx) =>
            block.speaker ? (
              <div key={idx}>
                <div className="font-bold">{block.speaker}</div>
                <div style={{ whiteSpace: 'pre-line' }}>{block.body}</div>
              </div>
            ) : (
              <p key={idx} style={{ whiteSpace: 'pre-line' }}>
                {block.body}
              </p>
            )
          )}
        </div>
      </div>

      {/* Section d: Penutup / Kesimpulan */}
      <div className="mt-4">
        <div className="font-bold">d. Penutup/Kesimpulan</div>
        <ol
          className="list-decimal mt-1 space-y-1 text-justify"
          style={{ paddingLeft: '36px' }}
        >
          {kesimpulanLines.length > 0 ? (
            kesimpulanLines.map((line, idx) => <li key={idx}>{line}</li>)
          ) : (
            <li>-</li>
          )}
        </ol>
      </div>

      {/* Sections e & f */}
      <table className="meta-table mt-4">
        <tbody>
          <tr>
            <td style={{ width: '24px' }} className="font-bold">
              e.
            </td>
            <td style={{ width: '195px' }} className="font-bold">
              Waktu Penutupan Rapat
            </td>
            <td style={{ width: '14px' }}>:</td>
            <td>{fields.waktuTutup}</td>
          </tr>
          <tr>
            <td className="font-bold">f.</td>
            <td className="font-bold">Pimpinan Rapat</td>
            <td>:</td>
            <td>
              <div>{fields.jabatanPimpinan}</div>
              <div>({fields.namaPimpinan})</div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* Section g: Daftar Hadir 35 Anggota DPRD */}
      <div className="mt-2 text-justify">
        <span className="font-bold">
          g. Jumlah dan nama Anggota yang menandatangani daftar hadir:
        </span>
        <span>
          {` dari ${totalDewan} (${terbilang(totalDewan)}) Pimpinan dan Anggota DPRD, yang hadir sebanyak ${hadirCount} (${terbilang(hadirCount)}) orang dan tidak hadir ${tidakHadirCount} (${terbilang(tidakHadirCount)}) orang. Daftar Hadir Anggota sebagai berikut:`}
        </span>
      </div>

      <table className="doc-table mt-3">
        <thead>
          <tr>
            <th style={{ width: '42px' }}>No</th>
            <th>Nama</th>
            <th style={{ width: '120px' }}>Jabatan</th>
            <th style={{ width: '115px' }}>Keterangan</th>
          </tr>
        </thead>
        <tbody>
          {dewan.map((d) => (
            <tr key={d.no}>
              <td className="text-center">{d.no}.</td>
              <td>{d.nama}</td>
              <td>{d.jabatan}</td>
              <td className="text-center">
                {d.hadir ? 'Hadir' : 'Tidak Hadir'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Section h: Undangan / Eksekutif / OPD */}
      <div className="mt-4">
        <span className="font-bold">h. Undangan/Tamu yang hadir:</span>
        <span>
          {showUndanganTable
            ? ` Sebanyak ${undangan.length} (${terbilang(undangan.length)}) orang dari jajaran Eksekutif / Perangkat Daerah Kabupaten Jembrana, sebagai berikut:`
            : ' Tidak Ada.'}
        </span>

        {showUndanganTable && (
          <div className="mt-2">
            <table className="doc-table">
              <thead>
                <tr>
                  <th style={{ width: '42px' }}>No</th>
                  <th>Nama</th>
                  <th>Jabatan / Instansi</th>
                  <th style={{ width: '100px' }}>Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {undangan.map((u, idx) => (
                  <tr key={u.id}>
                    <td className="text-center">{idx + 1}.</td>
                    <td>{u.nama}</td>
                    <td>{u.jabatan}</td>
                    <td className="text-center">{u.ket}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Signature Block */}
      <div className="mt-10 flex justify-end">
        <div className="text-center" style={{ width: '260px' }}>
          <div className="font-bold">PIMPINAN RAPAT</div>
          <div className="font-bold uppercase">KETUA DPRD,</div>
          <div style={{ height: '68px' }} />
          <div className="font-bold underline">{fields.namaPimpinan}</div>
        </div>
      </div>

      {/* BSrE Electronic Signature Footer */}
      {fields.showBsre && (
        <div className="mt-10 pt-2 border-t border-slate-400 flex items-center gap-2 text-[8.5pt] text-slate-600">
          <div className="px-1.5 py-0.5 border border-slate-500 font-bold text-[7.5pt] leading-tight text-center shrink-0">
            Balai
            <br />
            Sertifikasi
            <br />
            Elektronik
          </div>
          <div>
            Dokumen ini telah ditandatangani secara elektronik menggunakan
            sertifikat elektronik yang diterbitkan oleh Balai Sertifikasi
            Elektronik (BSrE), BSSN.
          </div>
        </div>
      )}
    </div>
  );
};
