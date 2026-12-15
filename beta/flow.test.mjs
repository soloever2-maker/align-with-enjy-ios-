import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fresh,step,flowKey} from './flow.mjs'
import {key} from './booking.mjs'
const apply=(s,...ops)=>ops.reduce((a,op)=>step(a,op,2000000000000),s)
const pending=apply(fresh(),'cash'),active=apply(pending,'approve'),waiting=apply(active,'join'),booked=apply(waiting,'release')
test('pending survives reload without credit or duplicate',()=>{assert.equal(pending.pkg,null);assert.equal(step(pending,'instapay'),pending);assert.equal(apply(JSON.parse(JSON.stringify(pending)),'approve').pkg.left,4)})
test('rejection allows retry with another method',()=>{const r=step(pending,'reject');assert.equal(r.pkg,null);assert.equal(apply(r,'instapay','approve').method,'instapay')})
test('approval only once',()=>{assert.equal(step(active,'approve'),active);assert.equal(step(active,'cash'),active)})
test('joining and leaving do not debit',()=>{assert.equal(waiting.pkg.left,4);assert.equal(apply(waiting,'leave','release').pkg.left,4)})
test('promotion debits once',()=>{assert.equal(booked.pkg.left,3);assert.deepEqual(booked.pkg.ids,[2]);assert.equal(step(booked,'release'),booked)})
test('no balance or frozen cannot promote',()=>{for(const patch of [{left:0},{frozen:42},{expires:1}]){const s={...waiting,pkg:{...waiting.pkg,...patch}};assert.equal(step(s,'release'),s)}})
test('only two reminders',()=>{const r=apply(booked,'next','next','next');assert.equal(r.alerts.length,booked.alerts.length+2);assert.equal(r.elapsed,24)})
test('muted interval stays silent',()=>{const m=apply(booked,'toggle','next');assert.deepEqual(m.alerts,booked.alerts);assert.equal(apply(m,'toggle','next').alerts.length,booked.alerts.length+1)})
test('cancel at two hours refunds once and stops reminders',()=>{const s=apply(booked,'next','next','cancel');assert.equal(s.pkg.left,4);assert.equal(apply(s,'cancel','next'),s);assert.equal(apply(booked,'cancel','next').elapsed,0)})
test('reset isolated',()=>{assert.notEqual(flowKey,key);assert.deepEqual(step(booked,'reset'),fresh())})
