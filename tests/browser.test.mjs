import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';
const root=path.resolve('dist');
const mime={'.html':'text/html','.css':'text/css','.mjs':'text/javascript','.json':'application/json'};
const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost');let file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));if(!file.startsWith(root+path.sep))throw Error('invalid path');const b=await fs.readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(b)}catch{res.writeHead(404);res.end('not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'domcontentloaded'});
 await page.locator('[data-region="Kanto"]').waitFor();assert.equal(await page.locator('[data-region]').count(),9);
 await page.locator('[data-region="Kanto"]').click();await page.locator('[data-modal-choice="1"]').click();await page.locator('[data-screen="dex"]').click();await page.locator('#collectionSearch').fill('charmander');assert(await page.locator('#collectionGrid').innerText().then(t=>t.includes('Charmander')));await page.locator('#collectionSearch').fill('');
 await page.locator('[data-screen="campaign"]').click();await page.locator('.campaign-hero [data-trainer]').click();await page.locator('#board').waitFor();const box=await page.locator('#board').boundingBox();await page.keyboard.press('ArrowRight');assert.equal(await page.locator('#board').getAttribute('data-input-mode'),'keyboard');await page.keyboard.press('Enter');await page.locator('[data-select="1"]').click();await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');await page.locator('[data-live-basic]').selectOption('group');await page.locator('[data-live-super]').selectOption('high');await page.locator('#start').click();await page.waitForTimeout(1200);assert(await page.locator('#battleStats').innerText().then(t=>t.includes('Oleada 1')));await page.locator('#pause').click();assert.equal(await page.locator('#pause').innerText(),'Continuar');await page.locator('[data-action="exit"]').click();assert(await page.locator('#dialogTitle').innerText().then(t=>t.includes('Abandonar')));await page.keyboard.press('Escape');assert.deepEqual(errors,[]);console.log('Prueba de navegador superada');
}finally{await browser?.close();await new Promise(r=>server.close(r))}
