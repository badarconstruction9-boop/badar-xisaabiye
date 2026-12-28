// Heshiiska deynta: foom, hordhac, iyo daabacaad.
const U=['','hal','laba','saddex','afar','shan','lix','toddoba','siddeed','sagaal'],T=['','toban','labaatan','soddon','afartan','konton','lixdan','toddobaatan','siddeetan','sagaashan'];
function words(n){
  n=Math.floor(n);if(!(n>0))return'';
  if(n>=1e6)return words(n/1e6)+' milyan'+(n%1e6?' iyo '+words(n%1e6):'');
  if(n>=1000){const k=Math.floor(n/1000);return(k>1?words(k)+' ':'')+'kun'+(n%1000?' iyo '+words(n%1000):'')}
  if(n>=100){const h=Math.floor(n/100);return(h>1?U[h]+' ':'')+'boqol'+(n%100?' '+words(n%100):'')}
  if(n<10)return U[n];
  const u=n%10,t=T[Math.floor(n/10)];return u?(u===1?'kow':U[u])+' iyo '+t:t;
}
const amountWords=a=>{const w=Math.floor(a),c=Math.round((a-w)*100);return words(w)+' dollar'+(c?' iyo '+words(c)+' senti':'')};
const usd=a=>'$'+a.toLocaleString('en-US',{maximumFractionDigits:2});
const soDate=d=>{const n=d.getUTCDate(),last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();
  return`${n===1?'kowda':n===last?'dhamaadka':n} bisha ${d.getUTCMonth()+1}aad ee ${d.getUTCFullYear()}`};
function plan(total,months){
  const c=Math.round(total*100),b=total%1?Math.floor(c/months):Math.floor(total/months)*100;
  return{base:b/100,last:(c-b*(months-1))/100};
}
function endDate(start,months){
  const s=new Date(start),d=s.getUTCDate(),e=new Date(Date.UTC(s.getUTCFullYear(),s.getUTCMonth()+months,1));
  const max=new Date(Date.UTC(e.getUTCFullYear(),e.getUTCMonth()+1,0)).getUTCDate();
  e.setUTCDate(Math.min(d,max));e.setUTCDate(e.getUTCDate()-(d>max?0:1));return e;
}
const nextFirst=()=>{const d=new Date(today());return new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)).toISOString().slice(0,10)};

