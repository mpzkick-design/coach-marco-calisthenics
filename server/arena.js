const day = value => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:T|$)/.test(value)) return null;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toISOString().slice(0,10) : null;
};
const dateAt = (date, offset) => new Date(Date.parse(date+'T12:00:00Z')+offset*86400000).toISOString().slice(0,10);
const monday = date => dateAt(date,-((new Date(date+'T12:00:00Z').getUTCDay()+6)%7));
const parse = (raw, fallback) => {
  try { return typeof raw === 'string' ? JSON.parse(raw) : fallback; } catch { return fallback; }
};
const performed = set => set && !set.skipped && Number.isFinite(set.reps) && set.reps>0;
const actual = entry => entry && entry.practice!==true && Array.isArray(entry.exercises) &&
  entry.exercises.some(exercise=>Array.isArray(exercise?.sets)&&exercise.sets.some(performed));

function recordedImprovement(attempts) {
  const previous=new Map();
  for(const attempt of attempts.sort((a,b)=>Date.parse(a.date)-Date.parse(b.date))){
    const rows=attempt.sets.filter(performed);
    if(!attempt.id||typeof attempt.hold!=='boolean'||!rows.length||
       rows.some(row=>!Number.isFinite(row.kg)||row.kg<0))continue;
    const key=JSON.stringify([attempt.id,attempt.hold,rows.map(row=>row.kg)]);
    const total=rows.reduce((sum,row)=>sum+row.reps,0);
    const time=Date.parse(attempt.date), prior=previous.get(key);
    if(prior&&time>prior.time&&total>prior.total)return true;
    previous.set(key,{time,total:prior?.time===time?Math.max(prior.total,total):total});
  }
  return false;
}
export function arenaStats(training, programs, today) {
  const days = new Set(), weeks = new Map(), attempts=[], sessions=new Set();
  let level=0, latest='';
  function recordSession(date, key, candidate) {
    if(!day(date)||day(date)>today)return;
    const timestamp=new Date(date).toISOString();
    sessions.add(timestamp+'|'+key);
    if([0,1,2].includes(candidate)&&timestamp>=latest){level=candidate;latest=timestamp;}
  }
  const add = value => {
    const date = day(value);
    if (date && date<=today) days.add(date);
  };
  for (const row of Array.isArray(training?.history) ? training.history : []) {
    if (row && row.practice!==true && Number.isFinite(row.sets) && row.sets>0) {
      add(row.date);
      recordSession(row.date,[row.trainingMode,row.level,row.day].join(':'),row.level);
      if(day(row.date)&&day(row.date)<=today){
        const grouped=new Map();
        for(const set of Array.isArray(row.measurements)?row.measurements:[]){
          if(!set?.id)continue;
          const key=JSON.stringify([set.id,set.hold]);
          if(!grouped.has(key))grouped.set(key,{date:row.date,id:set.id,hold:set.hold,sets:[]});
          grouped.get(key).sets.push(set);
        }
        attempts.push(...grouped.values());
      }
    }
  }
  let advanced = false;
  for (const program of Array.isArray(programs) ? programs : []) {
    const history = Array.isArray(program?.history) ? program.history : [];
    for (const entry of history) if (actual(entry)) {
      add(entry.date);
      recordSession(entry.date,entry.id??[program.id,entry.position].join(':'),program.profile?.level);
      if(day(entry.date)&&day(entry.date)<=today)for(const exercise of entry.exercises)
        if(Array.isArray(exercise?.sets))attempts.push({date:entry.date,...exercise});
    }
    if (program?.profile?.level===2 && Array.isArray(program.trainingDays) && program.trainingDays.length) {
      const positions = new Set(history.slice(program.cycleStart||0).filter(entry=>actual(entry)&&day(entry.date)&&day(entry.date)<=today).map(entry=>entry.position));
      if (program.trainingDays.every(position=>positions.has(position))) advanced = true;
    }
  }
  for (const date of days) {
    const start=monday(date);
    weeks.set(start,(weeks.get(start)||0)+1);
  }
  const weekStart=monday(today), monthStart=today.slice(0,7)+'-01';
  const weekScore=Math.min(4,weeks.get(weekStart)||0);
  const monthWeeks=new Map();
  for(const date of days) if(date>=monthStart){
    const start=monday(date);
    monthWeeks.set(start,(monthWeeks.get(start)||0)+1);
  }
  const monthScore=[...monthWeeks.values()].reduce((sum,value)=>sum+Math.min(4,value),0);
  let disciplined=false;
  for (const start of weeks.keys()) {
    if ([0,7,14,21].every(offset=>[3,4].includes(weeks.get(dateAt(start,offset))))) disciplined=true;
  }
  let pushups=0, pullups=0;
  const counted=new Set();
  for(const attempt of attempts){
    if(attempt.hold!==false||typeof attempt.id!=='string')continue;
    const rows=attempt.sets.filter(performed);
    const key=JSON.stringify([new Date(attempt.date).toISOString(),attempt.id,rows.map(row=>[row.reps,row.kg??0])]);
    if(counted.has(key))continue;
    counted.add(key);
    const reps=rows.reduce((total,row)=>total+row.reps,0);
    if(/(?:^|-)push-up$/.test(attempt.id))pushups+=reps;
    if(/(?:^|-)pull-up$/.test(attempt.id)||attempt.id==='chin-up')pullups+=reps;
  }
  const totalSessions=sessions.size;
  const medals=[...[1,10,50,100,500].filter(count=>totalSessions>=count).map(count=>'sessions'+count),
    ...(pushups>=1000?['pushups']:[]),...(pullups>=500?['pullups']:[]),
    ...(disciplined?['discipline']:[]),...(days.size>=30?['regular30']:[]),
    ...(advanced?['advanced']:[]),...(recordedImprovement(attempts)?['record']:[])];
  return {days:[...days].sort(),totalDays:days.size,totalSessions,points:days.size*10,medals,level,
    dailyScore:Number(days.has(today)),weekStart,weekScore,monthStart,monthScore,pushups,pullups};
}

