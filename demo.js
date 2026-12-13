/* Try it: a scripted, client-side run of the chief of staff window. No network, no storage. */
(function(){
'use strict';
var CHIEF_NAME='Chief of staff',ORG='ACME';
var sec=document.getElementById('try'),win=document.getElementById('d-win');
if(!sec||!win)return;
var $=function(s){return sec.querySelector(s)};
var DEPT={eng:'Engineering',des:'Design',leg:'Legal'};
var IDEAS=['Add a dark mode to the app','A new icon for the beta','Terms of use for the beta'];
var ROUTES=['eng','des','leg'];
var tb=$('#d-tb'),tc=$('#d-tc'),ta=$('#d-ta'),send=$('#d-send'),panel=$('#d-panel'),pt=$('#d-pt'),cardsEl=$('#d-cards');
var S={n:0,rr:0,state:'idle',card:null,first:true};
var CHEV='<svg class="d-ic" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>';
var CHECK='<svg class="d-ic" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>';
var live=null;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function pad(n){return('0'+n).slice(-2)}
function hhmm(){var d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())}
function setState(s){S.state=s;sec.dataset.demoState=s;refreshSend()}
function scrollEnd(){tb.scrollTop=tb.scrollHeight}
function reduced(){return window.matchMedia('(prefers-reduced-motion:reduce)').matches}
/* polite live region, created on first use: emptied, then filled so the same text is read again */
function announce(t){
 if(!live){live=el('div','d-sr');live.setAttribute('aria-live','polite');live.setAttribute('role','status');sec.appendChild(live)}
 live.textContent='';setTimeout(function(){live.textContent=t},30)}
function lc(s){return s.replace(/[.!?\s]+$/,'').toLowerCase()}
/* ---------- script copy ---------- */
/* mode 'preset' (a suggestion button) uses the route's fixed wording; typed text ('matched' or 'generic')
   uses the generic wording: the keyword only picks the department and nothing typed is repeated */
function route(i,mode){
 var base=IDEAS[i],l=lc(base),dn=DEPT[ROUTES[i]];
 if(mode!=='preset')return{task:'Draft the next step',first:dn+' has it. Nothing like it is open. Drafting needs no OK, so it starts now.',
  ready:dn+' prepared the next step. It needs your OK, so it is in Waiting on you.',title:'Approve the next step',
  phases:['Sending to GitHub','Recording the decision'],ok:'Done, as approved.',no:'Declined. Nothing was done.'};
 return{
 eng:{task:base,first:'Engineering has it: '+l+'. Nothing like it is open. Drafting needs no OK, so it starts now.',
  ready:'Engineering opened a pull request for the dark mode. Merging needs your OK, so it is in Waiting on you.',
  title:'Merge the dark mode pull request',phases:['Sending to GitHub','Recording the decision'],
  ok:'Merged the dark mode pull request, as approved.',no:'Declined. Nothing was merged.'},
 des:{task:base,first:'Design has it: '+l+'. Nothing like it is open. Drafting needs no OK, so it starts now.',
  ready:'Design opened a pull request for the new icon. Publishing needs your OK, so it is in Waiting on you.',
  title:'Publish the new icon on the site',phases:['Sending to GitHub','Recording the decision'],
  ok:'Published the new icon on the site, as approved.',no:'Declined. Nothing was published.'},
 leg:{task:base,first:'Legal has it: '+l+'. Nothing like it is open. Drafting needs no OK, so it starts now.',
  ready:'Legal drafted the terms and listed what to ask a lawyer. Legal flags. You decide. Publishing needs your OK, so it is in Waiting on you.',
  title:'Publish the terms page',phases:['Briefing Engineering','Sending to GitHub','Recording the decision'],
  ok:'Engineering published the terms page, as approved.',no:'Declined. Nothing was published.'}}[ROUTES[i]];
}
function pick(text){var t=text.toLowerCase();
 if(/dark|theme|app/.test(t))return[0,'matched'];if(/icon|logo|design/.test(t))return[1,'matched'];if(/terms|privacy|legal/.test(t))return[2,'matched'];return[S.rr++%3,'generic']}
/* ---------- thread pieces ---------- */
function dayEnsure(){if(!S.first)return;S.first=false;
 var d=el('div','d-day-sep d-enter');d.appendChild(el('span','',new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})));tc.appendChild(d)}
