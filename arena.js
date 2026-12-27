'use strict';

const CoachArena = (() => {
  const copy={
    it:{title:'COACH MARCO · ARENA',medals:'Le mie medaglie',days:'Giorni di allenamento',points:'Punti XP',weekly:'Sfida della settimana',group:'Community',optin:'Partecipa con un nickname. La community vede solo il nickname e i punteggi. Premi virtuali.',nick:'Nickname',enable:'Entra nell’Arena',disable:'Esci dall’Arena',leave:'Uscire dalle sfide e nascondere il profilo?',signIn:'Accedi per partecipare alle sfide tra utenti.',offline:'Connessione non disponibile. I risultati locali restano visibili.',refresh:'Aggiorna classifica',weekRank:'Classifica settimanale',monthRank:'Classifica mensile',noRank:'Ancora nessun punteggio.',rules:'Un punto per giorno di allenamento, massimo quattro a settimana. Rispetta i giorni di recupero. Classifiche aggiornate all’accesso nell’Arena.',duel:'Sfide 1 contro 1',duelRules:'Invita un amico con il codice. Obiettivo: 3 giorni di allenamento in 7 giorni. Inizia il giorno successivo all’accettazione (UTC).',create:'Crea sfida',join:'Accetta sfida',code:'Codice invito',cancel:'Annulla sfida',pending:'In attesa',active:'In corso',upcoming:'Inizio domani',finished:'Conclusa',expired:'Scaduta',cancelled:'Annullata',you:'Tu',opponent:'Avversario',goal:'Obiettivo raggiunto!',error:'Operazione non riuscita. Riprova.',loading:'Caricamento Arena…',none:'Nessuna sfida.',bronze:'Bronzo',silver:'Argento',gold:'Oro',diamond:'Diamante',discipline:'Disciplina',advanced:'Spartano',weeks:'4 settimane consecutive, almeno 3 giorni ciascuna',full:'Completa un programma Advanced',received:'Conquistata',record:'Record personale',recordHint:'Migliora serie confrontabili'},
    de:{title:'COACH MARCO · ARENA',medals:'Meine Medaillen',days:'Trainingstage',points:'XP-Punkte',weekly:'Wochen-Challenge',group:'Community',optin:'Mit einem Nickname teilnehmen. Die Community sieht nur Nickname und Punkte. Virtuelle Preise.',nick:'Nickname',enable:'Arena betreten',disable:'Arena verlassen',leave:'Challenges verlassen und Profil ausblenden?',signIn:'Melde dich für Challenges mit anderen an.',offline:'Keine Verbindung. Lokale Ergebnisse bleiben sichtbar.',refresh:'Rangliste aktualisieren',weekRank:'Wochenrangliste',monthRank:'Monatsrangliste',noRank:'Noch keine Punkte.',rules:'Ein Punkt pro Trainingstag, höchstens vier pro Woche. Erholungstage einhalten. Ranglisten werden beim Arena-Aufruf aktualisiert.',duel:'1-gegen-1-Challenges',duelRules:'Lade einen Freund per Code ein. Ziel: 3 Trainingstage in 7 Tagen. Start am Tag nach Annahme (UTC).',create:'Challenge erstellen',join:'Challenge annehmen',code:'Einladungscode',cancel:'Challenge abbrechen',pending:'Wartet',active:'Läuft',upcoming:'Start morgen',finished:'Beendet',expired:'Abgelaufen',cancelled:'Abgebrochen',you:'Du',opponent:'Gegner',goal:'Ziel erreicht!',error:'Aktion fehlgeschlagen. Erneut versuchen.',loading:'Arena wird geladen…',none:'Keine Challenges.',bronze:'Bronze',silver:'Silber',gold:'Gold',diamond:'Diamant',discipline:'Disziplin',advanced:'Spartaner',weeks:'4 Wochen in Folge, je mindestens 3 Tage',full:'Advanced-Programm abschließen',received:'Erreicht',record:'Persönlicher Rekord',recordHint:'Vergleichbare Sätze verbessern'},
    en:{title:'COACH MARCO · ARENA',medals:'My medals',days:'Training days',points:'XP points',weekly:'Weekly challenge',group:'Community',optin:'Join with a nickname. The community sees only your nickname and scores. Virtual rewards.',nick:'Nickname',enable:'Join Arena',disable:'Leave Arena',leave:'Leave challenges and hide your profile?',signIn:'Sign in to challenge other users.',offline:'Connection unavailable. Local results remain visible.',refresh:'Refresh rankings',weekRank:'Weekly leaderboard',monthRank:'Monthly leaderboard',noRank:'No leaderboard scores yet.',rules:'One point per training day, up to four per week. Respect recovery days. Rankings update when you visit Arena.',duel:'1-on-1 challenges',duelRules:'Invite a friend with a code. Goal: 3 training days in 7 days. Starts the day after acceptance (UTC).',create:'Create challenge',join:'Accept challenge',code:'Invite code',cancel:'Cancel challenge',pending:'Waiting',active:'In progress',upcoming:'Starts tomorrow',finished:'Finished',expired:'Expired',cancelled:'Cancelled',you:'You',opponent:'Opponent',goal:'Goal achieved!',error:'Action failed. Try again.',loading:'Loading Arena…',none:'No challenges yet.',bronze:'Bronze',silver:'Silver',gold:'Gold',diamond:'Diamond',discipline:'Discipline',advanced:'Spartan',weeks:'4 consecutive weeks, at least 3 days each',full:'Complete an Advanced program',received:'Earned',record:'Personal record',recordHint:'Improve comparable sets'}
  };
  const progressCopy={
    it:{daily:'Sfida di oggi',monthly:'Sfida del mese',sessions:'Allenamenti completati',level:'Livello Arena',next:'XP verso il prossimo livello',category:'Categoria',workout:'Primo allenamento',platinum:'Platino',pushups:'1.000 piegamenti',pullups:'500 trazioni',regular30:'30 giorni attivi',duelWin:'Prima vittoria',rest:'Premio recupero',restHint:'Allenati 3 o 4 giorni alla settimana per 4 settimane consecutive',completed:'Sfide concluse'},
    de:{daily:'Tageschallenge',monthly:'Monatschallenge',sessions:'Abgeschlossene Trainings',level:'Arena-Stufe',next:'XP bis zur nächsten Stufe',category:'Kategorie',workout:'Erstes Training',platinum:'Platin',pushups:'1.000 Liegestütze',pullups:'500 Klimmzüge',regular30:'30 aktive Tage',duelWin:'Erster Sieg',rest:'Erholungspreis',restHint:'Trainiere 4 Wochen in Folge an 3 oder 4 Tagen pro Woche',completed:'Abgeschlossene Challenges'},
    en:{daily:'Daily challenge',monthly:'Monthly challenge',sessions:'Completed workouts',level:'Arena level',next:'XP to the next level',category:'Division',workout:'First workout',platinum:'Platinum',pushups:'1,000 push-ups',pullups:'500 pull-ups',regular30:'30 active days',duelWin:'First win',rest:'Recovery award',restHint:'Train on 3 or 4 days per week for 4 consecutive weeks',completed:'Completed challenges'}
  };
  const stamp=date=>typeof date==='string'&&Number.isFinite(Date.parse(date))?new Date(date).toISOString().slice(0,10):null;
  function localStats(history,programs=[],rules=null){
    const today=new Date().toISOString().slice(0,10);
    const dates=new Set(history.filter(row=>row?.sets>0&&!row.practice).map(row=>stamp(row.date)).filter(date=>date&&date<=today));
    // Unified completed sessions: legacy history + Smart Builder programs, deduplicated.
    let sessions=dates.size;
    if(rules&&typeof IntelligentProgress!=='undefined'){
      const collected=IntelligentProgress.collect(history??[],programs??[],rules);
      for(const session of collected){const date=stamp(session.date);if(date&&date<=today)dates.add(date);}
      const programFloor=(programs??[]).reduce((sum,program)=>sum+rules.completedHistory(program).length,0);
      sessions=IntelligentProgress.completedCount(history??[],programs??[],rules,[dates.size,programFloor]);
    }
    const week=new Date(today+'T12:00:00Z');week.setUTCDate(week.getUTCDate()-(week.getUTCDay()+6)%7);
    const start=week.toISOString().slice(0,10);
    return {totalDays:dates.size,totalSessions:sessions,points:dates.size*10,dailyScore:Number(dates.has(today)),monthScore:Math.min(12,[...dates].filter(date=>date.slice(0,7)===today.slice(0,7)).length),weekScore:Math.min(4,[...dates].filter(date=>date>=start).length),
      medals:[1,10,50,100,500].filter(count=>sessions>=count).map(count=>'sessions'+count)};
  }
  const make=(tag,text='',className='')=>Object.assign(document.createElement(tag),{textContent:text,className});
  const button=(text,action)=>Object.assign(make('button',text),{type:'button',onclick:action});
  function mount(target,lang,history=[],{profileOnly=false,onOpen,programs=[],rules=null}={}){
    if(!target)return;
    const t={...(copy[lang]??copy.en),...(progressCopy[lang]??progressCopy.en)};
    const local=localStats(history,programs,rules);
    const number=new Intl.NumberFormat(lang);
    let state=null,busy=false;
    const card=make('section','','panel arena-panel');
    const body=make('div');
    const status=make('p');status.setAttribute('role','status');
    card.append(make('h2',t.title),body,status);target.replaceChildren(card);
    const metric=(label,value)=>{
      const item=make('div','','arena-stat');item.append(make('strong',number.format(value)),make('span',label));return item;
    };
    const heading=(label)=>make('h3',label);
    const info=(label)=>make('p',label,'muted');
    function render(){
      if(!target.isConnected)return;
      body.replaceChildren();
      const stats=state?.stats?{...state.stats,
        totalDays:Math.max(state.stats.totalDays??0,local.totalDays),
        totalSessions:Math.max(state.stats.totalSessions??state.stats.totalDays??0,local.totalSessions),
        points:Math.max(state.stats.points??0,local.points),
        medals:[...new Set([...(state.stats.medals??[]),...(local.medals??[])])]}:local;
      const grid=make('div','','arena-stats');
      const level=Math.floor(stats.points/100)+1;
      grid.append(metric(t.days,stats.totalDays),metric(t.points,stats.points),metric(t.sessions,stats.totalSessions??stats.totalDays),metric(t.level,level));
      body.append(grid);
      function progress(label,value,max){
        const bar=make('progress');bar.max=max;bar.value=Math.min(value,max);bar.setAttribute('aria-label',label);
        body.append(heading(label),make('p',number.format(Math.min(value,max))+' / '+max),bar);
      }
      progress(t.weekly,stats.weekScore,4);
      if(!profileOnly){
        progress(t.daily,stats.dailyScore??0,1);
        progress(t.monthly,stats.monthScore??0,12);
        if(Number.isFinite(stats.pushups))progress(t.pushups,stats.pushups,1000);
        if(Number.isFinite(stats.pullups))progress(t.pullups,stats.pullups,500);
      }
      progress(t.next,stats.points%100,100);
      body.append(heading(t.medals));
      const medals=make('ul','','arena-medals');
      const awards=[['sessions1','🏅',t.workout,'1 '+t.sessions],['sessions10','🥉',t.bronze,'10 '+t.sessions],
        ['sessions50','🥈',t.silver,'50 '+t.sessions],['sessions100','🥇',t.gold,'100 '+t.sessions],
        ['sessions500','💎',t.platinum,'500 '+t.sessions],['pushups','🏆',t.pushups,t.pushups],['pullups','🏆',t.pullups,t.pullups],
        ['regular30','🔥',t.regular30,t.regular30],['discipline','🏅',t.rest,t.restHint],
        ['advanced','🏆',t.advanced,t.full],['record','⭐',t.record,t.recordHint],['duelWin','🏆',t.duelWin,t.duelWin]];
      for(const [id,icon,name,description] of awards){
        const earned=stats.medals?.includes(id);
        const item=make('li','',earned?'earned':'locked');
        const label=make('span',icon+' '+name);
        item.append(label,make('small',earned?'✓ '+t.received:description));
        medals.append(item);
      }
      body.append(medals);
      if(profileOnly){
        const challenges=state?.duels??[];
        body.append(info(t.active+' · '+challenges.filter(duel=>['active','upcoming','pending'].includes(duel.state)).length),
          info(t.completed+' · '+challenges.filter(duel=>duel.state==='finished').length),
          button(t.title,onOpen));
        return;
      }
      body.append(heading(t.group));
      if(!state?.userKey){body.append(info(t.signIn));return}
      if(!state.profile?.active){
        body.append(info(t.optin));
        const form=make('form','','arena-form'),label=make('label',t.nick);
        const name=Object.assign(make('input'),{required:true,maxLength:24,minLength:2,value:state.profile?.nickname??''});
        label.append(name);const join=make('button',t.enable,'primary');join.type='submit';
        form.append(label,join);form.onsubmit=event=>{event.preventDefault();void act('enable',{nickname:name.value})};body.append(form);
        return;
      }
      body.append(make('p',state.profile.nickname,'arena-nickname'),info(t.category+' · '+(['Beginner','Intermediate','Advanced'][stats.level]??'Beginner')),info(t.rules));
      const actions=make('div','','arena-actions');
      actions.append(button(t.refresh,()=>void act('refresh')),button(t.disable,()=>{if(confirm(t.leave))void act('disable')}));
      body.append(actions);
      function ranking(title,rows){
        const details=make('details');details.open=title===t.weekRank;
        details.append(make('summary',title));
        if(!rows.length)details.append(info(t.noRank));
        else{
          const list=make('ol','','arena-ranking');
          rows.forEach((row,index)=>{
            const item=make('li','',row.mine?'arena-mine':'');
            item.append(make('span',String(index+1)+'. '+row.nickname),make('strong',number.format(row.score)));
            list.append(item);
          });
          details.append(list);
        }
        return details;
      }
      body.append(ranking(t.weekRank,state.weekly??[]),ranking(t.monthRank,state.monthly??[]),heading(t.duel),info(t.duelRules));
      const invite=make('form','','arena-form'),label=make('label',t.code);
      const code=Object.assign(make('input'),{required:true,maxLength:12,minLength:12,autocomplete:'off'});
      label.append(code);const join=make('button',t.join);join.type='submit';invite.append(label,join);
      invite.onsubmit=event=>{event.preventDefault();void act('join',{code:code.value})};
      body.append(button(t.create,()=>void act('create')),invite);
      if(!state.duels?.length){body.append(info(t.none));return}
      const duels=[...state.duels].sort((a,b)=>Number(a.state==='finished')-Number(b.state==='finished'));
      let completedHeading=false;
      for(const duel of duels){
        if(duel.state==='finished'&&!completedHeading){body.append(heading(t.completed));completedHeading=true;}
        const item=make('article','','arena-duel');
        item.append(make('strong',t[duel.state]??duel.state));
        if(duel.state==='pending')item.append(make('p',t.code+' · '+duel.code,'arena-code'));
        if(duel.start&&duel.end)item.append(info(duel.start+' · '+duel.end));
        if(duel.other)item.append(make('p',t.you+' '+duel.mine+'/'+duel.goal+' · '+duel.other+' '+duel.theirs+'/'+duel.goal));
        if(duel.mine>=duel.goal)item.append(make('p','🏆 '+t.goal));
        if(['pending','active','upcoming'].includes(duel.state))item.append(button(t.cancel,()=>void act('cancel',{code:duel.code})));
        body.append(item);
      }
    }
    async function load(){
      status.textContent=t.loading;
      try{
        const reply=await fetch('/api/account/arena',{cache:'no-store'});
        if(reply.status===401){status.textContent='';return}
        if(!reply.ok)throw Error('arena');
        state=await reply.json();render();status.textContent='';
        if(!profileOnly&&state.profile?.active)void act('refresh');
      }catch{status.textContent=t.offline}
    }
    async function act(action,values={}){
      if(busy||!state?.userKey||!target.isConnected)return;
      busy=true;body.querySelectorAll('button').forEach(el=>el.disabled=true);status.textContent=t.loading;
      try{
        const reply=await fetch('/api/account/arena',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({expectedOwner:state.userKey,action,...values}),cache:'no-store'});
        if(!reply.ok)throw Error('arena');
        const next=await reply.json();
        if(next.userKey!==state.userKey)throw Error('identity');
        state=next;render();status.textContent='';
      }catch{status.textContent=t.error}
      finally{busy=false;body.querySelectorAll('button').forEach(el=>el.disabled=false)}
    }
    render();void load();
  }
  return {mount,localStats};
})();
if(typeof module!=='undefined')module.exports=CoachArena;
