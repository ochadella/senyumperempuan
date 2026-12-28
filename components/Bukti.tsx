'use client';
import { konfirmasi } from './konfirmasi';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Act, Reg, rupiah } from './shared';
import '../app/bukti.css';

export default function Bukti({ r, act }: { r: Reg; act: Act }) {
  const [buka, setBuka] = useState(false);
  const putus = async (approve: boolean) => {
    const tanya = approve ? `Uang ${rupiah(r.amount)} dari ${r.user?.name} sudah masuk?` : 'Tolak bukti ini?';
    if ((await konfirmasi(tanya)) && (await act('review', { regId: r.id, approve }))) setBuka(false);
  };

  return (
    <>
      <button type="button" onClick={() => setBuka(true)}>
        Lihat bukti
      </button>
      {buka &&
        createPortal(
          <div className="lapis-bukti" onClick={() => setBuka(false)}>
            <div onClick={(e) => e.stopPropagation()}>
              <button type="button" className="tutup-bukti" onClick={() => setBuka(false)} aria-label="Tutup">
                ✕
              </button>
              <h3>{r.user?.name}</h3>
              <p>
                {rupiah(r.amount)} · {r.code}
              </p>
              <img src={`/api/proof/${r.id}`} alt="Bukti transfer" />
              {r.status === 'pending' && (
                <div>
                  <button type="button" className="ya-bukti" onClick={() => putus(true)}>
                    ✓ Uang diterima
                  </button>
                  <button type="button" className="tolak-bukti" onClick={() => putus(false)}>
                    Tolak
                  </button>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
