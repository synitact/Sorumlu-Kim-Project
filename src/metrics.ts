import type { AuthorityCorrectionProposal, Complaint, StreetSegment } from './types';

export function withMetrics(roads:StreetSegment[], complaints:Complaint[], proposals:AuthorityCorrectionProposal[] = []) {
  const counts = new Map<string,{total:number,open:number}>();
  for (const c of complaints) {
    const n = counts.get(c.streetId) ?? {total:0,open:0};
    n.total++;
    if (c.status === 'beklemede' || c.status === 'iletildi') n.open++;
    counts.set(c.streetId,n);
  }
  const indexed = new Map(roads.map(r => [r.id,r]));
  for (const {streetId, roadSnapshot: r} of [...complaints,...proposals]) {
    if (r && r.id === streetId && !indexed.has(streetId)) indexed.set(streetId,r);
  }
  return Array.from(indexed.values()).map(road => {
    const n = counts.get(road.id);
    return {...road, verifiedByCommunity:false, communityVotes:{correct:0,incorrect:0},
      complaintsCount:n?.total ?? 0, chronicScore:n ? Math.round(100*n.open/n.total) : 0};
  });
}

export function nearbyRoad(roads:StreetSegment[], lat:number, lon:number) {
  let best:StreetSegment|null = null;
  let limit = 100;
  for (const road of roads) {
    for (const [y,x] of road.coordinates) {
      const meters = 111320 * Math.hypot(y-lat,(x-lon)*Math.cos(lat*Math.PI/180));
      if (meters < limit) { limit = meters; best = road; }
    }
  }
  return best;
}
