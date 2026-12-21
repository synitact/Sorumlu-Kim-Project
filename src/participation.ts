import type {Entry} from './intake';
import type {AuthorityCorrectionProposal} from './types';
export function displayName(anonymous:boolean, name:string) {
  return anonymous ? 'Anonim' : name.trim() || 'Anonim';
}
function normalized(s:string) {
  return s.normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('tr');
}
export function duplicate(a:Entry,b:Entry) {
  if (a.streetId !== b.streetId) return false;
  if ('category' in a && 'category' in b) return ['beklemede','iletildi'].includes(a.status)
    && a.category === b.category && normalized(a.title) === normalized(b.title)
    && normalized(a.description) === normalized(b.description);
  return 'reason' in a && 'reason' in b && a.status === 'inceleniyor'
    && a.proposedAuthority === b.proposedAuthority && normalized(a.reason) === normalized(b.reason);
}
export function vote(p: AuthorityCorrectionProposal, support:boolean):AuthorityCorrectionProposal {
  const prev = p.myVote;
  const next = prev === support ? undefined : support;
  return {...p, myVote:next,
    votesFor: Math.max(0,p.votesFor - Number(prev === true) + Number(next === true)),
    votesAgainst: Math.max(0,p.votesAgainst - Number(prev === false) + Number(next === false))};
}
