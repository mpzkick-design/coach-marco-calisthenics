// Prototipo locale tappa 1 — Coach Marco Calisthenics backend
// Auth: codice email a 6 cifre (in locale il codice viene restituito solo con DEV=1;
// in produzione va inviato via email transazionale e mai restituito).
// Sync: riusa gli handler esistenti di server/ (stessi endpoint/payload dei client)
// con uno shim D1 su SQLite locale. In produzione: Cloudflare Workers + D1.
import {DatabaseSync} from 'node:sqlite';
import {createHash, randomBytes, randomInt} from 'node:crypto';
import {readFileSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';
import worker from '../server/index.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sha = s => createHash('sha256').update(s).digest('hex');
const emailOk = e => typeof e === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

export function createBackend({dbPath=':memory:', dev=false, now=()=>Date.now()}={}){
  const db = new DatabaseSync(dbPath);
  db.exec(`CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS login_codes(email TEXT PRIMARY KEY,code_hash TEXT NOT NULL,expires_at INTEGER NOT NULL,attempts INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,user_id TEXT NOT NULL,expires_at INTEGER NOT NULL);`);
  for(const f of readdirSync(join(root,'drizzle')).filter(x=>x.endsWith('.sql')).sort()){
    try{ db.exec(readFileSync(join(root,'drizzle',f),'utf8')); }
    catch(e){ if(!/already exists|duplicate column/i.test(e.message)) throw e; }
  }
  // Shim D1 (prepare/bind/first/all/run/batch) sopra node:sqlite
  const DB = {
    prepare(sql){ let args=[]; const stmt={
      bind(...a){ args=a; return stmt; },
      async first(){ return db.prepare(sql).get(...args) ?? null; },
      async all(){ return {results: db.prepare(sql).all(...args)}; },
      async run(){ const r=db.prepare(sql).run(...args); return {meta:{changes:Number(r.changes)}}; },
    }; return stmt; },
    async batch(stmts){ const out=[]; for(const s of stmts) out.push(await s.run()); return out; },
  };
  const env = {DB, PADDLE_WEBHOOK_SECRET:'dev-only-secret-not-for-production'};
  const json=(b,s=200,h={})=>Response.json(b,{status:s,headers:{'Cache-Control':'no-store',...h}});
  const sessionUser = req => {
    const m=(req.headers.get('cookie')||'').match(/(?:^|;\s*)cm_session=([A-Za-z0-9_-]+)/);
    if(!m) return null;
    const row=db.prepare('SELECT user_id,expires_at FROM sessions WHERE token_hash=?').get(sha(m[1]));
    return row && row.expires_at>now() ? row.user_id : null;
  };
  async function fetch(request){
    const url=new URL(request.url), path=url.pathname;
    if(path==='/api/auth/request-code' && request.method==='POST'){
      const {email}=await request.json().catch(()=>({}));
      if(!emailOk(email)) return json({error:'email'},400);
      const code=String(randomInt(0,1000000)).padStart(6,'0');
      db.prepare('INSERT INTO login_codes(email,code_hash,expires_at,attempts) VALUES(?,?,?,0) ON CONFLICT(email) DO UPDATE SET code_hash=excluded.code_hash,expires_at=excluded.expires_at,attempts=0')
        .run(email.trim().toLowerCase(), sha(code), now()+10*60*1000);
      // produzione: invia email qui (Resend/SES), non restituire mai il codice
      return json(dev?{sent:true,devCode:code}:{sent:true});
    }
    if(path==='/api/auth/verify' && request.method==='POST'){
      const {email,code}=await request.json().catch(()=>({}));
      if(!emailOk(email)||typeof code!=='string') return json({error:'input'},400);
      const e=email.trim().toLowerCase();
      const row=db.prepare('SELECT code_hash,expires_at,attempts FROM login_codes WHERE email=?').get(e);
      if(!row||row.expires_at<now()||row.attempts>=5) return json({error:'code'},401);
      if(sha(code)!==row.code_hash){ db.prepare('UPDATE login_codes SET attempts=attempts+1 WHERE email=?').run(e); return json({error:'code'},401); }
      db.prepare('DELETE FROM login_codes WHERE email=?').run(e);
      let user=db.prepare('SELECT id FROM users WHERE email=?').get(e);
      if(!user){ const id='u_'+randomBytes(12).toString('hex');
        db.prepare('INSERT INTO users(id,email,created_at) VALUES(?,?,?)').run(id,e,new Date(now()).toISOString());
        user={id}; }
      const token=randomBytes(32).toString('base64url');
      db.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)').run(sha(token),user.id,now()+90*24*3600*1000);
      return json({userKey:user.id},200,{'Set-Cookie':`cm_session=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${90*24*3600}`});
    }
    if(path==='/api/auth/me'){
      const id=sessionUser(request);
      if(!id) return json({error:'sign-in'},401);
      const u=db.prepare('SELECT email FROM users WHERE id=?').get(id);
      return json({userKey:id,email:u?.email});
    }
    if(path==='/api/auth/logout' && request.method==='POST'){
      const m=(request.headers.get('cookie')||'').match(/cm_session=([A-Za-z0-9_-]+)/);
      if(m) db.prepare('DELETE FROM sessions WHERE token_hash=?').run(sha(m[1]));
      return json({ok:true},200,{'Set-Cookie':'cm_session=; HttpOnly; Path=/; Max-Age=0'});
    }
    // Endpoint app esistenti: inietta l'identita' come faceva ChatGPT Sites
    const id=sessionUser(request);
    const headers=new Headers(request.headers);
    if(id) headers.set('oai-authenticated-user-id',id); else headers.delete('oai-authenticated-user-id');
    return worker.fetch(new Request(request,{headers}), env);
  }
  return {fetch, db};
}
if(import.meta.url===`file://${process.argv[1]}`){
  const {createServer}=await import('node:http');
  const backend=createBackend({dbPath:process.env.DB_PATH||'backend-local.db', dev:process.env.DEV==='1'});
  createServer(async(req,res)=>{
    const chunks=[]; for await(const c of req) chunks.push(c);
    const r=await backend.fetch(new Request('http://localhost'+req.url,{method:req.method,headers:req.headers,body:['GET','HEAD'].includes(req.method)?undefined:Buffer.concat(chunks)}));
    res.writeHead(r.status,Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer()));
  }).listen(process.env.PORT||8787,()=>console.log('backend locale su http://localhost:'+(process.env.PORT||8787)));
}
