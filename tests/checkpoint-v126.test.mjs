import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';

test('V126 migrations preserve a restored V124 database',()=>{
  const existing=new DatabaseSync(':memory:');
  const restored=new DatabaseSync(':memory:');
  const dir=new URL('../drizzle/',import.meta.url);
  const added=['0012_food_translation_limits.sql','0013_arena.sql'];
  const sql=name=>readFileSync(new URL(name,dir),'utf8');
  try{
    for(const name of readdirSync(dir).filter(name=>name.endsWith('.sql')&&!added.includes(name)).sort()){
      existing.exec(sql(name));
    }
    existing.prepare('INSERT INTO account_training VALUES (?,?,?)').run('fixture-user',7,'{"history":[{"sets":3}]}');
    const date='2026-12-02T00:00:00.000Z';
    existing.prepare('INSERT INTO smart_workout_programs VALUES (?,?,?)').run('fixture-user',3,'[{"id":"plan"}]');
    existing.prepare('INSERT INTO protein_goals VALUES (?,?,?,?)').run('fixture-user',2,'{"grams":140}',date);
    existing.prepare('INSERT INTO premium_subscriptions (subscription_id,site_user_id,status,premium_active,last_event_at) VALUES (?,?,?,?,?)').run('fixture-sub','fixture-user','active',1,date);
    const addNutrition=existing.prepare('INSERT INTO account_nutrition_versions VALUES (?,?,?,?,?,?)');
    addNutrition.run('fixture-user','diary',1,'operation-one','{"custom":[{"id":"food","it":"Pollo","de":"Hähnchen","en":"Chicken","micro":{"iron":1}}]}',date);
    addNutrition.run('fixture-user','profile',1,'operation-two','{"targets":{"protein":140}}',date);
    const tables=existing.prepare("SELECT name,sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all();
    const before=tables.map(({name})=>existing.prepare('SELECT * FROM "'+name+'"').all());
    for(const [{name,sql:create},rows] of tables.map((table,index)=>[table,before[index]])){
      restored.exec(create);
      for(const row of rows){
        const values=Object.values(row);
        restored.prepare('INSERT INTO "'+name+'" VALUES ('+values.map(()=>'?').join(',')+')').run(...values);
      }
    }
    for(const name of added)restored.exec(sql(name));
    assert.deepEqual(tables.map(({name})=>restored.prepare('SELECT * FROM "'+name+'"').all()),before);
    assert.deepEqual(restored.prepare('PRAGMA integrity_check').all().map(row=>row.integrity_check),['ok']);
  }finally{existing.close();restored.close();}
});
