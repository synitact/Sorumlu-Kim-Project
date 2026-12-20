import React, {useState} from 'react';
import {submit, type Entry} from '../intake';

const env = (import.meta as ImportMeta & {env:Record<string,string>}).env;
export function SendEntry({row}:{row:Entry}) {
  const [busy,setBusy] = useState(false);
  const marker = 'sk_receipt_' + row.ticket;
  const [sent,setSent] = useState(()=>{
    try { return !!row.ticket && localStorage.getItem(marker) === row.ticket; }
    catch { return false; }
  });
  if (!row.ticket) return null;
  if (sent) return <p>Proje gelen kutusuna alındı · {row.ticket}</p>;
  if (!env.VITE_SUPABASE_URL || !env.VITE_SUPABASE_PUBLISHABLE_KEY)
    return <p>Yalnızca bu cihazda · Merkezi bağlantı kapalı</p>;
  async function send() {
    if (busy || !confirm('Yol numarası, başlık veya yol adı, kategori veya önerilen kurum ve açıklama proje ekibine gönderilecek. Metinde kişisel bilgi paylaşmayın. Ad alanı gönderilmez. Bu bir resmî başvuru değildir. Gönderilsin mi?')) return;
    setBusy(true);
    try {
      await submit(row,env.VITE_SUPABASE_URL,env.VITE_SUPABASE_PUBLISHABLE_KEY);
      setSent(true);
      try {localStorage.setItem(marker,row.ticket!);} catch {alert('Alındı numarasını not edin. Cihaza yazılamadı.');}
    } catch {alert('Merkezi kayıt doğrulanamadı. Yerel kopya korundu. Yeniden deneyebilirsiniz.');}
    finally {setBusy(false);}
  }
  return <button type="button" disabled={busy} onClick={send}>{busy ? 'Gönderiliyor…' : 'Proje ekibine adsız gönder'}</button>;
}
