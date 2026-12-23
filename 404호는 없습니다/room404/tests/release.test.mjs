import test from 'node:test'
import assert from 'node:assert/strict'
import {collect,finding} from '../dist/nightwatch.js'
import {readFileSync} from 'node:fs'
const read=file=>JSON.parse(readFileSync('dist/data/story_'+file+'.json'))
test('unlock across runs never duplicates or admits invalid ids',()=>{
 assert.deepEqual(collect(['E02','E00','E30'],null,{},['E31','E02','E13']),['E02','E13','E30'])
})
test('tape observations must match visible timecode and entry count',()=>{
 assert.deepEqual([4.45,4.5,6.9,7,8].map(x=>finding(0,x)),[false,true,true,false,false])
 assert.deepEqual([5,7.98,8,10,11].map(x=>finding(1,x)),[false,false,true,true,false])
})
test('every choice has context and each ending has its own story',()=>{
 const flow=read('flow');for(const id of Object.keys(flow.choices))assert.ok(flow.contexts[id]?.length>20)
 const endings=read('endings');assert.equal(new Set(endings.map(e=>e.ending_text)).size,30)
 for(const e of endings)assert.ok(e.cutscene.every(c=>c.caption.trim())&&e.dialogue.every(d=>d.text.trim()))
})
test('the evidence viewer has both photos and no contradictory date',()=>{
 const ev=read('evidence');assert.doesNotMatch(JSON.stringify(ev),/2006-05-12/)
 for(const id of ['EV04','EV05'])assert.ok(readFileSync('dist/'+ev.evidence.find(x=>x.id===id).image).length>10000)
})
