/* Coach Marco V127: independent, read-only recommendation engine. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CoachRecomposition=api;})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const finite=(x)=>typeof x==='number'&&Number.isFinite(x);
const ranges={beginner:[1.6,2.0],intermediate:[1.6,2.2],advanced:[1.8,2.2]};
function targets(p){
 if(!p||!finite(p.age)||p.age<18||p.age>100)return {status:'adultOnly'};
 if(!finite(p.weight)||!finite(p.height)||p.weight<25||p.weight>300||p.height<120||p.height>230||!Object.hasOwn(ranges,p.level))return {status:'missing'};
 const bmi=p.weight/(p.height/100)**2;
 if(bmi<18.5||p.restricted===true)return {status:'review'};
 const range=ranges[p.level];
 const result={status:'ok',proteinLow:Math.round(p.weight*range[0]),proteinHigh:Math.round(p.weight*range[1]),calories:null,deficitPercent:0};
 // Maintenance is an explicit user estimate, never inferred from age or activity level.
 if(finite(p.maintenance)&&p.maintenance>=1200&&p.maintenance<=6000){
 const reduction=p.level==='advanced'?0.05:0.10;
 const kcal=Math.ceil(p.maintenance-Math.min(p.maintenance*reduction,400));
 if(kcal>=1500 && kcal<p.maintenance){
  result.calories=kcal;
  result.deficitPercent=Math.round((1-kcal/p.maintenance)*1000)/10;
 }
 }
 return result;
}
function trend(p){
 if(!p||!finite(p.weeks)||p.weeks<3||!finite(p.weightStart)||p.weightStart<=0||!finite(p.weightEnd)||p.weightEnd<=0||!finite(p.waistStart)||p.waistStart<=0||!finite(p.waistEnd)||p.waistEnd<=0||!['up','stable','down'].includes(p.strength)||!['good','poor'].includes(p.recovery))return 'insufficient';
 const loss=(p.weightStart-p.weightEnd)/p.weightStart*100/p.weeks;
 const waist=p.waistEnd-p.waistStart;
 if((p.weightStart-p.weightEnd)/p.weeks>0.9||loss>0.75||p.strength==='down'||p.recovery==='poor')return 'reviewRecovery';
 if(waist<=-1&&p.strength!=='down')return 'favorable';
 if(Math.abs(waist)<1&&Math.abs(loss)<0.25&&p.strength==='stable')return 'reviewInputs';
 return 'observe';
}
return Object.freeze({targets,trend});
});
