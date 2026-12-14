import { courses } from './course.mjs';

export const END = 31200, WINDOW = 170, RECORDS = 10, MAX_TAPS = 400;
export const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
export const isoDay = date =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((x,i) => i ? String(x).padStart(2, '0') : x).join('-');
export function trackFor(day) {
  const clock = new Date(day + 'T00:00:00Z');
  if (!/^\d{4}-\d\d-\d\d$/.test(day) || !Number.isFinite(+clock) || clock.toISOString().slice(0,10) !== day)
    throw new Error('Bad date');
  const d = clock / 86400000;
  return ((d % courses.length) + courses.length) % courses.length;
}
export function courseAt(track) {
  if (!Number.isInteger(track) || !courses[track]) throw new Error('Unknown course');
  return courses[track].map((at, i) => ({at: Math.abs(at), cross: at < 0, i}));
}
export function flightId() {
  const data = new Uint8Array(8);
  crypto.getRandomValues(data);
  return Array.from(data, x => x.toString(16).padStart(2, '0')).join('');
}

// All of the scoring is a pure, short replay. Rendering, sound and timer
// frequency can change without affecting the exact same list of taps.
export function judge(course, taps, elapsed = END) {
  let score=0, hits=0, bullseyes=0, chain=0, streak=0, errors=0, k=0;
  const decisions = [];
  for (const g of course) {
    const cutoff = g.at + WINDOW;
    const press = taps[k] <= cutoff && taps[k] <= elapsed ? taps[k] : undefined;
    if (press === undefined && elapsed <= cutoff) break;
    while (taps[k] <= cutoff && taps[k] <= elapsed) k++;
    const d = press == null ? null : press - g.at;
    let points=0, kind;
    if (g.cross) {
      if (d === null) kind='clear';
      else { kind='trap'; points=-Math.min(120,score); streak=0; errors++; }
    } else if (d === null || d < -WINDOW) {
      kind = d === null ? 'miss' : 'early';
      streak = 0;
    } else {
      const precision = Math.abs(d);
      points = 185 - Math.floor(precision/2) + Math.min(8,streak)*5;
      kind = precision <= 45 ? 'bull' : 'hit';
      bullseyes += +(kind === 'bull');
      hits++; streak++; chain = Math.max(chain,streak);
    }
    score += points;
    decisions.push({i:g.i,at:g.at,cross:g.cross,kind,points,d,stamp:press ?? cutoff+1});
  }
  return {score,hits,bullseyes,streak,chain,errors,decisions};
}
export function flight(day,id,pilot,taps) {
  if (!Array.isArray(taps) || taps.length > MAX_TAPS ||
      taps.some((x,i) => !Number.isSafeInteger(x) || x<0 || x>=END || (i>0 && x<taps[i-1])) ||
      !/^[a-f0-9]{16}$/.test(id) || !['A','B'].includes(pilot)) throw new Error('Bad flight');
  const track=trackFor(day);
  const {score,hits,bullseyes,chain,errors}=judge(courseAt(track),taps);
  return {day,track,id,pilot,taps:[...taps],score,hits,bullseyes,chain,errors};
}
export function rank(rows, day) {
  const seen=new Set(), valid=[];
  for (const row of Array.isArray(rows) ? rows.slice(0,100) : []) {
    if (row?.day !== day) continue;
    try {
      const validated=flight(day,row.id,row.pilot,row.taps);
      const key=validated.id+validated.pilot;
      if (validated.score>0 && !seen.has(key)) { seen.add(key);valid.push(validated); }
    } catch { /* Drop malformed rows. Scores are always derived from taps. */ }
  }
  // Stable ties: when scores are exactly equal the runners share their place.
  return valid.sort((a,b)=>b.score-a.score).slice(0, RECORDS);
}
export function exportTable(records) {
  return ['date\ttrack\tflight\tpilot\ttaps_ms\tscore\thits\tbullseyes\tchain\tcrosswinds',
    ...records.map(x=>flight(x.day,x.id,x.pilot,x.taps)).map(r=>
      [r.day,r.track,r.id,r.pilot,r.taps.join(','),r.score,r.hits,r.bullseyes,r.chain,r.errors].join('\t'))].join('\n')+'\n';
}
export function sampleLine(course, who) {
  // Teaching loop. Never written to the player board.
  return course.map((g,i) => {
    if (g.cross) return i % 7 === 0 && who === 1 ? g.at-23 : null;
    if (i>0 && (i+6*who)%17 === 0) return null;
    return g.at + Math.round(105*Math.cos(i*7+who*17)*Math.sin(i*4-1.2)+(who===1?16:-6));
  }).filter(x=>x!==null);
}
export function debrief(report) {
  const good=report.decisions.filter(d=>['hit','bull'].includes(d.kind)).map(x=>x.d).sort((a,b)=>a-b);
  const mid=good.length>>1;
  const bias=good.length ? good.length%2 ? good[mid] : (good[mid-1]+good[mid])/2 : 0;
  const early=report.decisions.filter(d=>d.kind==='early').length;
  const advice = report.errors>=2 ? 'Let the red crosses pass.' :
    early>=4 ? 'Wait for the ring to reach your kite.' :
    !good.length ? 'Press once at each ring.' :
    bias < -34 ? 'Wait a beat. You fly early.' : bias > 34 ? 'Aim a shade earlier.' :
    report.hits<19 ? 'Try a tap for each open ring.' :
    report.chain === 30 ? 'Unbroken chain. Chase the center.' : 'Timing looks good. Build your chain.';
  return {advice,bias:good.length ? bias : null};
}
