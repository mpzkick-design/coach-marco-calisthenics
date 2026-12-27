const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const rules=require('../smart-builder-rules.js');
test('new programs start on the selected date and continue through weekends',()=>{
 const p={profile:{startDate:'2026-11-17'},created:new Date(2026,10,17,12).getTime(),history:[]};
 assert.deepEqual([0,2,4,6].map(n=>rules.dateAt(rules.startDate(p),n)),['2026-11-17','2026-11-19','2026-11-21','2026-11-23']);
 assert.equal(rules.dateAt('2026-12-31',2),'2027-01-02');
 assert.equal(rules.dateAt('2027-03-27',2),'2027-03-29');
});
test('legacy unstarted program uses creation date; started program keeps cadence',()=>{
 const p={profile:{startDay:0},created:new Date(2026,10,17,12).getTime(),history:[]};
 assert.equal(rules.startDate(p),'2026-11-17');p.history=[{position:0}];assert.equal(rules.startDate(p),'2026-11-23');
});
test('profile equality ignores equipment order but respects date and level',()=>{
 const a={level:2,startDate:'2026-11-17',gear:['bar','dumbbell']};
 assert.equal(rules.sameProfile(a,{...a,gear:['dumbbell','bar']}),true);
 assert.equal(rules.sameProfile(a,{...a,startDate:'2026-11-18'}),false);
 assert.equal(rules.sameProfile(a,{...a,level:0}),false);
});
test('stale program realigns future days from today, completed days never move',()=>{
 const entry=position=>({position,exercises:[{sets:[{reps:5}]}]});
 const p=rules.normalize({schemaVersion:2,profile:{startDate:'2026-11-17',weeks:8,schedule:'alternate'},history:[entry(0),entry(2)],trainingDays:[0,2,4,6,8,10]});
 // next uncompleted = offset 4 (2026-11-21); today 2026-12-27
 assert.equal(rules.effectiveDate(p,0,'2026-12-27'),'2026-11-17');
 assert.equal(rules.effectiveDate(p,2,'2026-12-27'),'2026-11-19');
 assert.equal(rules.effectiveDate(p,4,'2026-12-27'),'2026-12-27');
 assert.equal(rules.effectiveDate(p,6,'2026-12-27'),'2026-12-29');
 assert.equal(p.profile.startDate,'2026-11-17'); // stored data untouched
});
test('manual weekdays keep chosen weekdays when realigning',()=>{
 const p=rules.normalize({schemaVersion:2,profile:{startDate:'2026-11-16',weeks:8,schedule:'manual',weekdays:[0,2,4]},history:[],trainingDays:[0,2,4,7,9,11]});
 const d=rules.effectiveDate(p,0,'2026-12-27'); // Mon 16 Nov -> next Monday >= 27 Dec
 assert.equal(d,'2026-12-28');assert.equal(rules.weekday(d),0);
 assert.equal(rules.effectiveDate(p,2,'2026-12-27'),'2026-12-30');
});
test('current or future program is not shifted',()=>{
 const p=rules.normalize({schemaVersion:2,profile:{startDate:'2026-12-28',weeks:8,schedule:'alternate'},history:[],trainingDays:[0,2,4]});
 assert.equal(rules.dateShift(p,'2026-12-27'),0);
 assert.equal(rules.effectiveDate(p,0,'2026-12-27'),'2026-12-28');
});
