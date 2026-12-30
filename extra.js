// Luqad, xasuusin, install, users. Waxa loo adeegsadaa function-nada index.html.
let LANG='so';try{LANG=localStorage.getItem('badar-lang')||'so'}catch{}
function setLang(v){try{localStorage.setItem('badar-lang',v)}catch{}location.reload()}
const VERSION='17';
const languageBox=()=>`<p class="mut">Version ${VERSION}</p><h2>Language / Luqadda</h2><p><select id="lang" style="width:auto"><option value="so" ${LANG==='so'?'selected':''}>Soomaali</option><option value="en" ${LANG==='en'?'selected':''}>English</option></select></p>`;

// Clear: fariinta oo keliya ayaa la qariyaa (dhammaan qalabka); deynta waxba iskama beddelaan.
const CLR='Fariin la nadiifiyay: ';
async function clearMsgs(list){
  try{for(const r of list)await cloud.addNote(r.x.id,{id:uid(),date:today(),text:CLR+r.x.promise,promise:null})}catch(e){fail(e)}
  await reload();render();openInbox();
}
function clearOne(id,el){el.disabled=true;clearMsgs(reminders().filter(r=>r.x.id===id))}
function clearAll(_,el){if(!sure(el))return;el.disabled=true;clearMsgs(reminders())}
function reminders(){
  return D.map(x=>({x,...calc(x)})).filter(r=>r.left>0&&r.x.promise&&r.x.promise<=today()&&!(r.x.payments||[]).some(p=>p.date>=r.x.promise)&&!(r.x.log||[]).some(l=>l.text===CLR+r.x.promise)).sort((a,b)=>a.x.promise.localeCompare(b.x.promise));
}
const intl=p=>{let d=String(p||'').replace(/\D/g,'').replace(/^00/,'');if(d.startsWith('0'))d='252'+d.slice(1);else if(d.length&&d.length<=9&&!d.startsWith('252'))d='252'+d;return d.length>=10?d:''};
const fill=(x,k)=>String(S.msg).replace(/\{magac\}/g,x.name).replace(/\{lacag\}/g,S.currency+k.left.toLocaleString('en-US')).replace(/\{shirkad\}/g,S.company);
const links=(phone,text,id,who)=>{const n=intl(phone);return n?`<a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${n}?text=${encodeURIComponent(text)}" data-act="remind" data-id="${esc(id)}" data-how="WhatsApp ${who}">WhatsApp ${who}</a> <a class="btn" href="sms:+${n}?body=${encodeURIComponent(text)}" data-act="remind" data-id="${esc(id)}" data-how="SMS ${who}">SMS</a>`:''};
function remindButtons(x,k){
  const g=`Asc ${x.gname||''}. Waxaad damiin ka tahay ${x.name}. Deynta ka maqan ${S.company} waa ${S.currency}${k.left.toLocaleString('en-US')}. Fadlan nala soo xidhiidh.`;
  const last=(x.log||[]).filter(l=>l.text.startsWith('Xasuusin')).pop();
  return`<h2>Xasuusin</h2><div class="row">${links(x.phone,fill(x,k),x.id,'deynbixiye')||'<span class="mut">Telefoon sax ah ma leh.</span>'} <button data-act="copy" data-id="${esc(x.id)}">Copy fariinta</button></div><div class="row">${links(x.gphone,g,x.id,'damiin')}</div>${last?`<p class="mut">Markii ugu dambaysay: ${esc(last.date)}</p>`:''}`;
}
// Waxa la diiwaangeliyaa in xasuusinta la furay (qofku weli waa inuu Send riixo).
function logReminder(id,el){const how=el.dataset.how;setTimeout(async()=>{try{await cloud.addNote(id,{id:uid(),date:today(),text:'Xasuusin: '+how,promise:null});await reload()}catch(e){fail(e)}},300)}
function copyMsg(id,el){const x=D.find(d=>d.id===id);navigator.clipboard.writeText(fill(x,calc(x))).then(()=>el.textContent='Waa la copy gareeyay').catch(()=>el.textContent='Copy ma suurtoobin')}
function staffDialog(){
  const list=reminders(),text=`Xasuusin ${today()}: ${list.length} qof ballantoodii way dhacday.\n`+list.slice(0,15).map((r,i)=>`${i+1}. ${r.x.name} ${r.x.phone||''} ${S.currency}${r.left}`).join('\n');
  const staff=String(S.staff).split(',').map(s=>s.trim().match(/^(.*?)[\s:]+(\+?[\d ]{7,})$/)).filter(Boolean);
  open(`<h2 style="margin-top:0">Xasuusi shaqaalaha</h2>${staff.map(m=>`<p><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${intl(m[2])}?text=${encodeURIComponent(text)}">WhatsApp ${esc(m[1])}</a></p>`).join('')||'<p>Admin-ku Settings ha ku daro telefoonada shaqaalaha.</p>'}<button data-act="close">Xidh</button>`);
}
async function showUsers(){
  try{const u=await cloud.users(),box=document.getElementById('users');if(!box)return;
    box.innerHTML=table(['Email','Role'],u.map(p=>`<tr><td>${esc(p.email)}</td><td>${p.owner||p.id===me?`${esc(p.role)} ${p.owner?'(milkiile)':''}`:`<select data-role="${esc(p.id)}">${opts([['admin','Admin'],['user','User'],['pending','La xidhay']],p.role)}</select>`}</td></tr>`));
  }catch(e){const box=document.getElementById('users');if(box)box.textContent='Users lama soo rari karo. upgrade.sql ma ku socodsiisay?'}
}
function installApp(){
  const p=window.installPrompt;
  if(p){p.prompt();window.installPrompt=null;return}
  open(`<h2 style="margin-top:0">Install app</h2><p>Haddii app-ku hore kuugu shubnaa, ka fur desktop-ka.</p><ul><li><b>Chrome:</b> menu ⋮ → Cast, save and share → Install page as app</li><li><b>Edge:</b> menu ⋯ → Apps → Install this site as an app</li><li><b>iPhone (Safari):</b> Share → Add to Home Screen</li></ul><button data-act="close">Xidh</button>`);
}

// Fariimaha: ballamaha gaadhay
function updateBell(){
  const b=document.getElementById('bell'),c=document.getElementById('bellN'),on=role==='admin'||role==='user',n=on?reminders().length:0;
  b.hidden=!on;c.hidden=!n;c.textContent=n;
  try{if(n)navigator.setAppBadge?.(n)?.catch(()=>{});else navigator.clearAppBadge?.()?.catch(()=>{})}catch{}
  if(n)notify(n);
}
async function notify(n){
  try{
    if(!('Notification'in window)||Notification.permission!=='granted'||localStorage.getItem('badar-notified')===today())return;
    localStorage.setItem('badar-notified',today());
    const reg=await navigator.serviceWorker.ready;
    await reg.showNotification('Badar Xisaabiye',{body:n+' qof ballantoodii deynta way gaadhay.',icon:'icon-192.png',tag:'badar-ballan'});
  }catch{}
}
function openInbox(){
  const list=reminders(),can='Notification'in window;
  open(`<div class="row" style="justify-content:space-between"><h2 style="margin:0">Fariimaha</h2><button data-act="close">Xidh</button></div>
  ${list.map(r=>`<div class="mrow"><button class="msg" data-act="view" data-id="${esc(r.x.id)}"><b>${esc(r.x.name)}</b> · ${money(r.left)}<br><span class="mut">Ballantii way gaadhay: ${esc(r.x.promise)}</span></button><button data-act="clear" data-id="${esc(r.x.id)}">Clear</button></div>`).join('')||'<p>Fariin cusub ma jirto.</p>'}
  ${admin&&list.length>1?'<p><button class="d" data-act="clearAll">Clear all</button></p>':''}
  ${can&&Notification.permission==='default'?'<p><button class="p" data-act="allow">Notification-ka fur</button></p>':''}
  ${can&&Notification.permission==='denied'?'<p class="mut">Notification-ka waa la xidhay. Ka fur settings-ka browser-ka.</p>':''}`);
}
async function allowNotify(){try{await Notification.requestPermission();localStorage.removeItem('badar-notified');updateBell()}catch{}openInbox()}

// Lambarka la taabto si toos ah ayuu u wacaa (mobile)
const tel=p=>{const d=intl(p),n=d?'+'+d:String(p||'').replace(/\D/g,'');return n?`<a class="tel" href="tel:${n}">${esc(p)}</a>`:esc(p||'—')};
// @page margin:0 ayaa qariya qoraalka browser-ku ku daro (link, taariikh); margin-ka halkan ayaa laga bixiyaa
const setPaper=html=>{document.getElementById('paper').innerHTML=`<div class="pg"><div class="pgh"><div class="pgs"></div></div><div class="pgb"><div class="pgi">${html}</div></div><div class="pgf"><div class="pgs"></div></div></div>`};
// Print: waxa la daabacaa #paper oo keliya
function printPaper(title,body){
  setPaper(`<div class="phead"><img src="icon-192.png" alt=""><div><b style="font-size:18px">${esc(S.company)}</b><br>${esc(title)} · ${today()}</div></div>${body}`);
  const img=document.querySelector('#paper img'),go=()=>window.print();
  img.complete?go():img.onload=img.onerror=go;
}
function printTab(){
  const c=document.getElementById('main').cloneNode(true);
  c.querySelectorAll('button[data-act=print],form,.row,.badge').forEach(e=>e.remove());
  c.querySelectorAll('button.card').forEach(b=>{const d=document.createElement('div');d.className='card';d.innerHTML=b.innerHTML;b.replaceWith(d)});
  printPaper(TABS[tab]+(tab==='report'?' '+F.year:''),c.innerHTML);
}
// Warqadda deynbixiyaha: qoraallada gudaha ah (La socodka) kuma jiraan.
function printDebtor(id){
  const x=D.find(d=>d.id===id),k=calc(x),where=[...new Set((x.debts||[]).map(d=>d.branch))];
  printPaper('Warqadda deynta',`<p><b>${esc(x.name)}</b><br>Tel: ${esc(x.phone||'—')}<br>Damiin: ${esc(x.gname||'—')} ${esc(x.gphone)}</p>
  ${table(['Laanta','#Deynta','#La bixiyay','#Discount (DIS)','#Hadhaaga'],where.map(b=>{const r=inBr(x,b);return`<tr><td>${esc(bname(b))}</td><td class="n">${money(r.t)}</td><td class="n">${money(r.p)}</td><td class="n">${money(r.d)}</td><td class="n">${money(r.l)}</td></tr>`}))}
  <p style="font-size:16px"><b>Hadhaaga guud: ${money(k.left)}</b></p>
  <h2>Taariikhda bixinta</h2>${table(['Taariikh','Laanta','#Lacag','Habka'],(x.payments||[]).map(p=>`<tr><td>${esc(p.date)}</td><td>${esc(bname(p.branch))}</td><td class="n">${money(p.amount)}</td><td>${esc(p.method)}</td></tr>`))}
  <div class="sign"><div>Saxeexa deynbixiyaha</div><div>Saxeexa damiinka</div><div>Saxeexa ${esc(S.company)}</div></div>`);
}

// Taariikhaha Excel: 2026-03-25, 25/03/2026, 3/2026, Maarso 2026, Mar-26
const MON=[['jan'],['feb','fba','fbr'],['mar','maa'],['apr','abr','abi'],['may'],['jun','juu'],['jul','luu'],['aug','ago','ogo','ogs'],['sep','seb'],['oct','okt'],['nov','nof'],['dec','des']];
function dateOrder(list){ // 'dm', 'md', 'mix' ama '' (la garan waayay)
  let dm=false,md=false;
  list.forEach(s=>{const m=String(s).trim().match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-]\d{2,4}$/);if(m){if(+m[1]>12)dm=true;if(+m[2]>12)md=true}});
  return dm&&md?'mix':dm?'dm':md?'md':'';
}
function toISO(v,order){ // '' = madhan, null = lama fahmin
  const s=String(v||'').trim().toLowerCase();if(!s)return'';
  const year=y=>+y<100?2000+ +y:+y,month=w=>MON.findIndex(a=>a.some(p=>w.startsWith(p)))+1;
  let y,m,d=1,x;
  if(x=s.match(/^(\d{4})[\/.-](\d{1,2})(?:[\/.-](\d{1,2}))?$/)){y=+x[1];m=+x[2];d=+(x[3]||1)}
  else if(x=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2}|\d{4})$/)){const a=+x[1],b=+x[2];y=year(x[3]);
    if(a>12){d=a;m=b}else if(b>12){m=a;d=b}else if(order==='mix')return null;else if(order==='md'){m=a;d=b}else{d=a;m=b}}
  else if(x=s.match(/^(\d{1,2})[\/.-](\d{4})$/)){m=+x[1];y=+x[2]}
  else if(x=s.match(/^(?:(\d{1,2})[\s\/.-]+)?([a-z]+)[\s\/.,-]+(\d{2}|\d{4})$/)){d=+(x[1]||1);m=month(x[2]);y=year(x[3])}
  else return null;
  const t=new Date(Date.UTC(y,m-1,d));
  if(y<1990||y>2100||t.getUTCMonth()!==m-1||t.getUTCDate()!==d)return null;
  return t.toISOString().slice(0,10);
}

