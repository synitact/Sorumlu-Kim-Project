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

// Distance to the closest point on each line, including long segments between nodes.
export function nearestSegment(roads:StreetSegment[],lat:number,lon:number) {
  const xScale=111320*Math.cos(lat*Math.PI/180);
  let match:{street:StreetSegment,distance:number}|null=null;
  for(const street of roads){
    const pts=street.coordinates;
    for(let i=0;i<pts.length;i++){
      const [y,x]=pts[i], [b,a]=pts[i+1]??pts[i];
      const px=(x-lon)*xScale, py=(y-lat)*111320;
      const dx=(a-x)*xScale, dy=(b-y)*111320;
      const t=Math.max(0,Math.min(1,-(px*dx+py*dy)/(dx*dx+dy*dy||1)));
      const distance=Math.hypot(px+t*dx,py+t*dy);
      if(!match||distance<match.distance) match={street,distance};
    }
  }
  return match;
}

export function nearbyRoad(roads:StreetSegment[],lat:number,lon:number) {
  const match=nearestSegment(roads,lat,lon);
  return match && match.distance<100 ? match.street : null;
}
