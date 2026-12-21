import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {nearbyRoad,withMetrics} from './src/metrics';
const road={id:'a',coordinates:[[41,29]]};
test('Açık oranı yol bazında hesaplanır',()=>{
  const rows=['beklemede','iletildi','cozuldu','reddedildi'].map(status=>({status,streetId:'a'}));
  const [a,b]=withMetrics([road,{id:'b'}],rows);
  assert.equal(a.chronicScore,50);
  assert.equal(a.complaintsCount,4);
  assert.equal(b.complaintsCount,0);
  assert.equal(a.verifiedByCommunity,false);
});
test('Uzak yol seçilmez',()=>assert.equal(nearbyRoad([road],39,30),null));
test('Yakın yol seçilir',()=>assert.equal(nearbyRoad([road],41.0001,29),road));
test('Uzun bir yolun orta noktası da seçilebilir',()=>{
  const line={id:'long',coordinates:[[41,29],[41,29.02]]};
  assert.equal(nearbyRoad([line],41,29.01),line);
  assert.equal(nearbyRoad([line],41.01,29.01),null);
});
