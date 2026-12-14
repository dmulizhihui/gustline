import assert from 'node:assert/strict';
import fs from 'node:fs';
import {flight,rank,exportTable,judge,END,WINDOW,trackFor,isoDay,courseAt,sampleLine,debrief} from '../dist/rules.mjs';
import {courses} from '../dist/course.mjs';

const results=[];
const iso=(i)=>new Date(i*864e5).toISOString().slice(0,10);
let seed=3886095;
const pick=max=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>8)%max;
let n=0;
for(let i=0;i<64;i++) {
  const date=iso(64*350+i);
  assert.equal(trackFor(date),i);
  const course=courseAt(i);
  const times=course.filter(g=>!g.cross).map(g=>g.at);
  const all=course.map(g=>g.at);
  assert.equal(times.length,30);assert.equal(course.length,36);
  assert.equal(course[35].at,30600);
  assert.ok(course.every((g,j)=>!j || (g.at-course[j-1].at>=555&&! (course[j-1].cross&&g.cross))));
  const perfect=judge(course,times);
  assert.deepEqual([perfect.score,perfect.hits,perfect.bullseyes,perfect.chain,perfect.errors],[6570,30,30,30,0]);
  assert.equal(judge(course,all).errors,6);
  assert.equal(judge(course,[]).score,0);
  assert.equal(judge(course,times.map(v=>v-WINDOW)).hits,30);
  assert.equal(judge(course,times.map(v=>v+WINDOW)).hits,30);
  assert.equal(judge(course,times.map(v=>v-WINDOW-1)).hits,0);
  assert.equal(judge(course,[times[0]+WINDOW+1]).hits,0);
  assert.equal(judge(course,[times[0],times[0]+1]).hits,1);
  assert.equal(judge(course,[times[0]-WINDOW-1,times[0]]).hits,0);
  assert.equal(judge(course,[times[0]],times[0]-1).score,0);
  assert.equal(judge(course,[times[0]],times[0]).score,185);
  assert.equal(judge(course,[],times[0]+WINDOW).decisions.length,0);
  assert.equal(judge(course,[],times[0]+WINDOW+1).decisions.length,1);
  assert.equal(debrief(perfect).bias,0);
  for (let trial=0;trial<200;trial++) {
    const taps=trial===0?times:trial===1?all:trial===2?[]:trial<5?sampleLine(course,trial-3):
      Array.from({length:pick(100)},()=>pick(END)).sort((a,b)=>a-b);
    const id=(1e11+n++).toString(16).padStart(16,'0');
    const result=flight(date,id,trial%2?'B':'A',taps);
    if(trial<15)results.push(result);
    assert(result.score>=0&&result.score<=6570);
    assert(result.hits<=30&&result.errors<=6);
    const cut=pick(END);
    assert.deepEqual(judge(course,taps,cut),judge(course,taps.filter(t=>t<=cut),cut));
    assert.deepEqual(judge(course,taps,cut).decisions,judge(course,taps).decisions.filter(d=>d.stamp<=cut));
  }
}
assert.equal((new Set(courses.map(c=>c.join(',')))).size,64);
const row=results[0];
const forged={...row,score:9881};
assert.equal(rank([forged,forged,null,{},results[2]],row.day).length,1);
assert.equal(rank([forged],row.day)[0].score,6570);
assert.equal(rank(results.slice(0,40),iso(1)).length,0);
assert.equal(rank(Array.from({length:30},(_,k)=>({...row,id:String(k).padStart(16,'0')})),row.day).length,10);
assert.throws(()=>flight(row.day,row.id,'A',[END]));
assert.throws(()=>flight(row.day,row.id,'B',[3200,900]));
assert.throws(()=>flight(row.day,row.id,'C',[]));
assert.throws(()=>trackFor('2027-11-31'));
assert.equal(isoDay(new Date(2028,1,29,23,59,59)),'2028-02-29');
assert.equal(exportTable([forged]).trim().split('\t').at(-5),'6570');
console.log('Pass. '+n+' rounds, 64 tracks, boundary cases, monotonic input, day and ranking checks.');
if(process.argv[2]){
 fs.writeFileSync(process.argv[2],exportTable(results));
 console.log(results.length+' rows for the Kotlin replay checker.');
}
