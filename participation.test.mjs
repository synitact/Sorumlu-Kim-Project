import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {displayName,duplicate,vote} from './src/participation';
import {payload,submit} from './src/intake';
const c={streetId:'osm_way_123',author:'Özel ad',ticket:'ticket',category:'diger',status:'beklemede',title:'İz',description:'Deneme',roadSnapshot:{center:[41,29]}};
test('Anonim seçim önceki adı kullanmaz',()=>{
  assert.equal(displayName(true,c.author),'Anonim');
  assert.equal(displayName(false,' '),'Anonim');
  assert.equal(displayName(false,' Takma Ad '),'Takma Ad');
});
test('Tekrar kontrolü Türkçe ve yol kimliğine duyarlıdır',()=>{
  assert.ok(duplicate(c,{...c,title:' iz '}));
  assert.ok(!duplicate(c,{...c,streetId:'osm_way_4'}));
  assert.ok(!duplicate({...c,status:'cozuldu'},c));
});
test('Öneri oyu değişir ve geri alınır',()=>{
  const p={votesFor:0,votesAgainst:0};
  const opposed=vote(vote(p,true),false);
  assert.equal(opposed.votesFor,0);
  assert.equal(opposed.votesAgainst,1);
  assert.equal(vote(opposed,false).votesAgainst,0);
});
test('Gelen kutusu ad ve geometri içermez',()=>{
  const body=payload(c);
  assert.deepEqual(Object.keys(body).sort(),['p_details','p_heading','p_kind','p_road','p_ticket','p_topic']);
  assert.ok(!JSON.stringify(body).includes(c.author));
  assert.equal(payload({reason:'Test',submittedBy:'Yazar',proposedAuthority:'ILCE'}).p_kind,'correction');
});
test('Sunucu hatası ve yanlış alındı başarılı sayılmaz',async()=>{
  const send=res=>submit(c,'https://example.invalid','test',async()=>res);
  await assert.rejects(send(new Response(null,{status:503})));
  await assert.rejects(send(Response.json('yanlış')));
  await send(Response.json(c.ticket));
});
