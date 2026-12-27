/* Coach Marco V27 - pure replacement engine; safe to load into existing app. No network, no payment/auth/storage mutations. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.CoachMarcoAlternatives = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null), function () {
  'use strict';
  const EQUIPMENT = {
    machine:'machine', assisted_machine:'machine',
    free_weights:'weights', dumbbell:'weights',
    cable:'cable', band:'band',
    body:'body', wall:'body', wall_or_floor:'body', box:'body',
    bar_rings_or_support:'bar', pullup_bar:'bar', rings:'bar', parallettes:'bar'
  };
  const RELATIONS = {S:'movement', A:'adaptation', P:'progression', M:'different_pattern'};
  const SAFE_LANG = ['it','de','en'];
  const nameOf=(item,lang='it')=> (item && item.name && (item.name[SAFE_LANG.includes(lang)?lang:'it'] || item.name.en || item.name.it)) || '';
  const clone=o=>JSON.parse(JSON.stringify(o));
  function createEngine(dataset) {
    if (!dataset || !Array.isArray(dataset.catalog) || !Array.isArray(dataset.new_candidates_to_review)) throw new Error('Catalog not available');
    const catalog = new Map(dataset.catalog.map(item => [String(item.catalog_id),item]));
    const extras = new Map(dataset.new_candidates_to_review.map(item => [item.id,item]));
    function lookup(id) {
      id = String(id);
      if (catalog.has(id)) {
        const e = catalog.get(id); return { id, inCatalog:true, name:e.name, primary:e.primary, category:e.category_original, playbackPolicy:e.playback_policy };
      }
      if (extras.has(id)) {
        const e=extras.get(id);
        return { id, inCatalog:false, name:{it:e.it,de:e.de,en:e.en}, primary:null, category:'draft', equipment:EQUIPMENT[e.equipment]||e.equipment, playbackPolicy:'new_card_required' };
      }
      return null;
    }
    function fromHybrid(hybridId){return dataset.hybrid_to_catalog[hybridId]||null;}
    function candidates(sourceId, opts={}) {
      const origin=catalog.get(String(sourceId));
      if (!origin) return [];
      const lang=SAFE_LANG.includes(opts.lang)?opts.lang:'it';
      const search=(opts.search||'').trim().toLocaleLowerCase();
      const eq=opts.equipment||'all';
      const used=new Set([String(sourceId)]);
      const rows=[];
      function add(targetId,relation,rank,source,meta={}){
        targetId=String(targetId);
        if(used.has(targetId)) return;
        const item=lookup(targetId);if(!item) return;
        if(opts.catalogOnly && !item.inCatalog)return;
        if(opts.hideUnreviewed && item.playbackPolicy !== 'historically_approved_gif')return;
        const normalizedEq=EQUIPMENT[meta.equipment] || item.equipment || (item.category==='weights'?'weights':item.category==='core'||item.category==='calisthenics'||item.category==='mobility'?'body':'unknown');
        if(eq!=='all'&&eq!==normalizedEq)return;
        const title=nameOf(item,lang);
        if(search && !Object.values(item.name).some(n => String(n).toLocaleLowerCase().includes(search)))return;
        used.add(targetId);
        rows.push({id:targetId, inCatalog:item.inCatalog, title, name:item.name, relation, relationLabel:RELATIONS[relation]||'different_pattern', rank, source, equipment:normalizedEq, requiresReview:!item.inCatalog || item.playbackPolicy!=='historically_approved_gif', playbackPolicy:item.playbackPolicy, primary:item.primary});
      }
      origin.suggestions.forEach((s,i)=>add(s.in_catalog?s.catalog_id:s.extra_id,s.relation_code,i+1,'curated',s));
      // Manually searchable entries: same primary muscle only by default. Explicit full catalog search is supported but labeled not equivalent.
      if(opts.showMore || (search && rows.length<5)) {
        for(const e of dataset.catalog){
          if(String(e.catalog_id)===String(sourceId))continue;
          if(!opts.searchAll && e.primary!==origin.primary)continue;
          add(e.catalog_id, 'M',1000+e.catalog_id,'manual',{equipment: e.category_original==='weights'?'free_weights':'body'});
        }
      }
      return rows.sort((a,b)=>a.rank-b.rank).slice(0,opts.limit||100);
    }
    function createSession(level,exerciseIds,sessionSettings={}) {
      if(!['beginner','intermediate','advanced'].includes(level))throw new Error('Invalid level');
      if(!Array.isArray(exerciseIds)||exerciseIds.length!==8)throw new Error('Every workout session must contain exactly eight exercises');
      const slots=exerciseIds.map((id,i)=>{
        if(!lookup(id))throw new Error('Unknown exercise: '+id);
        return {index:i,originalId:String(id),currentId:String(id),settings:clone(sessionSettings[i]||{}),changes:[]};
      });
      return {level,slots,createdAt:new Date().toISOString()};
    }
    function replace(session, slotIndex, targetId, options={}){
      const slot=session?.slots?.[slotIndex], target=lookup(targetId);
      if(!slot||!target)throw new Error('Exercise or slot not found');
      if(!target.inCatalog && !options.allowDraft)throw new Error('New exercises require explicit manual confirmation and review');
      const prev=slot.currentId;
      if(prev===String(targetId))return session;
      slot.changes.push({from:prev,to:String(targetId),at:new Date().toISOString()});
      slot.currentId=String(targetId);
      // Deliberately never touches settings such as sets, reps, rest, timer, progress or payment.
      return session;
    }
    function undo(session,slotIndex){
      const slot=session?.slots?.[slotIndex];if(!slot)return session;
      const last=slot.changes.pop();if(last)slot.currentId=last.from;
      return session;
    }
    function restore(session,slotIndex){
      const slot=session?.slots?.[slotIndex];if(!slot)return session;
      slot.currentId=slot.originalId;slot.changes=[];return session;
    }
    return {lookup,nameOf,candidates,createSession,replace,undo,restore,fromHybrid,count:catalog.size, extraCount:extras.size, catalog:dataset.catalog};
  }
  return {createEngine,EQUIPMENT,RELATIONS};
});
