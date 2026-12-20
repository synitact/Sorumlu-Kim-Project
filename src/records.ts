import { useState } from 'react';
import type { Complaint, AuthorityCorrectionProposal } from './types';

const authority = (a: unknown) => ['BUYUKSEHIR','ILCE','KGM','IL_OZEL'].some(x => x === a);
const count = (n: number) => Number.isSafeInteger(n) && n >= 0;
const filled = (...fields: unknown[]) => fields.every(x => typeof x === 'string' && x.trim());
function point(p:unknown) {
  return Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)
    && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180;
}
function snapshot(c: Complaint | AuthorityCorrectionProposal) {
  const r = c.roadSnapshot;
  if (r === undefined) return true;
  return !!r && r.id === c.streetId && r.name === c.streetName && typeof r.city === 'string'
    && typeof r.district === 'string' && ('currentAuthority' in c ? r.authorityType === c.currentAuthority
      : r.city === c.city && r.district === c.district && r.authorityType === c.authorityType)
    && typeof r.neighborhood === 'string' && filled(r.roadType)
    && Number.isFinite(r.lengthMeters) && r.lengthMeters >= 0
    && point(r.center) && Array.isArray(r.coordinates)
    && r.coordinates.length > 0 && r.coordinates.every(point);
}
export function complaint(c: Complaint) {
  return !!c && filled(c.id,c.streetId,c.streetName,c.title,c.description,c.author,c.date)
    && typeof c.city === 'string' && typeof c.district === 'string' && authority(c.authorityType)
    && ['asfalt_cukur','aydinlatma','kaldirim_yaya','altyapi_kazi','tabela_sinyalizasyon','diger'].includes(c.category)
    && ['beklemede','iletildi','cozuldu','reddedildi'].includes(c.status)
    && snapshot(c) && count(c.upvotes) && count(c.downvotes)
    && (c.userVoted === undefined || (c.userVoted === 'up' && c.upvotes > 0) || (c.userVoted === 'down' && c.downvotes > 0))
    && (!c.images || (Array.isArray(c.images) && c.images.every(i => typeof i === 'string')))
    && (!c.officialResponse || filled(c.officialResponse.responder,c.officialResponse.text,c.officialResponse.date));
}
export function proposal(p: AuthorityCorrectionProposal) {
  return !!p && filled(p.id,p.streetId,p.streetName,p.reason,p.submittedBy,p.submittedAt)
    && (p.myVote === undefined || typeof p.myVote === 'boolean')
    && (p.officialDocUrl === undefined || typeof p.officialDocUrl === 'string')
    && snapshot(p) && authority(p.currentAuthority) && authority(p.proposedAuthority)
    && count(p.votesFor) && count(p.votesAgainst)
    && ['inceleniyor','onaylandi','reddedildi'].includes(p.status);
}

export function records<T extends {id:string,streetId:string}>(key:string, valid:(row:T)=>boolean, examples:T[], storage:()=>Storage = () => localStorage) {
  const check = (rows:T[]) => Array.isArray(rows) && rows.every(valid)
    && new Set(rows.map(r => r.id)).size === rows.length;
  let raw: string | null;
  let rows:T[] = [];
  let blocked = false;
  try {
    raw = storage().getItem(key);
    const parsed:T[] = raw === null ? [] : JSON.parse(raw);
    if (!check(parsed)) throw Error();
    rows = parsed.filter(row => !examples.some(e => e.id === row.id && e.streetId === row.streetId));
  } catch {
    blocked = true;
  }
  return {
    rows, blocked,
    save(next:T[]) {
      if (blocked || !check(next)) throw Error();
      const db = storage();
      if (db.getItem(key) !== raw) throw Error();
      const value = JSON.stringify(next);
      db.setItem(key, value);
      raw = value;
    }
  };
}

export function useRecords<T extends {id:string,streetId:string}>(key:string, valid:(row:T)=>boolean, examples:T[]) {
  const [store] = useState(() => records(key,valid,examples));
  const [rows, setRows] = useState(store.rows);
  function update(change:(prev:T[])=>T[]) {
    const next = change(rows);
    try {
      store.save(next);
    } catch {
      alert('Kayıt yapılamadı. Depolama alanını kontrol edin. Başka bir sekmede değişiklik yaptıysanız sayfayı yenileyin.');
      return false;
    }
    setRows(next);
    return true;
  }
  return [rows, update, store.blocked] as const;
}