const summary = ({days,...stats})=>stats;
const duelScore=(dates,duel)=>Math.min(3,dates.filter(date=>date>=duel.starts_on&&date<=duel.ends_on).length);

const validNick = value => typeof value==='string' && value.trim().length>=2 && value.trim().length<=24 &&
  /^[\p{L}\p{N} _.-]+$/u.test(value.trim());
const codePattern = /^[A-F0-9]{12}$/;
const response=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});

export async function accountArena(request,env) {
  const user=request.headers.get('oai-authenticated-user-id');
  if(!user)return response({error:'sign-in'},401);
  if(!env.DB)return response({error:'storage'},503);
  if(!['GET','POST'].includes(request.method))return response({error:'method'},405);
  const db=env.DB, now=new Date().toISOString(),today=now.slice(0,10);
  const first=(sql,...args)=>db.prepare(sql).bind(...args).first();
  const all=async(sql,...args)=>(await db.prepare(sql).bind(...args).all()).results;
  const run=(sql,...args)=>db.prepare(sql).bind(...args).run();
  const profile=id=>first('SELECT nickname,active FROM arena_profiles WHERE user_id=?',id);
  const stats=async id=>{
    const [training,programs]=await Promise.all([first('SELECT payload FROM account_training WHERE user_id=?',id),
      first('SELECT payload FROM smart_workout_programs WHERE user_id=?',id)]);
    return arenaStats(parse(training?.payload,{}),parse(programs?.payload,[]),today);
  };
  async function persistRewards(own) {
    await run('INSERT INTO arena_rewards (user_id,xp) VALUES (?,?) ON CONFLICT(user_id) DO UPDATE SET xp=MAX(xp,excluded.xp) WHERE excluded.xp>xp',user,own.points);
    const saved=await all('SELECT award FROM arena_awards WHERE user_id=?',user);
    const earned=new Set(saved.map(row=>row.award));
    for(const award of own.medals){
      if(earned.has(award))continue;
      await run('INSERT OR IGNORE INTO arena_awards (user_id,award,earned_at) VALUES (?,?,?)',user,award,now);
      earned.add(award);
    }
    const progress=await first('SELECT xp FROM arena_rewards WHERE user_id=?',user);
    return {...summary(own),medals:[...earned],points:progress?.xp??own.points};
  }
  try {
    if(request.method==='POST'){
      if(request.headers.get('Origin')!==new URL(request.url).origin ||
         !/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type')??''))return response({error:'origin'},403);
      if(Number(request.headers.get('Content-Length'))>1024)return response({error:'size'},413);
      let input;
      try{const raw=await request.text();if(new TextEncoder().encode(raw).length>1024)return response({error:'size'},413);input=JSON.parse(raw)}catch{return response({error:'input'},400)}
      if(input?.expectedOwner!==user)return response({error:'identity'},409);
      const action=input.action, current=await profile(user);
      if(action==='enable'){
        if(!validNick(input.nickname))return response({error:'nickname'},400);
        const own=await stats(user);
        await run('INSERT INTO arena_profiles (user_id,nickname,active,week_start,week_score,month_start,month_score,updated_at,training_level) VALUES (?,?,1,?,?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET nickname=excluded.nickname,active=1,week_start=excluded.week_start,week_score=excluded.week_score,month_start=excluded.month_start,month_score=excluded.month_score,updated_at=excluded.updated_at,training_level=excluded.training_level',
          user,input.nickname.trim(),own.weekStart,own.weekScore,own.monthStart,own.monthScore,now,own.level);
      }else if(action==='disable'){
        await run('UPDATE arena_profiles SET active=0 WHERE user_id=?',user);
        await run('UPDATE arena_duels SET cancelled=1 WHERE (creator=? OR opponent=?) AND cancelled=0 AND (ends_on IS NULL OR ends_on>=?)',user,user,today);
      }else if(!current?.active)return response({error:'opt-in'},403);
      else if(action==='refresh'){
        const own=await stats(user);
        await run('UPDATE arena_profiles SET week_start=?,week_score=?,month_start=?,month_score=?,updated_at=?,training_level=? WHERE user_id=? AND active=1',
          own.weekStart,own.weekScore,own.monthStart,own.monthScore,now,own.level,user);
      }else if(action==='create'){
        const code=crypto.randomUUID().replace(/-/g,'').slice(0,12).toUpperCase();
        const saved=await run('INSERT INTO arena_duels (code,creator,created_at,expires_on) SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM arena_duels WHERE creator=? AND cancelled=0 AND ((opponent IS NULL AND expires_on>=?) OR ends_on>=?))<3',
          code,user,now,dateAt(today,7),user,today,today);
        if(!saved.meta?.changes)return response({error:'limit'},409);
      }else if(action==='join'){
        const code=typeof input.code==='string'?input.code.trim().toUpperCase():'';
        if(!codePattern.test(code))return response({error:'code'},400);
        const start=dateAt(today,1);
        const saved=await run('UPDATE arena_duels SET opponent=?,starts_on=?,ends_on=? WHERE code=? AND creator<>? AND opponent IS NULL AND cancelled=0 AND expires_on>=? AND EXISTS (SELECT 1 FROM arena_profiles WHERE user_id=arena_duels.creator AND active=1)',
          user,start,dateAt(start,6),code,user,today);
        if(!saved.meta?.changes)return response({error:'unavailable'},409);
      }else if(action==='cancel'){
        const code=typeof input.code==='string'?input.code.trim().toUpperCase():'';
        if(!codePattern.test(code))return response({error:'code'},400);
        const saved=await run('UPDATE arena_duels SET cancelled=1 WHERE code=? AND (creator=? OR opponent=?) AND cancelled=0 AND (ends_on IS NULL OR ends_on>=?)',code,user,user,today);
        if(!saved.meta?.changes)return response({error:'unavailable'},409);
      }else return response({error:'action'},400);
    }

    const own=await stats(user), current=await profile(user);
    const result={userKey:user,stats:await persistRewards(own),profile:current?{nickname:current.nickname,active:Boolean(current.active)}:null,weekly:[],monthly:[],duels:[]};
    if(!current?.active)return response(result);
    const ranked=async (period,score,stamp,level)=>{
      const rows=await all('SELECT user_id,nickname,'+score+' AS points FROM arena_profiles WHERE active=1 AND training_level=? AND '+period+'=? AND '+score+'>0 ORDER BY '+score+' DESC,updated_at ASC LIMIT 20',level,stamp);
      return rows.map(row=>({nickname:row.nickname,score:row.points,mine:row.user_id===user}));
    };
    [result.weekly,result.monthly]=await Promise.all([ranked('week_start','week_score',own.weekStart,own.level),ranked('month_start','month_score',own.monthStart,own.level)]);
    const duels=await all('SELECT * FROM arena_duels WHERE creator=? OR opponent=? ORDER BY created_at DESC LIMIT 12',user,user);
    for(const row of duels){
      const otherId=row.creator===user?row.opponent:row.creator;
      const other=otherId?await profile(otherId):null;
      const state=row.cancelled?'cancelled':!row.opponent?(row.expires_on<today?'expired':'pending'):row.ends_on<today?'finished':row.starts_on>today?'upcoming':'active';
      let mine=0,theirs=0;
      if(row.starts_on&&row.ends_on&&other?.active&&!row.cancelled){
        mine=duelScore(own.days,row);
        theirs=duelScore((await stats(otherId)).days,row);
        if(state==='finished'&&mine>theirs&&!result.stats.medals.includes('duelWin')){
          await run('INSERT OR IGNORE INTO arena_awards (user_id,award,earned_at) VALUES (?,?,?)',user,'duelWin',now);
          result.stats.medals.push('duelWin');
        }
      }
      result.duels.push({code:row.code,state,other:other?.active?other.nickname:null,start:row.starts_on,end:row.ends_on,mine,theirs,goal:3});
    }
    return response(result);
  }catch{return response({error:'storage'},503)}
}
