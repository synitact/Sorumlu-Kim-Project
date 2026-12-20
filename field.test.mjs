import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {classifyRoadAuthority as classify, municipalName, TURKEY_PROVINCES,
  provinceKey,fetchRoadByOsmWay,geocodeSearch} from './src/services/roadService';

test('İl anahtarları tektir ve yazım farkı yönetilir',()=>{
  assert.equal(new Set(TURKEY_PROVINCES.map(p=>provinceKey(p.name))).size,81);
  assert.equal(provinceKey('Hakkâri'),provinceKey('Hakkari'));
  assert.equal(provinceKey('İZMİR İLİ'),'izmir');
});
test('Eksik ilçeden belediye adı türetilmez',()=>{
  assert.equal(municipalName('İstanbul','Kadıköy'),'KADIKÖY BELEDİYESİ');
  assert.equal(municipalName('Bolu','Merkez'),'BOLU BELEDİYESİ');
  assert.match(municipalName('İstanbul'),/TEYİDİ/);
});
test('Cadde ve çevre yolu kelimeleri tek başına görev belirlemez',()=>{
  for (const name of ['Deneme Caddesi','Çevre Yolu'])
    assert.equal(classify({name,highway:'residential'},'İstanbul').authorityType,'ILCE');
});
test('Rota numaraları ve kırsal yol işareti',()=>{
  for (const ref of ['D100','D-100','D.100','D 100','O-7'])
    assert.equal(classify({ref,highway:'primary'},'Bolu').authorityType,'KGM');
  assert.equal(classify({highway:'unclassified',name:'Örnek Köy Yolu'},'Bolu').authorityType,'IL_OZEL');
  assert.equal(classify({highway:'unclassified',name:'Üniversite'},'Bolu').authorityType,'ILCE');
});
test('Yedek hizmet ve eksik yanıt kontrolü',async()=>{
  const original=globalThis.fetch;
  try {
    const calls=[];
    globalThis.fetch=async url=>{
      calls.push(url);
      return calls.length===1 ? new Response(null,{status:502}) :
        Response.json({elements:[{id:42,type:'way',geometry:[{lat:41,lon:29},{lat:41.01,lon:29}],tags:{highway:'residential',name:'Test'}}]});
    };
    const road=await fetchRoadByOsmWay(42,'İstanbul','Kadıköy');
    assert.equal(road.district,'Kadıköy');
    assert.equal(new Set(calls).size,2);
    assert.equal(await fetchRoadByOsmWay(99,'İstanbul'),null);
    globalThis.fetch=async ()=>Response.json([{lat:'41',lon:'29',address:{state:'İstanbul',town:'Kadıköy'},name:'Test'}]);
    assert.equal((await geocodeSearch('Test'))[0].district,'Kadıköy');
  } finally {globalThis.fetch=original;}
});
