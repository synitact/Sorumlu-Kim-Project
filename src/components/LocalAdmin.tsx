import React,{useState} from 'react';
import type {Complaint,AuthorityCorrectionProposal,StreetSegment} from '../types';
import {Download,Undo2} from 'lucide-react';
import {evidence} from '../services/evidence';
export function LocalAdmin({complaints,proposals,roads,update,review}:{complaints:Complaint[],proposals:AuthorityCorrectionProposal[],roads:StreetSegment[],update:(a:Complaint[])=>boolean,review:(a:AuthorityCorrectionProposal[])=>boolean}){
 const [query,set]=useState('');
 const [undo,remember]=useState<null|(()=>boolean)>(null);
 const match=(s:string)=>s.toLocaleLowerCase('tr').includes(query.trim().toLocaleLowerCase('tr'));
 function download(){
 const csv=[['Tür','Yol','Kayıt','Durum'],...complaints.map(c=>['Bildirim',c.streetName,c.title,c.status]),...proposals.map(p=>['Öneri',p.streetName,p.reason,p.status])].map(r=>r.map(v=>'"'+v.replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(';')).join('\r\n');
 const anchor=document.createElement('a');anchor.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv'}));anchor.download='yerel-kayitlar.csv';anchor.click();setTimeout(()=>URL.revokeObjectURL(anchor.href),1000);
 }
 return <div className="sk-scroll"><div className="sk-hub"><small>BU CİHAZ · YEREL VERİ</small><h1>Yönetim paneli</h1>
 <p>Bu işlemler yalnızca bu tarayıcıdaki kayıtları değiştirir. Kurumlara bilgi gönderilmez. Dışa aktarılan dosya bildirim metinlerini içerir.</p>
 <button onClick={download}><Download/> CSV olarak dışa aktar</button>
 {undo&&<button onClick={()=>{if(undo())remember(null)}}><Undo2/> Son işlemi geri al</button>}
 <input className="sk-input" placeholder="Yol veya kayıt ara" value={query} onChange={e=>set(e.target.value)}/>
 <h2>Bildirimler · {complaints.length}</h2>
 {complaints.filter(c=>match(c.streetName+c.title)).map(c=><article key={c.id}><strong>{c.title}</strong><p>{c.streetName} · {c.date}</p>
 <button className="sk-primary" onClick={()=>{if(update(complaints.map(x=>x.id===c.id?{...x,status:x.status==='cozuldu'?'beklemede':'cozuldu'}:x)))remember(()=>()=>update(complaints))}}>{c.status==='cozuldu'?'Yeniden aç':'Çözüldü olarak işaretle'}</button></article>)}
 <h2>Kurum önerileri · {proposals.length}</h2>
 {proposals.filter(p=>match(p.streetName+p.reason)).map(p=><article key={p.id}><strong>{p.streetName}</strong><p>{p.reason}</p><button className="sk-primary" onClick={()=>{if(review(proposals.map(x=>x.id===p.id?{...x,status:p.status==='reddedildi'?'inceleniyor':'reddedildi'}:x)))remember(()=>()=>review(proposals))}}>{p.status==='reddedildi'?'İncelemeye al':'Öneriyi reddet'}</button></article>)}
 <h2>Yüklenen yollar · {roads.length}</h2>
 {roads.filter(r=>match(r.name)).slice(0,50).map(r=>{const doc=evidence(r.city,r.name,r.routeRef,r.district);return <article key={r.id}><strong>{r.name} · {r.city}</strong>{doc?<a href={doc.url} target="_blank" rel="noreferrer">{doc.label}</a>:<p>Kesim teyidi bekleniyor</p>}</article>})}
 <p>İlk 50 eşleşme gösterilir. Diğer yollar için aramayı daraltın.</p></div></div>
}
