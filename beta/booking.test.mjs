import {test} from 'node:test'
import assert from 'node:assert/strict'
import {demo,change,hour,day,save,read,packages} from './booking.mjs'
const start=2000000000000,s=demo(start)
const act=(s,op,id=0,h=0)=>change(s,op,id,start+h*hour).state
const a=act(s,'book')
test('booking debits once',()=>{assert.equal(a.left,3);assert.equal(act(a,'book'),a)})
test('cancellation credits once',()=>{const b=act(a,'cancel');assert.deepEqual(b,s);assert.equal(act(b,'cancel'),b)})
test('exact cancellation boundary',()=>{assert.equal(act(a,'cancel',0,3).left,4);assert.equal(act(a,'cancel',0,3.001),a)})
test('closed and past sessions',()=>{assert.equal(act(s,'book',2),s);assert.equal(act(s,'book',0,5),s)})
test('balance cannot go negative',()=>{const b=act(demo(start,1),'book');assert.equal(act(b,'book',1),b)})
test('package durations and expiry',()=>{for(const [n,d] of packages)assert.equal(demo(start,n).expires,start+d*day);const e={...s,expires:start-1};assert.equal(act(e,'book'),e)})
test('freeze and cap',()=>{const f=act(a,'freeze');assert.equal(act(f,'book',1),f);const r=act(f,'resume',0,300);assert.equal(r.expires,s.expires+10*day);assert.equal(act(r,'freeze'),r);assert.deepEqual(r.ids,[0])})
test('reset and reopen preserve unrelated storage',()=>{const m=new Map([['member','demo'],['align_bio_native','marker']]);const st={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};save(st,a);assert.deepEqual(read(st),a);save(st,demo());assert.equal(read(st).left,4);assert.equal(m.get('member'),'demo');assert.equal(m.get('align_bio_native'),'marker')})
