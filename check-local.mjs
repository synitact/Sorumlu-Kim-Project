// Isolated end-to-end check. The fixture serves loopback only and never uses a live project.
import {chromium} from 'playwright-core';
import {PGlite} from '@electric-sql/pglite';
import {build} from 'vite';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const outDir=mkdtempSync(join(tmpdir(),'sk-inbox-'));
const db=new PGlite();
await db.exec('create role anon; create role authenticated;');
await db.exec(readFileSync('intake.sql','utf8'));
await db.exec('set role anon');
let attempts=0;
const server=createServer(async(req,res)=>{
  if(req.method==='POST' && req.url==='/rest/v1/rpc/sk_submit'){
    try {
      let body='';
      for await(const chunk of req) body+=chunk;
      const p=JSON.parse(body);
      assert.deepEqual(Object.keys(p).sort(),['p_details','p_heading','p_kind','p_road','p_ticket','p_topic']);
      const {rows}=await db.query('select public.sk_submit($1,$2,$3,$4,$5,$6) as ticket',
        [p.p_ticket,p.p_kind,p.p_road,p.p_topic,p.p_heading,p.p_details]);
      // First transaction committed, but its receipt is lost.
      if (++attempts===1) return res.writeHead(503).end();
      res.setHeader('Content-Type','application/json');
      return res.end(JSON.stringify(rows[0].ticket));
    } catch {return res.writeHead(400).end();}
  }
  const file=req.url==='/'?'index.html':req.url.slice(1);
  if(!/^(index\.html|assets\/[\w.-]+)$/.test(file))return res.writeHead(404).end();
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html');
  res.end(readFileSync(join(outDir,file)));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port;
const tickets=[];
try {
  process.env.VITE_SUPABASE_URL=url;
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY='local-test';
  await build({logLevel:'error',build:{outDir}});
  for (const channel of ['chrome','msedge']){
    const browser=await chromium.launch({channel,headless:true});
    try {
      const page=await browser.newPage({viewport:{width:1440,height:900}});
      page.setDefaultTimeout(9000);
      const alerts=[];
      page.on('dialog',async d=>{alerts.push(d.message());await d.accept()});
      await page.route('**/*',route=>route.request().url().startsWith(url+'/')?route.continue():route.abort());
      const ticket=crypto.randomUUID();
      tickets.push(ticket);
      await page.addInitScript(t=>{
        localStorage.setItem('sorumlu_kim_onboarded','1');
        localStorage.setItem('sorumlu_kim_complaints',JSON.stringify([{
          ticket:t,id:t,streetId:'osm_way_123',streetName:'Test',city:'Siirt',district:'Merkez',
          authorityType:'IL_OZEL',category:'diger',title:'Yerel deneme',description:'Test kaydı',
          author:'Anonim',date:'2026-12-20',status:'beklemede',upvotes:0,downvotes:0
        }]));
      },ticket);
      await page.goto(url);
      const click=text=>page.getByText(text,{exact:true}).filter({visible:true}).first().click();
      await click('Bildirimler');
      assert.equal(attempts,channel==='chrome'?0:2);
      await click('Proje ekibine adsız gönder');
      if(channel==='chrome'){
        await page.getByRole('button',{name:'Proje ekibine adsız gönder'}).waitFor();
        assert.ok(alerts.some(a=>a.includes('doğrulanamadı')));
        await click('Proje ekibine adsız gönder');
      }
      await page.getByText(ticket,{exact:false}).waitFor();
      await page.reload();
      await click('Bildirimler');
      await page.getByText(ticket,{exact:false}).waitFor();
      console.log(channel,'receipt persisted');
    } finally {await browser.close()}
  }
  await db.exec('reset role');
  assert.equal(attempts,3);
  assert.deepEqual((await db.query('select ticket from sk_private.inbox')).rows.map(r=>r.ticket).sort(),tickets.sort());
  console.log('Two browsers, three attempts, two unique anonymous records.');
} finally {server.close();await db.close()}