function addYou(text){dayEnsure();var last=tc.lastElementChild;
 var w=el('div','d-row-wrap d-user d-enter'+(last&&last.classList.contains('d-cos')?' d-after-cos':'')),m=el('div','d-msg d-user'),nl=el('div','d-name-line');
 nl.appendChild(el('span','d-name d-you','You'));nl.appendChild(el('span','d-when',hhmm()));
 m.appendChild(nl);m.appendChild(el('div','d-plate-user',text));w.appendChild(m);tc.appendChild(w);scrollEnd()}
function newTurn(){dayEnsure();
 var w=el('div','d-row-wrap d-cos d-enter d-after-cos'),m=el('div','d-msg'),nl=el('div','d-name-line'),slot=el('div','d-turn-slot'),text=el('div','d-text');
 nl.appendChild(el('span','d-name d-sys',CHIEF_NAME));nl.appendChild(el('span','d-when',hhmm()));
 m.appendChild(nl);m.appendChild(slot);m.appendChild(text);w.appendChild(m);tc.appendChild(w);scrollEnd();
 $('#d-tabDot').hidden=false;
 return{w:w,slot:slot,text:text,steps:[],pill:null}}
function setPill(t,label){
 if(!t.pill){var p=el('div','d-turn-activity d-live');p.appendChild(el('span','d-spinner'));p.appendChild(el('span','d-live-text'));t.slot.appendChild(p);t.pill=p}
 var old=t.pill.querySelector('.d-live-text');t.pill.replaceChild(el('span','d-live-text',label),old)}
