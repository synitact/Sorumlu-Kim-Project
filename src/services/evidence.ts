import type { AuthorityType } from '../types';

export const sources = {
  "rural": "https://www.siirtozelidaresi.gov.tr/ilimiz-koy-yollari-sicak-asfaltla-bulusuyor",
  "mugla": "https://www.mugla.bel.tr/haber/buyuksehir-guvenli-yol-calismalarina-devam-ediyor",
  "ibb": "https://yolbakim.ibb.istanbul/sikca-sorulan-sorular",
  "kgm": "https://www.kgm.gov.tr/SiteCollectionDocuments/KGMdocuments/Istatistikler/TrafikveUlasimBilgileri/",
  "o7": "https://www.kgm.gov.tr/SiteCollectionDocuments/KGMdocuments/MerkezBirimler/Kurumsal/MaliDurum/malidurum.pdf#page=23",
  "o2": "https://www.kgm.gov.tr/SiteCollectionDocuments/KGMdocuments/Duyurular/sirketonsecimilani.pdf#page=1"
};
// The first table page for each observed province and route. This does not imply ownership.
export const pages: Record<string,Record<string,number>> = {
  "Adana": {
    "D400": 77
  },
  "Adıyaman": {
    "D360": 77
  },
  "Ağrı": {
    "D965": 140,
    "D100": 149
  },
  "Aksaray": {
    "68-30": 48
  },
  "Ardahan": {
    "D955": 202
  },
  "Artvin": {
    "D010": 130
  },
  "Aydın": {
    "D320": 44
  },
  "Balıkesir": {
    "D230": 170,
    "D555": 171
  },
  "Bartın": {
    "D755": 182
  },
  "Bayburt": {
    "D052": 130,
    "D915": 131
  },
  "Bilecik": {
    "D160": 169
  },
  "Bingöl": {
    "D950": 111
  },
  "Bitlis": {
    "13-09": 150
  },
  "Bolu": {
    "D100": 67,
    "D160": 68
  },
  "Burdur": {
    "D650": 161
  },
  "Bursa": {
    "D575": 171
  },
  "Çankırı": {
    "D765": 183
  },
  "Çorum": {
    "D180": 100
  },
  "Denizli": {
    "D585": 48
  },
  "Diyarbakır": {
    "D950": 111
  },
  "Düzce": {
    "D100": 67
  },
  "Edirne": {
    "D100": 31
  },
  "Erzurum": {
    "D260": 150
  },
  "Eskişehir": {
    "D200": 68
  },
  "Gümüşhane": {
    "29-01": 136
  },
  "Hakkâri": {
    "30-03": 150
  },
  "Hatay": {
    "D825": 80
  },
  "Iğdır": {
    "D080": 201
  },
  "İzmir": {
    "D300": 43,
    "D550": 46
  },
  "Karabük": {
    "D030": 181,
    "D755": 182
  },
  "Kars": {
    "36-01": 218
  },
  "Kastamonu": {
    "D030": 181,
    "37-06": 196
  },
  "Kırklareli": {
    "D020": 31,
    "D555": 34
  },
  "Kırşehir": {
    "D260": 89,
    "D765": 91
  },
  "Kilis": {
    "D850": 81
  },
  "Kocaeli": {
    "41-77": 16
  },
  "Malatya": {
    "D300": 77
  },
  "Mardin": {
    "D380": 119,
    "D955": 122
  },
  "Mersin": {
    "D400": 77
  },
  "Muş": {
    "D300": 110
  },
  "Nevşehir": {
    "D765": 91,
    "D300": 90
  },
  "Ordu": {
    "D010": 99
  },
  "Osmaniye": {
    "80-75": 74
  },
  "Rize": {
    "D010": 129
  },
  "Samsun": {
    "D010": 99
  },
  "Siirt": {
    "56-01": 124
  },
  "Şanlıurfa": {
    "D885": 121
  },
  "Tokat": {
    "D850": 102
  },
  "Trabzon": {
    "D010": 129
  },
  "Tunceli": {
    "D885": 111
  },
  "Uşak": {
    "D300": 44
  },
  "Yalova": {
    "77-50": 190
  },
  "Yozgat": {
    "D200": 89
  },
  "Zonguldak": {
    "D750": 182
  }
};
const key=(s:string)=>s.toLocaleLowerCase('tr').normalize('NFC').replaceAll('â','a').trim().replace(/ ili$/,'');
const provincePages = new Map(Object.entries(pages).map(([name,p])=>[key(name),p]));

type Evidence={authority:AuthorityType, label:string, url:string, municipalNote?:string};
export function evidence(city:string, name:string, ref='', district=''):Evidence|undefined {
  const c=key(city), n=key(name), d=key(district);
  const routes=ref.toUpperCase().split(/[;,]/).map(v=>v.trim().replace(/^D[-. ]?/, 'D'));
  for(const route of routes){
    const page=provincePages.get(c)?.[route];
    if(typeof page === 'number'){
      const state=route.startsWith('D');
      const municipalNote=c==='aydın' && d==='efeler' && n==='denizli bulvarı' && route==='D320' ? 'https://www.efeler.bel.tr/upload/content/plan-aciklama-raporu_69d64cbdabba2.pdf#page=19' : undefined;
      return {authority:'KGM',municipalNote,label:(state?'2025 devlet':'2023 il')+' yolu listesi · '+route+' · Kesim teyidi gerekli',
        url:sources.kgm+(state?'25TrafikUlasimBilgileri':'23IlYollariTrafikUlasimBilgileri')+'.pdf#page='+page};
    }
  }
  if(c==='istanbul' && routes.includes('O-2')) return {authority:'KGM',label:'O-2 güzergâh kaydı · Kesimi teyit edin',url:sources.o2};
  if(c==='kocaeli' && routes.includes('O-7')) return {authority:'KGM',label:'Kuzey Marmara · İşletmeyi teyit edin',url:sources.o7};
  if(c==='istanbul' && d==='kadıköy' && n==='bağdat caddesi') return {authority:'BUYUKSEHIR',label:'İBB ana arter örneği',url:sources.ibb};
  if(c==='muğla' && d==='menteşe' && n==='ikizce yolu') return {authority:'BUYUKSEHIR',label:'Büyükşehir yol çalışması · Güncel kesimi teyit edin',url:sources.mugla};
  if(c==='siirt' && ['merkez','siirt merkez','siirt (merkez)'].includes(d)
    && ['ekmekçiler köyü yolu','ekmekçiler - bayraktepe grup köy yolu'].includes(n))
    return {authority:'IL_OZEL',label:'İl Özel İdaresi · Ekmekçiler–Bayraktepe çalışması (6 km). Kesimi teyit edin',url:sources.rural};
}
