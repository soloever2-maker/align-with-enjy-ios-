import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import puppeteer from 'puppeteer-core'
const srv=createServer((req,res)=>{
  const file={'/':'index.html','/stage.js':'stage.js','/app.js':'app.js'}[req.url]
  if(!file){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':'text/html; charset=utf-8')
  res.end(readFileSync('beta-web/'+file))
})
await new Promise(r=>srv.listen(0,'127.0.0.1',r))
let browser
try{
 browser=await puppeteer.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})
 for(const width of [320,390,430]){
  const context=await browser.createBrowserContext()
  const errors=[]
  let p=await context.newPage()
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  await p.setViewport({width,height:760,isMobile:true,hasTouch:true})
  await p.evaluateOnNewDocument(()=>{localStorage.member='demo';localStorage.setItem('align_bio_native','fixture')})
  await p.goto('http://127.0.0.1:'+srv.address().port)
  await p.waitForSelector('.hero',{timeout:5000})
  if(width===320)await p.evaluate(()=>document.documentElement.style.fontSize='20px')
  async function check(selector){
    await p.waitForSelector(selector,{visible:true,timeout:4000})
    const bad=await p.evaluate(()=>[...document.querySelectorAll('body,nav button,article,dialog[open],.hero,.balance')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.tagName+el.className))
    assert.deepEqual(bad,[])
  }
  async function press(selector){
    await check(selector)
    await p.evaluate(sel=>document.querySelector(sel).click(),selector)
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  }
  await check('.balance')
  await press('.hero button')
  await press('.book')
  await press('dialog[open] .alt')
  await press('.book')
  await press('dialog[open] button')
  await press('nav button:first-child')
  await check('.hero strong')
  assert.equal(await p.$eval('.remaining em',x=>x.textContent),'3')
  await press('.hero button')
  await check('.session')
  await press('nav button:nth-child(4)')
  await check('.balance')
  await press('nav button:nth-child(5)')
  await press('summary')
  await press('.tools button')
  await check('article button')
  await press('nav button:first-child')
  await press('.book')
  await press('dialog[open] button')
  await press('nav button:nth-child(3)')
  await press('.cancel')
  await press('dialog[open] button')
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('enjy.lab.booking.v1')).left),3)
  assert.equal(await p.evaluate(()=>localStorage.getItem('align_bio_native')),'fixture')
  assert.deepEqual(errors,[])
  console.log('UI checks passed',width)
  await p.close()
  p=await context.newPage()
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  await p.setViewport({width,height:760,isMobile:true,hasTouch:true})
  await p.goto('http://127.0.0.1:'+srv.address().port+'/')
  await check('.hero strong')
  assert.equal(await p.$eval('.remaining em',x=>x.textContent),'3')
  await press('.hero button')
  await check('.session')
  assert.deepEqual(errors,[])
  console.log('Persistent booking verified',width)
  await context.close()
 }
}finally{if(browser)await browser.close();srv.close()}
