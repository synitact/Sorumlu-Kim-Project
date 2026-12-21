import React,{useEffect,useState} from 'react';
import {Map,Inbox,BookOpen,Menu,LocateFixed,Search,X,MapPin,ChevronRight,Sun,Moon,Layers,Route,Star,Navigation,ArrowUpRight,ChevronDown,Landmark,ClipboardList,Settings,ExternalLink,HelpCircle,ShieldCheck,BarChart3,Construction,FileText} from 'lucide-react';
import {geocodeSearch,GeoPlace,TURKEY_PROVINCES} from '../services/roadService';
import type {StreetSegment,ViewTab,AuthorityType,ComplaintCategory} from '../types';
import {AUTHORITIES_META} from '../data/mockData';

export const services:[string,string,ComplaintCategory,RegExp][]=[
 ['Asfalt ve çukur','Yolun bakımından sorumlu belediye veya Karayolları','asfalt_cukur',/çukur|asfalt|yol bozuk/],
 ['Aydınlatma','Bölgenin elektrik dağıtım şirketi','aydinlatma',/lamba|aydınlat|ışık yanm/],
 ['Kaldırım ve rampa','Yolun bağlı olduğu belediyenin fen işleri','kaldirim_yaya',/rampa|kaldırım|engelli/],
 ['Su ve kanalizasyon','Yerel su ve kanalizasyon idaresi','altyapi_kazi',/rögar|kanalizasyon|su kaça|su boru/],
 ['Doğalgaz kazısı','Bölgenin doğalgaz dağıtım şirketi','altyapi_kazi',/doğal ?gaz/],
 ['İnternet altyapısı','İlgili altyapı işletmecisi','altyapi_kazi',/internet|fiber/],
 ['Trafik ve tabela','Yolun bağlı olduğu ulaşım veya trafik birimi','tabela_sinyalizasyon',/trafik|tabela|sinyal/],
 ['Çöp ve temizlik','Belediyenin temizlik işleri','diger',/çöp|temizlik/],
 ['Park ve yeşil alan','Belediyenin park ve bahçeler birimi','diger',/yeşil alan|park ve|oyun park/],
 ['Sahipsiz hayvanlar','Belediyenin veteriner işleri','diger',/hayvan|köpek|kedi/],
 ['Gürültü','Kaynağa göre belediye veya çevre birimi','diger',/gürültü/],
 ['Diğer','İlgili yerel yönetimin başvuru birimi','diger',/diğer/]
];
const tabs=[['harita','Harita',Map],['sikayetler','Bildirimler',Inbox],['rehber','Rehber',BookOpen],['menu','Menü',Menu]] as const;
export function Navbar(p:{currentTab:ViewTab,onSelectTab:(t:ViewTab)=>void,streets:StreetSegment[],selectedCity:string,onSelectCity:(s:string)=>void,activeAuthorityFilter:AuthorityType|'ALL',onSelectAuthorityFilter:(a:AuthorityType|'ALL')=>void,onSelectStreet:(s:StreetSegment)=>void,onUseGps:()=>void,isGpsLoading:boolean,isMultiSelectMode:boolean,onToggleMultiSelectMode:()=>void,multiSelectedCount:number,utilityWorksCount?:number,theme:string,onToggleTheme:()=>void,onSearchLocation:(p:GeoPlace)=>void,onOpenHelp:()=>void,issue:number,onIssue:(i:number)=>void}){
 const [q,setQ]=useState(''),[results,setResults]=useState<GeoPlace[]>([]),[busy,setBusy]=useState(false);
 const text=q.trim().toLocaleLowerCase('tr'), issue=services.findIndex(x=>x[3].test(text));
 const place=issue<0?q.trim():q.trim().slice(0,text.search(services[issue][3])).trim();
 useEffect(()=>{
   setResults([]);setBusy(false);
   if(place.length<3)return;
   let active=true;setBusy(true);
   const timer=setTimeout(async()=>{const items=await geocodeSearch(place);if(active){setResults(items);setBusy(false)}},600);
   return ()=>{active=false;clearTimeout(timer)};
 },[place]);
 const matches=p.streets.filter(s=>place.length>1&&s.name.toLocaleLowerCase('tr').includes(place.toLocaleLowerCase('tr'))).slice(0,3);
 const go=(t:ViewTab)=>{setQ('');p.onSelectTab(t)};
 return <>
 <header className="sk-head">
 <button className="sk-brand" onClick={()=>go('harita')}><i><MapPin size={25} strokeWidth={2.5}/></i><span>Sorumlu <em>Kim?</em></span></button>
 <nav className="sk-nav">{tabs.map(([id,title,Icon])=><button key={id} aria-current={(p.currentTab==='dilekce'?'rehber':tabs.some(t=>t[0]===p.currentTab)?p.currentTab:'menu')===id?'page':undefined} onClick={()=>go(id)}><Icon size={20}/>{title}</button>)}</nav>
 <div className="sk-tools"><button title="Nasıl çalışır?" onClick={p.onOpenHelp}><HelpCircle size={20}/></button><button title="Gece / Gündüz modu" onClick={p.onToggleTheme}>{p.theme==='dark'?<Sun/>:<Moon/>}</button></div>
 </header>
 {p.currentTab==='harita'&&<div className="sk-find">
 <div className="sk-box"><Search size={21}/><input aria-label="Adres veya sorun ara" placeholder="Adres veya sorun ara" value={q} onKeyDown={e=>{if(e.key==='Escape')setQ('')}} onChange={e=>setQ(e.target.value)}/>
 {q&&<button aria-label="Aramayı temizle" onClick={()=>setQ('')}><X size={18}/></button>}
 <button aria-label="Konumumu Bul (GPS)" title="Konumumu Bul (GPS)" disabled={p.isGpsLoading} onClick={()=>{setQ('');p.onUseGps()}}><LocateFixed className={p.isGpsLoading?'animate-pulse':''} size={22}/></button></div>
 {text&&<div className="sk-results">
 {issue>=0&&<button onClick={()=>{p.onIssue(issue);go('rehber')}}><BookOpen/><span>{services[issue][0]}<small>{services[issue][1]}</small></span><ChevronRight/></button>}
 {matches.map(s=><button key={s.id} onClick={()=>{p.onIssue(issue);p.onSelectStreet(s);setQ('')}}><MapPin/><span>{s.name}<small>{s.district} · {s.city}</small></span></button>)}
 {results.map((r,i)=><button key={i} onClick={()=>{p.onIssue(issue);p.onSearchLocation(r);setQ('')}}><Navigation/><span>{r.title}<small>{r.subtitle}</small></span>{r.isRoad&&<small>YOL</small>}</button>)}
 {!results.length&&!matches.length&&issue<0&&<p>{busy?'Aranıyor…':text.length<3?'En az üç karakter girin.':'Adres bulunamadı. İlçe veya sokak adı ekleyin.'}</p>}
 </div>}
 </div>}</>
}
export const directory='https://www.turkiye.gov.tr/belediyeler';
export function Hub({guide,issue,setIssue,go,help,privacy,starred,select,city,choose,admin}:{guide:boolean,issue:number,setIssue:(n:number)=>void,go:(v:ViewTab)=>void,help:()=>void,privacy:()=>void,starred:StreetSegment[],select:(s:StreetSegment)=>void,city:string,choose:(s:string)=>void,admin:()=>void}){
 return <div className="sk-scroll"><div className="sk-hub">
 <small>SORUMLU KİM?</small><h1>{guide?'Kurum ve başvuru rehberi':'Menü'}</h1>
 {guide?<><p>Konuyu seçin. İlgili birimi başvuru öncesinde kurumdan teyit edin.</p>
 <div className="sk-services">{services.map(([label],i)=><button key={label} aria-pressed={i===issue} onClick={()=>setIssue(i)}>{label}</button>)}</div>
 {issue>=0&&<article><strong>{services[issue][0]}</strong><p>{services[issue][1]}</p><button className="sk-primary" onClick={()=>go('harita')}>Haritada yol seç <ArrowUpRight/></button></article>}
 <h2>Resmî kanallar</h2>
 <a href={directory} target="_blank" rel="noreferrer"><Landmark/> Belediye ve bağlı kurumlar · e-Devlet <ExternalLink/></a>
 <a href="https://yol.kgm.gov.tr/" target="_blank" rel="noreferrer"><Route/> Karayolları yol bilgileri <ExternalLink/></a>
 <a href="tel:159"><Navigation/> KGM yol danışma · 159</a>
 <button onClick={()=>go('dilekce')}><FileText/> Dilekçe <ChevronRight/></button>
 <a href="https://www.cimer.gov.tr/" target="_blank" rel="noreferrer"><ClipboardList/> CİMER başvurusu <ExternalLink/></a>
 <a href="https://www.turkiye.gov.tr/cimer-basvuru-sorgulama" target="_blank" rel="noreferrer"><Search/> CİMER başvuru sorgulama <ExternalLink/></a>
 <article><strong>Başvurunuzu takip edin</strong><p>Yolu, konumu, tarihi ve talebinizi belirtin. Dilekçeyi kontrol edip kurumun resmî kanalına kendiniz iletin. Kurumun verdiği başvuru numarasını saklayın. Buradaki anonim kayıtlar resmî başvuru oluşturmaz.</p></article></>:<>
 <h2>Favori yollarım</h2>{starred.map(s=><button key={s.id} onClick={()=>select(s)}><Star/>{s.name} · {s.city}<ChevronRight/></button>)}{!starred.length&&<p>Yol kartındaki yıldızla bu cihaza favori ekleyebilirsiniz.</p>}
 <h2>Şehir ve analiz</h2>
 <button onClick={()=>go('istatistikler')}><BarChart3/> İstatistikler <ChevronRight/></button>
 <button onClick={()=>go('isi_haritasi')}><Layers/> Açık bildirim oranları <ChevronRight/></button>
 <button onClick={()=>go('kamu_calismalari')}><Construction/> Altyapı çalışmaları <ChevronRight/></button>
 <h2>Destek ve ayarlar</h2>
 <button onClick={help}><HelpCircle/> Nasıl çalışır?</button>
 <button onClick={privacy}><ShieldCheck/> Gizlilik ve veriler</button>
 <button onClick={admin}><Settings/> Yerel yönetim paneli <ChevronRight/></button>
 </>}
 </div></div>
}
