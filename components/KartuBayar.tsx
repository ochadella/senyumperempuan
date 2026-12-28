'use client';
import { useState } from 'react';
import { Bayaran, LogoBank } from './bank';
import '../app/rekening.css';

export default function KartuBayar({ info, qris, total }: { info: Bayaran; qris: string; total?: string }) {
  const [salin, setSalin] = useState('');
  return (
    <div className="bayar-lihat">
      {total && (
        <div className="bayar-total">
          <span>Total transfer</span>
          <strong>{total}</strong>
        </div>
      )}
      <div className="bayar-isi">
        <div className="bayar-rek">
          <h4>Transfer melalui</h4>
          {info.rekening.map((r) => (
            <div key={r.bank + r.nomor}>
              <LogoBank bank={r.bank} />
              <p>
                <b>{r.nomor || '0000000000'}</b>
                <small>a.n. {r.nama || 'Pemilik rekening'}</small>
              </p>
              <button
                type="button"
                className="salin"
                onClick={() => {
                  navigator.clipboard?.writeText(r.nomor.replace(/\D/g, ''));
                  setSalin(r.nomor);
                }}
              >
                {salin === r.nomor ? 'Tersalin' : 'Salin'}
              </button>
            </div>
          ))}
          {!info.rekening.length && <p>Rekening belum diisi admin.</p>}
        </div>
        <div className="bayar-qr">
          <h4>Atau scan QRIS</h4>
          {qris ? <img src={qris} alt="QRIS" /> : <p>QRIS belum diupload</p>}
        </div>
      </div>
      {info.catatan && <p className="bayar-catatan">{info.catatan}</p>}
      {info.wa && (
        <a className="bayar-wa" href={`https://wa.me/${info.wa.replace(/\D/g, '').replace(/^0/, '62')}`} target="_blank" rel="noreferrer">
          Konfirmasi dan informasi <b>{info.wa}</b>
        </a>
      )}
    </div>
  );
}
