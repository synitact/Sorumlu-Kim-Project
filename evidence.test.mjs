import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {evidence,pages} from './src/services/evidence';
import {classifyRoadAuthority as classify} from './src/services/roadService';

test('KGM il yolu eşleşmesi il sınırını aşmaz',()=>{
  assert.equal(classify({ref:'56-01'},'Siirt').authorityType,'KGM');
  assert.equal(evidence('Bolu','Test','56-01'),undefined);
  assert.equal(evidence('Siirt','Test','56-01').url.endsWith('#page='+pages.Siirt['56-01']),true);
});
test('Kırsal kayıtta ad ve ilçe eşleşir',()=>{
  const tags={highway:'unclassified',name:'Ekmekçiler Köyü Yolu'};
  assert.equal(classify(tags,'Siirt','Merkez').authorityType,'IL_OZEL');
  assert.equal(evidence('Siirt',tags.name,'','Tillo'),undefined);
  assert.equal(evidence('Muş',tags.name,'','Merkez'),undefined);
});
test('Aynı isimde farklı belediyeler karıştırılmaz',()=>{
  assert.equal(evidence('Muğla','İkizce Yolu','','Menteşe').authority,'BUYUKSEHIR');
  assert.equal(evidence('Muğla','İkizce Yolu','','Bodrum'),undefined);
});
test('D320 parsel notu yalnızca ilgili caddeye bağlanır',()=>{
  assert.ok(evidence('Aydın','Denizli Bulvarı','D-320','Efeler').municipalNote);
  assert.ok(!evidence('Aydın','Başka','D320','Efeler').municipalNote);
});
test('Her güzergâhın tabloda bir sayfa bağlantısı bulunur',()=>{
  for(const [city,refs] of Object.entries(pages))for(const [code,page] of Object.entries(refs)){
    assert.ok(page>0);
    assert.equal(evidence(city,'',code).url.endsWith('#page='+page),true);
  }
});