// Rasiidka lacag qabashada: laba nuqul (macmiilka iyo shirkadda)
function printReceipt(pid){
  const x=D.find(d=>(d.payments||[]).some(p=>p.id===pid));if(!x)return;
  const p=x.payments.find(q=>q.id===pid),k=calc(x),r=inBr(x,p.branch);
  const row=(a,b)=>`<tr><td>${a}</td><td>${b}</td></tr>`;
  const copy=who=>`<div class="rc"><div class="phead"><img src="icon-192.png" alt=""><div style="flex:1"><b style="font-size:18px">${esc(S.company)}</b><br>${esc(bname(p.branch))}</div><div>No: ${esc(pid.slice(-8).toUpperCase())}<br>${who}</div></div>
  <h2>RASIIDKA LACAG QABASHADA</h2><table>
  ${row('Taariikhda',esc(p.date))}${row('Laga qabtay',`<b>${esc(x.name)}</b> ${esc(x.phone)}`)}
  ${row('Lacagta la qabtay',`<span class="big">${money(p.amount)}</span> (${esc(amountWords(p.amount))})`)}
  ${row('Habka',esc(p.method))}
  ${row('Hadhaaga '+esc(bname(p.branch)),money(r.l))}
  ${row('<b>Baaqiga guud ee ku taagan</b>',`<span class="big">${money(k.left)}</span> (${today()})`)}
  </table><div class="sign"><div>Lacag qabtay: ${esc(p.by)}</div><div>Bixiyay (saxeex)</div></div></div>`;
  setPaper(copy('Nuqulka macmiilka')+'<div class="cutline"></div>'+copy('Nuqulka shirkadda'));
  Promise.all([...document.querySelectorAll('#paper img')].map(i=>i.decode().catch(()=>{}))).then(()=>window.print());
}

