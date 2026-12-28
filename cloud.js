// Xidhiidhka Supabase
(()=>{
const C=window.BADAR||{};
const secret=k=>{if(/^sb_secret_/.test(k))return true;try{return JSON.parse(atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role==='service_role'}catch{return false}};
let sb=null,error='';
if(!C.url||C.url.includes('XXXX')||!C.key||C.key.includes('HALKAN'))error='config.js weli lama buuxin (Supabase URL iyo key).';
else if(secret(C.key))error='KHATAR: config.js waxaad gelisay secret key. Ka saar oo Supabase ka beddel, kadib geli publishable key.';
else try{sb=window.supabase.createClient(C.url,C.key)}catch{error='Supabase URL-ka waa khaldan yahay.'}
const ok=r=>{if(r.error)throw r.error;return r.data};
const changed=r=>{if(!ok(r).length)throw{message:'Ogolaansho uma lihid, ama diiwaanka waa la tirtiray.'}};
const all=async t=>{const out=[];for(let i=0;;i+=1000){const d=ok(await sb.from(t).select('*').order('id').range(i,i+999));out.push(...d);if(d.length<1000)return out}};
const info=x=>{const{id,payments,log,promise,dirty,...d}=x;return d};
const pay=(x,p)=>({id:p.id,debtor_id:x,branch:p.branch,amount:p.amount,date:p.date,method:p.method||'',collector:p.by||''});
window.cloud={
  error,
  onAuth(f){sb.auth.onAuthStateChange((_,s)=>setTimeout(()=>f(s?s.user:null)))},
  async signIn(email,password){ok(await sb.auth.signInWithPassword({email,password}))},
  signOut:()=>sb.auth.signOut({scope:'local'}),
  async role(id){const d=ok(await sb.from('profiles').select('role').eq('id',id).maybeSingle());return d?d.role:'pending'},
  watch(f){const ch=sb.channel('badar');['debtors','payments','notes','expenses','settings'].forEach(table=>ch.on('postgres_changes',{event:'*',schema:'public',table},f));ch.subscribe();return()=>sb.removeChannel(ch)},
  async load(admin){
    const[d,p,n,e,s]=await Promise.all([all('debtors'),all('payments'),all('notes'),admin?all('expenses'):[],all('settings')]);
    const by=(rows,f)=>{const m=new Map();rows.sort((a,b)=>a.created_at.localeCompare(b.created_at)).forEach(r=>{if(!m.has(r.debtor_id))m.set(r.debtor_id,[]);m.get(r.debtor_id).push(f(r))});return m};
    const P=by(p,r=>({id:r.id,branch:r.branch,amount:Number(r.amount),date:r.date,method:r.method,by:r.collector})),N=by(n,r=>({id:r.id,date:r.date,text:r.text,promise:r.promise}));
    return{
      D:d.map(r=>{const log=N.get(r.id)||[];return{debts:[],...r.data,id:r.id,payments:P.get(r.id)||[],log,promise:([...log].reverse().find(l=>l.promise)||{}).promise||''}}),
      E:e.map(r=>({...r.data,id:r.id})),S:s[0]?s[0].data:null};
  },
  async saveDebtor(x,isNew){if(isNew)ok(await sb.from('debtors').insert({id:x.id,data:info(x)}));else changed(await sb.from('debtors').update({data:info(x)}).eq('id',x.id).select('id'))},
  async delDebtor(id){changed(await sb.from('debtors').delete().eq('id',id).select('id'))},
  async addPayment(x,p){ok(await sb.from('payments').insert(pay(x,p)))},
  async delPayment(id){changed(await sb.from('payments').delete().eq('id',id).select('id'))},
  async addNote(x,n){ok(await sb.from('notes').insert({...n,debtor_id:x}))},
  async addExpense(id,data){ok(await sb.from('expenses').insert({id,data}))},
  async delExpense(id){changed(await sb.from('expenses').delete().eq('id',id).select('id'))},
  async saveSettings(data){ok(await sb.from('settings').upsert({id:1,data}))},
  async users(){return ok(await sb.rpc('list_users'))},
  async setRole(target,new_role){ok(await sb.rpc('set_role',{target,new_role}))},
  // Soo celin: waxa jira lama beddelo, waxa maqan oo keliya ayaa lagu darayaa.
  async restore(j){
    const put=async(t,rows)=>{for(let i=0;i<rows.length;i+=200)ok(await sb.from(t).upsert(rows.slice(i,i+200),{onConflict:'id',ignoreDuplicates:true}))};
    await put('debtors',j.debtors.map(x=>({id:x.id,data:info(x)})));
    for(const x of j.debtors){const have=new Set(ok(await sb.from('payments').select('id').eq('debtor_id',x.id)).map(r=>r.id));for(const p of(x.payments||[]))if(!have.has(p.id))await this.addPayment(x.id,p)}
    await put('notes',j.debtors.flatMap(x=>(x.log||[]).map((l,i)=>({id:l.id||x.id+'-'+i,debtor_id:x.id,date:l.date,text:l.text,promise:l.promise||null}))));
    await put('expenses',j.expenses.map(({id,...data})=>({id,data})));
    if(j.settings)await this.saveSettings(j.settings);
  }
};
if('serviceWorker'in navigator&&location.protocol.startsWith('http')){
  const had=!!navigator.serviceWorker.controller;let waiting=false;
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{
    const check=()=>r.update().catch(()=>{});
    addEventListener('visibilitychange',()=>{if(!document.hidden)check()});setInterval(check,600000);
  });
  // Nuqul cusub: dib u rar, laakiin ha jarin foom furan.
  const apply=()=>{if(document.getElementById('dlg').open){waiting=true;return}location.reload()};
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)apply()});
  addEventListener('DOMContentLoaded',()=>document.getElementById('dlg').addEventListener('close',()=>{if(waiting)location.reload()}));
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.installPrompt=e});
})();
