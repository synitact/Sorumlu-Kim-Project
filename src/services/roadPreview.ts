import {VectorTile} from '@mapbox/vector-tile';
import Pbf from 'pbf';
import {classifyRoadAuthority,validPath} from './roadService';
import type {AuthorityType,RoadType} from '../types';

export type RoadPreview = {name:string, authorityType:AuthorityType, roadType:RoadType, coordinates:[number,number][]};

// Label geometries may be clipped or merged. Never use them as OSM way records.
export async function previewRoads(south:number,west:number,north:number,east:number,city:string,signal:AbortSignal){
  const z=14, size=2**z;
  const col=(x:number)=>Math.floor((x+180)/360*size);
  const row=(y:number)=>Math.floor((1-Math.asinh(Math.tan(y*Math.PI/180))/Math.PI)*size/2);
  const jobs:Promise<RoadPreview[]>[]=[];
  for(let x=col(west);x<=col(east);x++)for(let y=row(north);y<=row(south);y++){
    if(jobs.length>=6) break;
    jobs.push((async()=>{
      const res=await fetch(`https://vector.openstreetmap.org/shortbread_v1/${z}/${x}/${y}.mvt`,{signal:AbortSignal.any([signal,AbortSignal.timeout(7000)])});
      if(!res.ok)return [];
      const layer=new VectorTile(new Pbf(new Uint8Array(await res.arrayBuffer()))).layers.street_labels;
      const paths:RoadPreview[]=[];
      for(let i=0;i<(layer?.length??0);i++){
        const f=layer.feature(i);
        const {name,kind,ref}=f.properties;
        if(typeof name!=='string'||!['motorway','trunk','primary','secondary','tertiary','residential','living_street','unclassified'].includes(String(kind)))continue;
        const g=f.toGeoJSON(x,y,z).geometry;
        const cls=classifyRoadAuthority({name,highway:String(kind),ref:String(ref??'')},city);
        for(const line of g.type==='LineString'?[g.coordinates]:g.type==='MultiLineString'?g.coordinates:[]){
          const coordinates=line.map(([lon,lat]):[number,number]=>[lat,lon]);
          if(validPath(coordinates))paths.push({name,coordinates,authorityType:cls.authorityType,roadType:cls.roadType});
        }
      }
      return paths;
    })());
  }
  return (await Promise.allSettled(jobs)).flatMap(r=>r.status==='fulfilled'?r.value:[]);
}