// English: Soomaali -> English marka la doorto. Magacyada dadka iyo Branches lama beddelo.
const EN={'Deynbixiyeyaal':'Debtors','Branches':'Branches','Kharashaad':'Expenses','Warbixin sannadle':'Annual report','Hadhaaga maqan':'Outstanding','Deynta guud':'Total debt','La soo xereeyay':'Collected','Bishan la xereeyay':'Collected this month','Dib u dhac':'Overdue','lacag la cafiyay ama luntay':'forgiven or lost','Xisaabin':'Accounts','Ballan la’aan':'No plan','aan lahayn muddo bixin':'no payment period','Fariimaha':'Messages','Bixinta bishan':'Payments this month','Bishan':'This month','Bishan: dhammaan':'This month: all','Ma bixin':'Not paid','Qayb':'Partial','Wuu bixiyay':'Paid','Aan la gaadhin':'Not due yet','Warqadda deynta':'Debt statement','Saxeexa deynbixiyaha':'Debtor signature','Saxeexa damiinka':'Guarantor signature','Fariin cusub ma jirto.':'No new messages.','Notification-ka fur':'Turn on notifications','Notification-ka waa la xidhay. Ka fur settings-ka browser-ka.':'Notifications are blocked. Allow them in browser settings.','Xasuusin maanta':'Reminders today','Xasuusin':'Reminder','Maanta ballan dhacday ma jirto.':'No promises due today.','Xasuusi →':'Remind →','Xasuusi shaqaalaha':'Remind staff','Muddada deynta':'Debt duration','Muddada':'Duration','Saamiga':'Share','Lacagta':'Amount','Kuwa ugu dib u dhaca badan':'Most overdue','Cidina dib uma dhicin.':'Nobody is overdue.','Magaca':'Name','Telefoon':'Phone','Ballanta':'Promise date','Hadhaaga':'Balance','Deynta':'Debt','La bixiyay':'Paid','Horumar':'Progress','Laanta':'Branch','Wax ka yar 1 sano':'Under 1 year','1–3 sano':'1–3 years','3–5 sano':'3–5 years','5 sano iyo ka badan':'5+ years','Taariikh ma leh':'No date','Weli xog ma jirto.':'No data yet.','+ Diiwaangeli deynbixiye':'+ New debtor','Ka soo geli CSV':'Import CSV','Dhammaan Branches':'All branches','Dhammaan xaaladaha':'All statuses','Xaalad':'Status','Dhammaystiran':'Completed','Socda':'On track','← Dhammaan Branches':'← All branches','Soo deji CSV':'Download CSV','Deynta laantan':'Branch debt','Meelaha kale ee lagu leeyahay':'Owes at other branches','Meelaha lagu leeyahay':'Branches owed','Lacag bixin cusub':'New payment','Taariikhda':'Date','Habka':'Method','Qofka ururiyay':'Collected by','Save bixinta':'Save payment','Taariikhda bixinta':'Payment history','Ururiye':'Collector','La socodka':'Follow-up','Maxaa la isla gartay?':'What was agreed?','Taariikhda ballanta':'Promise date','Save':'Save','Xidh':'Close','Back':'Cancel','Tirtir':'Delete','Wax ka beddel':'Edit','Tirtir deynbixiyaha':'Delete debtor','Deynbixiye cusub':'New debtor','Telefoonka':'Phone','Magaca damiinka':'Guarantor name','Telefoonka damiinka':'Guarantor phone','Taariikhda uu bixinta bilaabayo':'Payment start date','Muddada (bilood)':'Period (months)','Deymaha (laan kasta saf gaar ah)':'Debts (one row per branch)','Laanta · Lacagta · Taariikhda deynta la qaatay':'Branch · Amount · Date taken','+ Laan kale':'+ Another branch','Faahfaahin (memo)':'Memo','Faahfaahin':'Details','Magaca shirkadda':'Company name','Calaamadda lacagta':'Currency symbol','Hadafka sannadka':'Annual target','Shaqaalaha ururiya (hakad u dhexeysii)':'Collectors (comma separated)','Telefoonada shaqaalaha (Magac 063..., Magac 063...)':'Staff phones (Name 063..., Name 063...)','Fariinta xasuusinta ({magac} {lacag} {shirkad})':'Reminder message ({magac} {lacag} {shirkad})','Users iyo admin':'Users and admins','Furan':'Open','Xidhan':'Closed','Fur':'Open','Save magaca':'Save name','+ Ku dar laan':'+ Add branch','Nuqul kayd ah (backup)':'Backup','Toddobaad kasta hal mar soo deji, meel ammaan ah dhig.':'Download weekly and keep it somewhere safe.','Soo deji backup':'Download backup','Ka soo celi backup':'Restore backup','Diiwaangeli lacag baxday':'Record money out','Nooca':'Type','Lacag':'Amount','Taariikh':'Date','Diiwaanka':'Records','Laan kasta':'By branch','Branches loo dhiibay':'Handed to branches','Loo dhiibay':'Handed over','Mushahar iyo kharash':'Salaries and costs','Mushahar/kharash':'Salaries/costs','Gacanta ku hadhay':'Cash on hand','La xereeyay':'Collected','Weli lama dhiibin':'Not handed over','Lacag laanta loo dhiibay':'Handover to branch','Mushahar ururin':'Collection salary','Kharash ururin':'Collection cost','Guud':'General','Guud (laan gaar ah maaha)':'General (no branch)','Bil kasta':'By month','Bisha':'Month','Jaantus':'Chart','Kharashka ururinta':'Collection costs','Faa’iidada saafiga ah':'Net amount','Copy fariinta':'Copy message','Janaayo':'January','Febraayo':'February','Maarso':'March','Abriil':'April','May':'May','Juun':'June','Luuliyo':'July','Ogosto':'August','Sebtembar':'September','Oktoobar':'October','Nofembar':'November','Desembar':'December','Raadi magac ama telefoon':'Search name or phone'};
const RX=[[/^Ballantii way gaadhay: /,'Promise date reached: '],[/^(\d+) deynbixiye$/,'$1 debtors'],[/^(\d+) qof$/,'$1 people'],[/^(\d+)% deynta guud$/,'$1% of total'],[/^Hadafka bishii /,'Monthly target '],[/^Hadafka sannadkan: /,'This year: '],[/^Damiin: /,'Guarantor: '],[/^Bilow: (.*) bilood · qiyaastii (.*) bishii$/,'Start: $1 months · about $2 per month'],[/^Markii ugu dambaysay: /,'Last reminder: '],[/ ayaa maqan$/,' outstanding'],[/^La xereeyay (\d+)$/,'Collected $1'],[/^Discount: Habka.*$/,'Discount: choose DIS as the method. No cash is collected; the balance goes down.']];
const tr=s=>{const k=s.trim();if(!k)return s;let v=EN[k];if(v===undefined){v=k;for(const[a,b]of RX)v=v.replace(a,b)}return v===k?s:s.replace(k,()=>v)};
if(LANG==='en')addEventListener('DOMContentLoaded',()=>{
  const walk=n=>{if(n.nodeType===3){if(n.parentElement&&n.parentElement.closest('textarea,script'))return;const v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v}else if(n.nodeType===1){if(n.placeholder)n.placeholder=tr(n.placeholder);n.childNodes.forEach(walk)}};
  document.documentElement.lang='en';walk(document.body);
  new MutationObserver(m=>m.forEach(r=>r.type==='characterData'?walk(r.target):r.addedNodes.forEach(walk))).observe(document.body,{childList:true,subtree:true,characterData:true});
});
