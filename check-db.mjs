import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const db=new PGlite();
try {
  await db.exec('create role anon; create role authenticated;');
  await db.exec(readFileSync('intake.sql','utf8'));
  await db.exec('set role anon');
  const send=(details='Deneme',kind='complaint',topic='diger',id=1)=>db.query(
    "select public.sk_submit($1,$2,'osm_way_123',$3,'Test',$4)",
    ['00000000-0000-4000-8000-00000000000'+id,kind,topic,details]);
  await send();
  await send();
  await assert.rejects(send('Farklı'));
  await assert.rejects(send('','complaint','diger',2));
  await send('Kurum önerisi','correction','ILCE',3);
  await assert.rejects(db.query('select * from sk_private.inbox'));
  await db.exec('reset role');
  assert.equal((await db.query('select * from sk_private.inbox')).rows.length,2);
  console.log('PG OK: anonymous insert, retry, conflict, invalid input, correction, private inbox');
} finally {await db.close()}