function contractForm(id){
  const x=D.find(d=>d.id===id);
  let branch='',amount='';
  if(x){const l=S.branches.map(b=>({n:b.name,v:inBr(x,b.id).l})).filter(b=>b.v>0);
    amount=Math.round(l.reduce((t,b)=>t+b.v,0)*100)/100||'';
    branch=l.length>1?l.map(b=>b.n+' ('+usd(b.v)+')').join(', '):(l[0]||{}).n||'';}
  const f=(n,t,v,a='')=>`<label>${t}<input name="${n}" value="${esc(v)}" ${a}></label>`;
  open(`<div class="row" style="justify-content:space-between"><h2 style="margin:0">Heshiis deyn</h2><button data-act="close">Xir</button></div>
  <form id="hf" data-id="${esc(x?x.id:'')}" class="grid">
  ${f('date','Taariikhda warqadda',today(),'type="date" required')}
  ${f('name','Magaca deynsanaha',x?x.name:'','required')}
  ${f('phone','Telefoonka',x?x.phone:'')}
  ${x?'':`<label>Laanta diiwaanka<select name="bid">${brOpts((S.branches.find(b=>b.on)||{}).id)}</select></label>`}
  ${f('branch','Laanta lagu leeyahay',x?branch:(S.branches.find(b=>b.on)||{}).name,'required')}
  ${f('amount','Lacagta ($)',amount,'type="number" min="1" step="0.01" required')}
  ${f('months','Muddada (bilood)',x&&x.months?x.months:12,'type="number" min="1" max="120" required')}
  ${f('start','Bixintu waxay bilaabmaysaa',x&&x.start>=today()?x.start:nextFirst(),'type="date" required')}
  ${f('rep','Masuulka shirkadda',S.rep)}
  ${f('repTel','Telefoonka masuulka',S.repTel)}
  ${f('zaad','Zaad',S.zaad)}
  ${f('edahab','e-Dahab',S.edahab)}
  <label style="grid-column:1/-1">Lacagta qoraal ahaan (iskeed ayaa loo buuxiyaa)<input name="words"></label>
  </form>
  ${x&&admin?'<p><label style="color:var(--ink)"><input type="checkbox" id="hupd" checked style="width:auto"> Diiwaanka deynbixiyaha ku cusboonaysii muddada iyo taariikhda bilowga</label></p>':''}
  ${x?'':'<p><label style="color:var(--ink)"><input type="checkbox" id="hadd" checked style="width:auto"> Ku dar deynbixiyeyaasha (ka saar haddii ay tijaabo tahay)</label></p>'}
  <p id="herr" class="bad"></p>
  <p class="row"><button class="p" data-act="hprint">🖨 Daabac heshiiska</button></p><div class="prev" id="hprev"></div>`);
  drawContract();
}
const vals=()=>Object.fromEntries(new FormData(document.getElementById('hf')));
function contractHtml(v){
  const a=num(v.amount),m=Math.floor(num(v.months)),ok=a>0&&m>0&&v.start,p=ok?plan(a,m):null,dot='........................';
  const bilo=ok?words(m):'';
  return`<div class="contract"><img class="wm w1" src="heshiis-midig.png" alt=""><img class="wm w2" src="heshiis-bidix.png" alt="">
  <div class="chead"><img src="heshiis-bidix.png" alt=""><div><h1>${esc(S.company.toUpperCase()).replace(' ',' <span>')}</span></h1><h3>${esc(S.sub)}</h3></div><img src="heshiis-midig.png" alt=""></div>
  <p class="cdate">Date/ ${v.date?v.date.split('-').reverse().join('/'):''}</p>
  <p class="ind">&#9758; KU:- Cidda ay Khusayso</p><p class="ind">Uj:- Cadayn Lacag Deyn Ah Iyo Ballanqaad</p>
  <p>Aniga oo ah <b>${esc(v.name||dot)}</b>, waxaan halkan ku cadaynayaa in ${esc(v.branch||dot)} igu leeyahay lacag dhan: <u>${ok?usd(a)+' ('+esc(v.words)+')':dot}</u>.</p>
  <p class="navy">Waxaan ku bixinayaa muddo dhan ${ok?`(${m}) ${bilo}`:dot} bilood gudahood ah.</p>
  <p class="navy">Bil kasta waxaan bixinayaa ${!ok?dot:m===1?usd(a):usd(p.base)+' ('+amountWords(p.base)+')'+(p.last!==p.base?`, bisha ugu dambaysana ${usd(p.last)} (${amountWords(p.last)})`:'')}.</p>
  <p class="navy">Mudada bixintu waxay bilaabamaysaa ${ok?soDate(new Date(v.start)):dot}.</p>
  <p class="navy">Waxayna ku dhamaanaysaa ${ok?soDate(endDate(v.start,m)):dot}.</p>
  <p style="margin-top:22px">Sidaasna aan ku daynbaxo :</p>
  <div class="sigs"><div><b>Daynsade</b><br>${esc(v.name)}<br>Tell: ${esc(v.phone)}<div class="line">Saxeex</div></div>
  <div><b><u>Masuulka shirkada:</u></b><br>${esc(v.rep)}<br>Tell: ${esc(v.repTel)}<div class="line">Saxeex iyo shaambad</div></div></div>
  ${v.zaad||v.edahab?`<div class="pay"><u>Ku Bixi lacagta</u><br>${v.zaad?'Zaad: '+esc(v.zaad):''} &nbsp; ${v.edahab?'e-Dahab: '+esc(v.edahab):''}</div>`:''}</div>`;
}
let typedWords=false;
function drawContract(target){
  const f=document.getElementById('hf');if(!f)return;
  if(target&&target.name==='words')typedWords=!!target.value;
  if(target&&target.name==='amount')typedWords=false;
  if(!typedWords)f.words.value=num(f.amount.value)>0?amountWords(num(f.amount.value)):'';
  document.getElementById('hprev').innerHTML=contractHtml(vals());
}
document.addEventListener('change',e=>{if(e.target.name==='bid'&&e.target.closest('#hf')){document.getElementById('hf').branch.value=bname(e.target.value);drawContract(e.target)}});
document.addEventListener('input',e=>{if(e.target.closest&&e.target.closest('#hf'))drawContract(e.target)});
document.addEventListener('submit',e=>{if(e.target.id==='hf')e.stopImmediatePropagation(),e.preventDefault()},true);
async function printContract(){
  const f=document.getElementById('hf');if(!f.reportValidity())return;
  const v=vals(),upd=document.getElementById('hupd'),add=document.getElementById('hadd'),err=document.getElementById('herr');
  let x=D.find(d=>d.id===f.dataset.id);err.textContent='';
  if(!x&&add&&add.checked){
    // Qof hore u jiray (telefoon ama magac) laba jeer lama diiwaangeliyo.
    const nm=s=>String(s).trim().toLowerCase().replace(/\s+/g,' ');
    const old=D.find(d=>(phoneKey(v.phone)&&phoneKey(d.phone)===phoneKey(v.phone))||nm(d.name)===nm(v.name));
    if(old){err.textContent=old.name+' hore ayuu diiwaanka ugu jiray. Ka fur Deynbixiyeyaal oo halkaas ka daabac. Haddii ay deyn cusub tahay, marka hore ku dar "Wax ka beddel".';return}
    x={id:uid(),name:v.name.trim(),phone:v.phone.trim(),gname:'',gphone:'',note:'',start:v.start,months:num(v.months),planBase:num(v.amount),planDate:v.date,debts:[{id:uid(),branch:v.bid,amount:num(v.amount),date:v.date}],payments:[],log:[]};
    if(!await save(()=>cloud.saveDebtor(x,true))){err.textContent='Lama diiwaangelin, heshiiskana lama daabicin.';return}
    f.dataset.id=x.id;add.closest('p').remove();note('');
  }
  const paper=document.getElementById('paper');paper.innerHTML=contractHtml(v);
  await Promise.all([...paper.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})));
  window.print();typedWords=false;
  if(!x)return;
  // Diiwaanka: xusuus, iyo (admin) muddada iyo bilowga si "Dib u dhac" u saxnaado.
  try{
    if(upd&&upd.checked){await cloud.saveDebtor({...x,start:v.start,months:num(v.months),planBase:num(v.amount),planDate:v.date},false)}
    await cloud.addNote(x.id,{id:uid(),date:today(),text:'Heshiis la daabacay: '+usd(num(v.amount))+', '+v.months+' bilood, bilow '+v.start,promise:null});
    await reload();
  }catch(e){fail(e)}
}