async function phase(t,label,ms,count){setPill(t,label);await sleep(ms);if(count!==false)t.steps.push(label)}
function endTurn(t){t.slot.textContent='';
 if(!t.steps.length)return;var n=t.steps.length,d=el('div','d-turn-activity d-done');
 var b=el('button','d-step-summary');b.type='button';b.setAttribute('aria-expanded','false');b.innerHTML=CHEV;
 b.appendChild(el('span','',n===1?'1 step':n+' steps'));
 var ul=el('ul','d-step-list');ul.hidden=true;t.steps.forEach(function(s){var li=el('li');li.appendChild(el('span','',s));ul.appendChild(li)});
 b.addEventListener('click',function(){var o=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',String(!o));ul.hidden=o});
 d.appendChild(b);d.appendChild(ul);t.slot.appendChild(d)}
function reply(t,parts){endTurn(t);
 parts.forEach(function(p){
  if(typeof p==='string'){t.text.appendChild(document.createTextNode(p));return}
  var a=el('button','d-link',p.link);a.type='button';a.setAttribute('data-demo','decision');
  a.addEventListener('click',function(){openModal(p.rec,a)});t.text.appendChild(a)});
 scrollEnd();$('#d-tabDot').hidden=true}
async function chiefTurn(phases,parts){var t=newTurn();
 for(var i=0;i<phases.length;i++)await phase(t,phases[i][0],phases[i][1]);
 await phase(t,'Writing',500,false);reply(t,parts);return t}
/* ---------- departments ---------- */
function deptEl(k){return sec.querySelector('.d-dept[data-d='+k+']')}
function clearDepts(){sec.querySelectorAll('.d-dept').forEach(function(d){d.querySelector('.d-wdot').hidden=true;d.querySelector('.d-dp-list').textContent=''})}
async function deptWork(key,task,ms){
 var d=deptEl(key);d.querySelector('.d-wdot').hidden=false;
 var li=el('li','d-dp-row'),mk=el('span','d-dp-mark'),tx=el('span','d-dp-text','Working: '+task);
 mk.setAttribute('aria-hidden','true');mk.appendChild(el('span','d-dp-pulse'));
 li.appendChild(mk);li.appendChild(tx);d.querySelector('.d-dp-list').appendChild(li);
 await sleep(ms);
 d.querySelector('.d-wdot').hidden=true;mk.className='d-dp-mark d-done';mk.innerHTML=CHECK;tx.textContent='Done: '+task}
/* ---------- counts, panel ---------- */
function isHidden(){return panel.getAttribute('data-hidden')==='true'}
function setHidden(h){panel.setAttribute('data-hidden',String(h));pt.setAttribute('aria-expanded',String(!h));pt.setAttribute('aria-label',h?'Show side panel':'Hide side panel');counts()}
function counts(){var n=S.card&&!S.card.gone?1:0,rb=$('#d-railBadge'),pb=$('#d-ptBadge');
 rb.textContent=n;rb.hidden=!n;pb.textContent=n;pb.hidden=!(n&&isHidden());
 $('#d-orgTile').setAttribute('aria-label',ORG+(n?', '+n+' waiting on you':''));
 var ws=$('#d-waitSec'),old=ws.querySelector('h4,.d-panel-empty'),key=n?'1':'0';
 if(ws.dataset.k===key)return;
 ws.dataset.k=key;var nh;
 if(n){var b=el('button','d-section-head d-you');b.type='button';b.setAttribute('aria-expanded','true');b.innerHTML=CHEV;
  b.appendChild(el('span','d-section-name','Waiting on you'));b.appendChild(el('span','d-count-badge',String(n)));
  nh=el('h4');nh.appendChild(b);bindFold(b,cardsEl)}
 else nh=el('p','d-panel-empty','Nothing waiting on you');
 ws.replaceChild(nh,old)}
function bindFold(b,target){b.addEventListener('click',function(){var o=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',String(!o));target.hidden=o})}
pt.addEventListener('click',function(){setHidden(!isHidden())});
sec.querySelectorAll('.d-section-head').forEach(function(b){if(!b.classList.contains('d-you'))bindFold(b,$('#d-depts'))});
/* ---------- waiting card ---------- */
function mkCard(code,title){
 var slot=el('div','d-card-slot d-enter'),inner=el('div','d-card-slot-inner'),it=el('div','d-item'),h=el('div','d-w-head'),body=el('div','d-w-body');
 h.appendChild(el('span','d-chip d-kind','Approve'));h.appendChild(el('code','d-code',code));h.appendChild(el('span','d-age','today'));
 it.appendChild(h);it.appendChild(el('h5','d-w-title',title));it.appendChild(body);inner.appendChild(it);slot.appendChild(inner);
 return{slot:slot,item:it,body:body,code:code,title:title,gone:false}}
function showActions(c,focus){c.body.textContent='';
 var a=el('div','d-w-actions'),ap=el('button','d-btn d-you','Approve'),de=el('button','d-btn','Decline'),re=el('button','d-btn d-quiet','Reply');
 [ap,de,re].forEach(function(b){b.type='button'});
 ap.setAttribute('data-demo','approve');de.setAttribute('data-demo','decline');
 ap.addEventListener('click',function(){startPending(c,'approve')});de.addEventListener('click',function(){startPending(c,'decline')});
 re.addEventListener('click',function(){ta.focus({preventScroll:true})});
 a.appendChild(ap);a.appendChild(de);a.appendChild(re);c.body.appendChild(a);c.ap=ap;
 if(focus)ap.focus({preventScroll:true})}
function startPending(c,kind){
 if(S.state!=='waiting')return;setState('approving');c.kind=kind;c.body.textContent='';
 var p=el('div','d-w-pending'),u=el('button','d-btn d-quiet','Undo'),bar=el('i','d-undo-bar');
 p.setAttribute('role','status');p.appendChild(el('span','d-muted',kind==='approve'?'Approving…':'Declining…'));
 u.type='button';u.setAttribute('data-demo','undo');p.appendChild(u);c.body.appendChild(p);c.item.appendChild(bar);
 u.focus({preventScroll:true});
 c.timer=setTimeout(function(){commit(c)},4000);
 u.addEventListener('click',function(){clearTimeout(c.timer);bar.remove();setState('waiting');showActions(c,true)})}
async function commit(c){
 var bar=c.item.querySelector('.d-undo-bar');if(bar)bar.remove();c.body.textContent='';
 var p=el('div','d-w-pending');p.setAttribute('role','status');p.appendChild(el('span','d-spinner'));p.appendChild(el('span','d-muted','Sent to '+CHIEF_NAME));c.body.appendChild(p);
 var r=S.run,ok=c.kind==='approve',line=ok?r.ok:r.no;
 addYou((ok?'approve ':'decline ')+c.code);
 await chiefTurn((ok?r.phases:['Recording the decision']).map(function(x){return[x,1200]}),[line+' I recorded ',{link:'the decision',rec:{title:c.title,ok:ok}},' in the hq.']);
 announce(line+' I recorded the decision in the hq.');
 await sleep(300);
 await leave(c)}
function leave(c){return new Promise(function(res){
 c.gone=true;c.slot.setAttribute('data-leaving','true');counts();
 setTimeout(function(){c.slot.remove();S.card=null;tryAgain();res()},(reduced()?120:360)+40)})}
/* ---------- empty state, suggestions ---------- */
function sugg(){var s=el('div','d-suggestions');
 IDEAS.forEach(function(t,i){var b=el('button','d-idea',t);b.type='button';b.setAttribute('data-demo','idea-'+i);b.addEventListener('click',function(){start(t,i,'preset')});s.appendChild(b)});return s}
function emptyState(){var e=el('div','d-thread-empty');e.id='d-empty';e.appendChild(el('h3','','Start with a question for '+CHIEF_NAME));e.appendChild(sugg());tc.appendChild(e)}
function removeSugg(){var e=$('#d-empty');if(e)e.remove();var t=$('#d-again');if(t)t.remove()}
function tryAgain(){var t=el('div','d-again');t.id='d-again';t.appendChild(el('p','d-try-line','Try another idea'));t.appendChild(sugg());tc.appendChild(t);scrollEnd();setState('done')}
/* ---------- run ---------- */
async function start(idea,ri,mode){
 if(S.state==='working'||S.state==='approving')return;
 idea=idea.trim();if(!idea)return;
 removeSugg();clearDepts();setState('working');S.n++;
 var r=route(ri,mode);r.dept=ROUTES[ri];S.run=r;
 addYou(idea);
 await chiefTurn([['Reading state.md',1000],['Thinking',900],['Briefing '+DEPT[r.dept],1100]],[r.first]);
 await deptWork(r.dept,r.task,3600);
 await chiefTurn([],[r.ready]);
 var c=mkCard(ORG+'-A'+S.n,r.title);S.card=c;
 scrollEnd();cardsEl.appendChild(c.slot);
 counts();showActions(c,false);setState('waiting');
 announce('Waiting on you: '+r.title);
 /* move focus to Approve only when the window is on screen or already holds focus */
 requestAnimationFrame(function(){
  var b=win.getBoundingClientRect();
  if(win.contains(document.activeElement)||(b.bottom>0&&b.top<window.innerHeight))c.ap.focus({preventScroll:true})})}
/* ---------- composer ---------- */
function refreshSend(){var ok=ta.value.trim().length>0&&(S.state==='idle'||S.state==='done'||S.state==='waiting');send.classList.toggle('d-ready',ok);send.disabled=!ok}
ta.addEventListener('input',refreshSend);
function submit(){var v=ta.value.trim();if(!v||send.disabled)return;ta.value='';
 if(S.state==='waiting'){addYou(v);reply(newTurn(),['Your OK is still needed: '+S.card.title+'.']);refreshSend();return}
 refreshSend();var pk=pick(v);start(v,pk[0],pk[1])}
ta.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();submit()}});
send.addEventListener('click',submit);
/* ---------- decision dialog ---------- */
var bd=null,back=null;
function openModal(rec,trigger){
 back=trigger;bd=el('div','d-modal-backdrop');bd.dataset.state='open';
 var m=el('div','d-modal'),h=el('div','d-iv-head'),x=el('button','d-icon-btn'),b=el('div','d-iv-body');
 m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label',rec.title);m.tabIndex=-1;
 h.appendChild(el('h2','',rec.title));
 x.type='button';x.setAttribute('aria-label','Close');x.setAttribute('data-demo','close-decision');
 x.innerHTML='<svg class="d-ic" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>';x.addEventListener('click',closeModal);h.appendChild(x);
 b.appendChild(el('p','d-dv-summary',(rec.ok?'Approved':'Declined')+' by you.'));
 [['Decided by: ','you'],['Decision: ',rec.ok?'approved':'declined']].forEach(function(r){var p=el('p');p.appendChild(el('strong','',r[0]));p.appendChild(document.createTextNode(r[1]));b.appendChild(p)});
 b.appendChild(el('p','','Recorded in the hq.'));
 m.appendChild(h);m.appendChild(b);bd.appendChild(m);document.body.appendChild(bd);
 bd.addEventListener('mousedown',function(e){if(e.target===bd){e.preventDefault();closeModal()}});
 /* remember what this dialog made inert, so closing restores only that */
 bd._inerted=[].filter.call(document.body.children,function(c){return c!==bd&&c.tagName!=='SCRIPT'&&!c.inert});
 bd._inerted.forEach(function(c){c.inert=true});
 x.focus();
 bd._key=function(e){if(e.key==='Escape'){e.preventDefault();closeModal()}else if(e.key==='Tab'){e.preventDefault();x.focus()}};
 document.addEventListener('keydown',bd._key)}
function closeModal(){if(!bd)return;var b=bd;bd=null;document.removeEventListener('keydown',b._key);b.dataset.state='closed';
 b._inerted.forEach(function(c){c.inert=false});
 if(back&&document.contains(back))back.focus({preventScroll:true});
 setTimeout(function(){b.remove()},reduced()?80:130)}
/* ---------- init: replace the static waiting state ---------- */
tc.textContent='';cardsEl.textContent='';$('#d-waitSec').dataset.k='x';
ta.disabled=false;ta.value='';
emptyState();counts();
sec.classList.add('d-on');
setState('idle');
})();
