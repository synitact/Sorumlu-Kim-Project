import type {Complaint, AuthorityCorrectionProposal} from './types';
export type Entry = Complaint | AuthorityCorrectionProposal;

export function payload(row: Entry) {
  const issue = 'category' in row;
  return {
    p_ticket: row.ticket,
    p_kind: issue ? 'complaint' : 'correction',
    p_road: row.streetId,
    p_topic: issue ? row.category : row.proposedAuthority,
    p_heading: issue ? row.title : row.streetName,
    p_details: issue ? row.description : row.reason
  };
}

export async function submit(row:Entry, url:string, key:string, request=fetch) {
  const local = typeof location !== 'undefined' && location.hostname === '127.0.0.1'
    && url === location.origin && key === 'local-test';
  if (!row.ticket || !key || (!local && !url.startsWith('https://'))) throw Error('Bağlantı eksik');
  const response = await request(url + '/rest/v1/rpc/sk_submit', {
    method:'POST', headers:{'Content-Type':'application/json', apikey:key},
    body:JSON.stringify(payload(row)), signal:AbortSignal.timeout(12000)
  });
  if (!response.ok || await response.json() !== row.ticket) throw Error('Alındı doğrulanamadı');
}
