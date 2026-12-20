import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { records, complaint, proposal } from './src/records';
import { INITIAL_COMPLAINTS, INITIAL_PROPOSALS } from './src/data/mockData';

function db(value = null) {
  return {getItem:()=>value, setItem:(_,v)=>{value=v}};
}
const row = {...INITIAL_COMPLAINTS[0], id:'comp-123'};
const open = storage => records('c',complaint,INITIAL_COMPLAINTS,()=>storage);
test('Yeni tarayıcı boş başlar, kullanıcı kaydı tekrar okunur',()=>{
  const storage=db();
  assert.deepEqual(open(storage).rows,[]);
  open(storage).save([row]);
  assert.deepEqual(open(storage).rows,[row]);
});
test('Eski örnekler kullanıcı kayıtlarından ayrılır',()=>{
  const storage=db(JSON.stringify([...INITIAL_COMPLAINTS,row]));
  assert.deepEqual(open(storage).rows,[row]);
  assert.ok(INITIAL_PROPOSALS.every(proposal));
});
for (const value of ['[','{}','[null]',JSON.stringify([row,row]),JSON.stringify([{...row,upvotes:-1}])]) {
  test('Bozuk kayıt korunur '+value.length,()=>{
    const storage=db(value);
    assert.throws(()=>open(storage).save([]));
    assert.equal(storage.getItem(),value);
  });
}
test('Kota hatası gizlenmez',()=>{
  const storage=db();
  storage.setItem=()=>{throw Error('quota')};
  assert.throws(()=>open(storage).save([row]),/quota/);
});
test('Eski sekme yeni kayıtları ezemez',()=>{
  const storage=db();
  const old=open(storage);
  open(storage).save([row]);
  assert.throws(()=>old.save([]));
  assert.deepEqual(open(storage).rows,[row]);
});
test('Kurum önerisi yeniden okunur',()=>{
  const storage=db();
  const read=()=>records('p',proposal,INITIAL_PROPOSALS,()=>storage);
  const p={...INITIAL_PROPOSALS[0],id:'prop-123'};
  read().save([p]);
  assert.deepEqual(read().rows,[p]);
});

import { MOCK_STREETS } from './src/data/mockData';
import { withMetrics } from './src/metrics';
test('Kaydedilmiş yol harita yeniden yüklenince geri gelir',()=>{
  const r=MOCK_STREETS[0];
  const item={...row,streetId:r.id,streetName:r.name,city:r.city,district:r.district,authorityType:r.authorityType,roadSnapshot:r};
  const storage=db();
  open(storage).save([item]);
  const roads=withMetrics([],open(storage).rows);
  assert.equal(roads[0].id,r.id);
  assert.equal(roads[0].complaintsCount,1);
  assert.equal(withMetrics([r],open(storage).rows).length,1);
  assert.throws(()=>open(storage).save([{...item,roadSnapshot:{...r,center:[999,0]}}]));
});
