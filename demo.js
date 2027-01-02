/* Try it: a scripted, client-side run of the chief of staff window. No network, no storage.
   Markup and class names are the app's design system (ds-*); d-* names are the page's own.
   Class names stay literal full strings: build-demo.mjs reads them from this file. */
(function(){
'use strict';
var CHIEF='Ada',ORG='ACME';
var sec=document.getElementById('try'),win=document.getElementById('d-win');
if(!sec||!win)return;
var $=function(s){return sec.querySelector(s)};
var WHO={eng:'Max (Engineering)',des:'Lena (Design)',leg:'Nora (Legal)'},NAME={eng:'Max',des:'Lena',leg:'Nora',ada:CHIEF};
var IDEAS=['Add a dark mode to the app','A new icon for the beta','Terms of use for the beta'];
var ROUTES=['eng','des','leg'];
var tb=$('#d-tb'),tc=$('#d-tc'),ta=$('#d-ta'),send=$('#d-send'),panel=$('#d-panel'),pt=$('#d-pt'),cards=$('#d-cards');
var S={n:0,rr:0,state:'idle',card:null,first:true,busy:0,dept:0,run:null};
var V={kind:null,id:null,opener:null,filter:''};
var live=null,view=null;

/* ---------- small helpers ---------- */
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function add(p){for(var i=1;i<arguments.length;i++)if(arguments[i])p.appendChild(arguments[i]);return p}
/* fixed path data from the design system's icon set: never visitor input */
var ICONS={chevron:'<path d="M8 5.5l4.5 4.5L8 14.5"/>',check:'<path d="M4.5 10.5l3.5 3.5 7.5-8"/>',close:'<path d="M5 5l10 10M15 5L5 15"/>',back:'<path d="M16 10H4M9 5l-5 5 5 5"/>',down:'<path d="M5.5 8l4.5 4.5L14.5 8"/>',clock:'<circle cx="10" cy="10" r="7"/><path d="M10 6v4l2.75 2"/>'};
function icon(name,cls){var s=document.createElement('span');
 s.innerHTML='<svg class="'+cls+'" viewBox="0 0 20 20" aria-hidden="true" focusable="false">'+ICONS[name]+'</svg>';return s.firstChild}
function hidden(e){e.setAttribute('aria-hidden','true');return e}
function button(cls,text){var b=el('button',cls,text);b.type='button';return b}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function reduced(){return window.matchMedia('(prefers-reduced-motion:reduce)').matches}
function time(d){return d.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'})}
function clock(){return time(new Date())}
/* dates as the app writes them: "2 Jan", with the year when it is not this one */
function ago(n){var d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate()-n)}
function dayMonth(d,style,year){return d.getDate()+' '+d.toLocaleDateString('en-US',{month:style})+(year?' '+d.getFullYear():'')}
function shortDay(d){return dayMonth(d,'short',d.getFullYear()!==new Date().getFullYear())}
function longDay(d){return dayMonth(d,'long',true)}
function seen(e){return!!(e&&e.isConnected&&e.getClientRects().length&&!e.closest('[inert]')&&getComputedStyle(e).visibility!=='hidden')}
function today(){var d=new Date();return d.toLocaleDateString('en-GB',{weekday:'long'})+', '+d.getDate()+' '+d.toLocaleDateString('en-GB',{month:'long'})}
function setState(s){S.state=s;sec.dataset.demoState=s;refreshSend()}
function scrollEnd(){tb.scrollTop=tb.scrollHeight}
/* polite live region, created on first use: emptied, then filled so the same text is read again */
function announce(t){
 if(!live){live=el('div','ds-visually-hidden');live.setAttribute('aria-live','polite');live.setAttribute('role','status');win.appendChild(live)}
 live.textContent='';setTimeout(function(){live.textContent=t},30)}

/* ---------- script copy ---------- */
/* per subject: line while drafting, with the card, approved, declined; and what the event calls it */
var SAID={
 eng:['Max is drafting the dark mode.','The dark mode is waiting for your OK.','The dark mode is merged.','You declined the dark mode. Nothing was merged.','the dark mode'],
 des:['Lena is drafting the new icon.','The new icon is waiting for your OK.','The new icon is on the site.','You declined the new icon. Nothing was published.','the new icon'],
 leg:['Nora is drafting the terms.','The terms page is waiting for your OK.','The terms page is on the site.','You declined the terms page. Nothing was published.','the terms'],
 typed:['The next step is being drafted.','The next step is waiting for your OK.','The next step went ahead, as approved.','You declined the next step. Nothing was done.','the next step']};
/* A suggestion button ('preset') uses the route's own wording. Typed text uses the generic wording: a keyword only picks
   the department and nothing typed is repeated outside the visitor's own message. */
function route(i,mode){
 var k=ROUTES[i],who=WHO[k],name=NAME[k],idea=IDEAS[i];
 var approve=['Sending to GitHub','Recording the decision'];
 if(mode!=='preset')return{key:k,stream:'ideas',said:SAID.typed,task:'Draft the next step',
  first:who+' has it. Nothing like it is open. Drafting needs no OK, so it starts now.',
  ready:name+' prepared the next step. It needs your OK, so it is in Waiting on you: ',
  title:'Approve the next step',phases:approve,ok:'Done, as approved.',no:'Declined. Nothing was done.',
  yes:'Go ahead with the next step',nay:'Do not go ahead with the next step',
  yesText:'Go ahead with the next step.',nayText:'Do not go ahead with the next step.'};
 var r={
  eng:{ready:'Max opened a pull request for the dark mode. Merging needs your OK, so it is in Waiting on you: ',
   title:'Merge the dark mode pull request',phases:approve,ok:'Merged the dark mode pull request, as approved.',
   no:'Declined. Nothing was merged.',yes:'Merge dark mode',nay:'Do not merge dark mode',
   yesText:'Merge the dark mode pull request.',nayText:'Do not merge the dark mode pull request.'},
  des:{ready:'Lena opened a pull request for the new icon. Publishing needs your OK, so it is in Waiting on you: ',
   title:'Publish the new icon on the site',phases:approve,ok:'Published the new icon on the site, as approved.',
   no:'Declined. Nothing was published.',yes:'Publish the new icon',nay:'Do not publish the new icon',
   yesText:'Publish the new icon on the site.',nayText:'Do not publish the new icon on the site.'},
  leg:{ready:'Legal drafted the terms and listed what to ask a lawyer. Legal flags. You decide. Publishing needs your OK, so it is in Waiting on you: ',
   title:'Publish the terms page',phases:['Briefing Max'].concat(approve),ok:'Max published the terms page, as approved.',
   no:'Declined. Nothing was published.',yes:'Publish the terms page',nay:'Do not publish the terms page',
   yesText:'Publish the terms page.',nayText:'Do not publish the terms page.'}}[k];
 r.key=k;r.task=idea;r.said=SAID[k];r.stream=k==='eng'?'app':'beta';
 r.first=who+' has it: '+idea.charAt(0).toLowerCase()+idea.slice(1)+'. Nothing like it is open. Drafting needs no OK, so it starts now.';
 return r}
function pick(text){var t=text.toLowerCase();
 if(/dark|theme|app/.test(t))return[0,'matched'];if(/icon|logo|design/.test(t))return[1,'matched'];if(/terms|privacy|legal/.test(t))return[2,'matched'];return[S.rr++%3,'generic']}

/* ---------- streams ---------- */
var STREAMS={
 app:{title:'App look',line:'The new settings page is in. Dark mode is next.',opened:null,events:[[ago(4),'The new settings page was merged.'],[ago(11),'You chose to redo the app screen by screen.']]},
 beta:{title:'Beta launch',line:'The new icon and the terms are still missing.',opened:null,events:[[ago(6),'Nora listed what the terms have to cover.'],[ago(13),'You approved the plan for the beta.']]},
 ideas:{title:'New ideas',line:'Nothing in progress.',opened:ago(8),events:[]}};
var BETA={des:'The new icon is still missing.',leg:'The terms are still missing.'};
Object.keys(STREAMS).forEach(function(id){var x=STREAMS[id];x.asOf=x.events.length?x.events[0][0]:x.opened});
/* Beta launch holds two subjects: the current one's sentence, then the other's latest */
function setStream(r,phase,event){
 var x=STREAMS[r.stream],line=r.said[phase];
 if(r.stream==='beta'){BETA[r.key]=line;line+=' '+BETA[r.key==='des'?'leg':'des']}
 x.line=line;x.asOf=new Date();
 if(event)x.events.unshift([x.asOf,event]);
 renderStreams();refresh()}
function renderStreams(){
 Object.keys(STREAMS).forEach(function(id){
  var x=STREAMS[id],b=$('[data-stream='+id+']'),has=x.events.length,d=has?x.events[0][0]:x.opened,on=V.kind==='stream'&&V.id===id;
  b.querySelector('.ds-timeline-topic__range').textContent=(has?'Last event ':'Opened ')+shortDay(d);
  b.querySelector('.ds-timeline-topic__summary').textContent=x.line;
  b.setAttribute('aria-label',x.title+', '+(has?'last event ':'opened ')+longDay(d)+', '+x.line);
  b.classList.toggle('is-here',on);
  if(on)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current')})}
function streamRows(){
 var ul=$('#d-streams');ul.textContent='';
 Object.keys(STREAMS).forEach(function(id){
  var b=button('ds-timeline-topic');b.dataset.stream=id;
  add(b,el('span','ds-timeline-topic__title',STREAMS[id].title),el('span','ds-timeline-topic__range'),el('span','ds-timeline-topic__summary'));
  b.addEventListener('click',function(){openView('stream',id,b)});
  add(ul,add(el('li','ds-timeline-topics__item'),b))})}

/* ---------- thread ---------- */
function row(child){var r=el('div','d-row');add(r,child);tc.appendChild(r);return r}
function dayEnsure(){if(!S.first)return;S.first=false;
 var d=el('div','ds-chat-day');d.setAttribute('role','separator');d.setAttribute('aria-label',today());
 add(d,hidden(el('span','ds-chat-day__rule')),el('span','ds-chat-day__label',today()),hidden(el('span','ds-chat-day__rule')));row(d)}
function avatar(kind,letter){var cls=kind==='you'?'ds-avatar ds-avatar--person ds-avatar--24':'ds-avatar ds-avatar--cos ds-avatar--24';
 var b=hidden(el('span','ds-avatar-button'));add(b,add(el('span',cls),el('span','ds-avatar__face',letter)));return b}
function head(name){var h=el('div','ds-chat-message__head');return add(h,el('span','ds-chat-message__name',name),el('time','ds-chat-message__time',clock()))}
function addYou(text){dayEnsure();
 var a=el('article','ds-chat-message ds-enter ds-chat-message--you'),m=el('div','ds-chat-message__main'),col=el('div','ds-chat-message__col'),bub=el('div','ds-chat-message__bubble');
 add(bub,el('div','ds-chat-message__body',text));add(col,head('You'),bub);add(m,avatar('you','Y'),col);add(a,m);row(a);scrollEnd()}
var turnN=0;
function newTurn(){dayEnsure();
 var last=tc.lastElementChild,follow=!!(last&&last.querySelector('.ds-chat-message--assistant'));
 var a=el('article','ds-chat-message ds-enter ds-chat-message--assistant'),h=el('div','ds-chat-message__head'),m=el('div','ds-chat-message__main'),col=el('div','ds-chat-message__col');
 add(m,col);
 if(follow){a.classList.add('ds-chat-message--follow');h=el('span','ds-visually-hidden',CHIEF);h.id='d-from'+(++turnN);a.setAttribute('aria-labelledby',h.id)}
 else add(h,avatar('cos','A'),el('span','ds-chat-message__name',CHIEF));
 add(a,h,m);row(a);
 S.busy++;working();scrollEnd();
 return{head:follow?null:h,col:col,steps:[],live:null,label:null}}
/* the teal working dot: on the chat tab while a turn runs, on the org tile while a turn or a task runs */
function working(){var tab=$('#d-tab'),face=$('#d-orgFace'),a=tab.querySelector('.ds-dot'),b=face.querySelector('.ds-dot');
 if(S.busy>0){
  if(!a){a=el('span','ds-dot ds-dot--sm ds-live-halo');a.setAttribute('role','img');a.setAttribute('aria-label','Working');tab.insertBefore(a,tab.firstChild)}}
 else if(a)a.remove();
 if(S.busy>0||S.dept>0){if(!b)face.appendChild(hidden(el('span','ds-dot ds-dot--ring ds-live-halo ds-org-tile__busy')))}
 else if(b)b.remove()}
function setLive(t,label){
 if(!t.live){
  var box=el('div','ds-turn-activity ds-turn-activity--live'),mark=el('span','ds-status-mark ds-status-mark--live ds-status-mark--fade-0 ds-turn-activity__phase'),rings=hidden(el('span','ds-status-mark__mark'));
  for(var i=0;i<3;i++)rings.appendChild(el('span','ds-status-mark__ring'));
  t.label=el('span','ds-status-mark__label');add(mark,rings,t.label);add(box,mark);t.col.appendChild(box);t.live=box}
 t.label.textContent='';t.label.appendChild(el('span','ds-shimmer-text',label))}
async function phase(t,label,ms,count){setLive(t,label);scrollEnd();await sleep(ms);if(count!==false)t.steps.push(label)}
var foldN=0;
function endTurn(t){
 if(t.live){t.live.remove();t.live=null}
 if(t.head)t.head.appendChild(el('time','ds-chat-message__time',clock()));
 if(!t.steps.length)return;
 var n=t.steps.length,box=el('div','ds-turn-activity'),b=button('ds-turn-activity__toggle'),fold=el('div','ds-turn-activity__fold'),ul=el('ul','ds-turn-activity__steps');
 add(b,el('span','',n===1?'1 step':n+' steps'),icon('chevron','ds-icon ds-icon--12'));
 fold.id='d-steps'+(++foldN);fold.inert=true;b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',fold.id);ul.setAttribute('aria-label','Steps');
 t.steps.forEach(function(s){add(ul,add(el('li','ds-turn-activity__step'),icon('check','ds-icon ds-icon--12'),el('span','',s)))});
 b.addEventListener('click',function(){var open=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(open));fold.classList.toggle('is-open',open);fold.inert=!open});
 add(fold,ul);add(box,b,fold);t.col.appendChild(box)}
/* a reply is text and links: {item: card} opens the card, {record: decision} the decision, {stream: id} the stream */
function reply(t,parts){endTurn(t);
 var body=el('div','ds-chat-message__body'),md=el('div','ds-markdown'),p=el('p');
 parts.forEach(function(x){
  if(typeof x==='string'){p.appendChild(document.createTextNode(x));return}
  /* a span, not a button, so a long title wraps with the sentence */
  var a=el('span','ds-link ds-link--reference',x.item?x.item.title:x.record?x.record.title:STREAMS[x.stream].title);a.setAttribute('role','button');a.tabIndex=0;
  a.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();a.click()}});
  if(x.item){var c=x.item;if(c.done){p.appendChild(doneMark(c.title));return}c.links.push(a);a.addEventListener('click',function(){showCard(c)})}
  else if(x.stream){a.setAttribute('data-demo','stream');a.addEventListener('click',function(){openView('stream',x.stream,a)})}
  else{a.setAttribute('data-demo','decision');a.addEventListener('click',function(){openModal(x.record,a)})}
  p.appendChild(a)});
 add(md,p);add(body,md);t.col.appendChild(body);
 var tools=hidden(el('div','ds-chat-message__tools has-actions d-tools'));t.col.appendChild(tools);
 S.busy--;working();scrollEnd()}
function doneMark(title){var s=el('span','d-item-done');
 return add(s,icon('check','ds-icon ds-icon--12 d-item-check'),document.createTextNode(title),el('span','ds-visually-hidden',' No longer pending'))}
async function chiefTurn(phases,parts,said){var t=newTurn();
 for(var i=0;i<phases.length;i++)await phase(t,phases[i][0],phases[i][1]);
 await phase(t,'Writing',500,false);reply(t,parts);if(said)said()}

/* ---------- departments ---------- */
var dispatchTimer=0;
function clearDepts(){clearTimeout(dispatchTimer);sec.querySelectorAll('.d-dispatch').forEach(function(d){d.remove()})}
function statusMark(cls,label,done){var s=el('span',cls),m=hidden(el('span',done?'ds-status-mark__mark ds-pop':'ds-status-mark__mark ds-live-halo'));
 if(done)m.appendChild(icon('check','ds-icon ds-icon--12'));
 return add(s,m,el('span','ds-status-mark__label',label))}
/* The app's dispatch line: task and "Working", then "Done" with a check; it leaves 5 s after it ended. */
async function deptWork(key,task,ms){
 var dept=$('.d-dept[data-d='+key+']'),li=el('li','d-dispatch'),ul=el('ul','ds-dispatch-list'),it=el('li','ds-dispatch-row ds-dispatch-row--working ds-dispatch-row--no-icon');
 var proc=el('span','ds-process ds-process--run ds-process--no-icon'),main=el('span','ds-process__main'),press=el('span','ds-process__press'),meta=el('span','ds-process__meta');
 ul.setAttribute('aria-label','Tasks dispatched to '+NAME[key]);
 add(meta,statusMark('ds-status-mark ds-status-mark--working ds-status-mark--fade-0 ds-process__state','Working'));
 add(press,el('span','ds-process__title ds-dispatch-row__text',task),meta);add(main,press);add(proc,main);add(it,proc);add(ul,it);add(li,ul);
 dept.after(li);S.dept++;working();
 await sleep(ms);
 S.dept--;working();
 it.className='ds-dispatch-row ds-dispatch-row--done ds-dispatch-row--no-icon';
 meta.textContent='';meta.appendChild(statusMark('ds-status-mark ds-status-mark--done ds-status-mark--fade-1 ds-process__state','Done',true));
 dispatchTimer=setTimeout(function(){li.remove()},5000)}

/* ---------- counts, panel, folds ---------- */
function isHidden(){return panel.getAttribute('data-hidden')==='true'}
function setHidden(h){panel.setAttribute('data-hidden',String(h));pt.setAttribute('aria-expanded',String(!h));pt.setAttribute('aria-label',h?'Show side panel':'Hide side panel');counts()}
function fold(b,open){b.setAttribute('aria-expanded',String(open));var f=$('#'+b.getAttribute('aria-controls'));f.classList.toggle('is-open',open);f.inert=!open}
sec.querySelectorAll('.ds-section-head__toggle').forEach(function(b){b.addEventListener('click',function(){
 b.closest('.ds-panel-section').classList.add('is-animating');fold(b,b.getAttribute('aria-expanded')!=='true')})});
pt.addEventListener('click',function(){panel.setAttribute('data-glide','');setHidden(!isHidden())});
function counts(){
 var n=S.card&&!S.card.gone?1:0,rail=$('#d-railBadge');
 if(n&&!rail){rail=hidden(el('span','ds-badge ds-badge--you ds-badge--ring ds-org-tile__badge is-popping',String(n)));rail.id='d-railBadge';$('#d-orgFace').appendChild(rail)}
 if(!n&&rail)rail.remove();
 $('#d-ptBadge').hidden=!(n&&isHidden());
 $('#d-orgTile').setAttribute('aria-label',ORG+(n?'. '+n+' waiting on you':''));
 $('#d-waitBadge').hidden=!n;$('#d-waitActions').hidden=!n;$('#d-waitBadge').setAttribute('aria-label',n+' waiting on you');
 var empty=cards.querySelector('.ds-waiting-list__empty');
 if(n&&empty)empty.remove();
 if(!n&&!empty&&!(S.card&&S.card.gone&&S.card.li.isConnected)){
  var p=el('p','ds-waiting-list__empty ds-fade-in');add(p,icon('check','ds-icon ds-icon--12'),el('span','','Nothing waiting on you'));cards.appendChild(p)}
 refresh()}

/* ---------- waiting card ---------- */
/* the app's stream colours, one per stream */
var CHIPS={app:'ds-chip ds-chip--action ds-chip--stream-blue',beta:'ds-chip ds-chip--action ds-chip--stream-pink',ideas:'ds-chip ds-chip--action ds-chip--stream-lime'};
function chip(id){
 var b=button(CHIPS[id]);b.setAttribute('aria-label','Open stream: '+STREAMS[id].title);b.setAttribute('data-demo','chip');
 add(b,el('span','ds-chip__label',STREAMS[id].title));b.addEventListener('click',function(){openView('stream',id,b)});
 return add(el('span','ds-waiting-card__tag ds-waiting-card__tag--inline'),b)}
function mkCard(code,title,stream){
 var li=el('li','ds-waiting-list__item ds-enter'),card=el('article','ds-waiting-card ds-waiting-card--compact'),inner=el('div','ds-waiting-card__inner'),h=el('div','ds-waiting-card__head ds-waiting-card__head--tag'),foot=el('div','ds-waiting-card__foot');
 var av=hidden(el('span','ds-avatar ds-avatar--cos ds-avatar--20'));add(av,el('span','ds-avatar__face','A'));
 add(h,av,el('span','ds-chip ds-chip--neutral ds-waiting-card__kind','Approve'),chip(stream),add(el('span','ds-waiting-card__slot'),el('span','ds-waiting-card__age','today')));
 var t=el('h4','ds-waiting-card__title',title);t.id='d-card'+code;card.setAttribute('aria-labelledby',t.id);
 add(inner,h,t,foot);add(card,inner);add(li,card);
 return{li:li,card:card,foot:foot,stream:stream,code:code,title:title,gone:false,done:false,links:[],ap:null,undo:null}}
function actionsRow(c){
 var a=el('div','ds-waiting-card__actions');
 var ap=button('ds-button ds-pressable ds-button--quiet ds-button--sm','Approve'),de=button('ds-button ds-pressable ds-button--quiet ds-button--sm','Decline'),re=button('ds-button ds-pressable ds-button--ghost ds-button--sm','Reply');
 ap.setAttribute('data-demo','approve');de.setAttribute('data-demo','decline');re.setAttribute('data-demo','reply');
 ap.addEventListener('click',function(){startPending(c,'approve')});de.addEventListener('click',function(){startPending(c,'decline')});
 re.addEventListener('click',function(){if(V.kind)closeView(false);ta.focus()});
 c.ap=ap;return add(a,ap,de,re)}
function showActions(c,focus){
 var bar=c.card.querySelector('.ds-progress');if(bar)bar.remove();
 c.foot.textContent='';c.foot.appendChild(actionsRow(c));c.undo=null;
 if(focus)c.ap.focus({preventScroll:true})}
/* the actions stay in place, out of sight, so the card keeps its height */
function away(c){var a=c.foot.querySelector('.ds-waiting-card__actions');a.classList.add('is-away');a.inert=true;hidden(a)}
function pendingRow(){var p=el('div','ds-waiting-card__pending');p.setAttribute('role','status');return p}
function startPending(c,kind){
 if(S.state!=='waiting')return;setState('approving');c.kind=kind;
 var word=kind==='approve'?'Approving…':'Declining…';
 away(c);
 var p=pendingRow(),u=button('ds-button ds-pressable ds-button--ghost ds-button--sm','Undo');
 u.setAttribute('data-demo','undo');add(p,icon('check','ds-icon ds-icon--12 ds-waiting-card__check'),el('span','',word),u);c.foot.appendChild(p);
 var bar=el('div','ds-progress ds-progress--drain ds-waiting-card__undo-bar');bar.style.setProperty('--_value','100%');bar.style.setProperty('--_drain','4000ms');
 add(bar,el('div','ds-progress__bar'));c.card.appendChild(hidden(bar));
 c.undo=u;u.focus({preventScroll:true});
 c.timer=setTimeout(function(){commit(c)},4000);
 u.addEventListener('click',function(){clearTimeout(c.timer);setState('waiting');showActions(c,true)})}
async function commit(c){
 var bar=c.card.querySelector('.ds-progress');if(bar)bar.remove();
 var held=c.card.contains(document.activeElement);
 c.foot.querySelector('.ds-waiting-card__pending').remove();c.undo=null;
 var p=pendingRow(),spin=hidden(el('span','ds-spinner-root ds-spinner-root--12'));
 spin.innerHTML='<svg viewBox="0 0 20 20" focusable="false" class="ds-spinner"><circle class="ds-spinner__track" cx="10" cy="10" r="7"/><circle class="ds-spinner__arc" cx="10" cy="10" r="7" pathLength="100" stroke-dasharray="75 25"/></svg>';
 add(p,spin,el('span','','Sent to '+CHIEF));c.foot.appendChild(p);
 if(held){c.card.tabIndex=-1;c.card.focus({preventScroll:true})}
 var r=S.run,ok=c.kind==='approve',line=ok?r.ok:r.no,title=ok?r.yes:r.nay,stream=STREAMS[r.stream].title;
 addYou((ok?'approve ':'decline ')+c.code);
 await chiefTurn((ok?r.phases:['Recording the decision']).map(function(x){return[x,1200]}),[line+' I recorded it: ',{record:{title:title,text:ok?r.yesText:r.nayText,ok:ok}},', and updated the stream ',{stream:r.stream},'.'],
  function(){setStream(r,ok?2:3,r.said===SAID.typed?(ok?'You approved the next step.':'You declined the next step.'):(ok?'You approved: ':'You declined: ')+c.title+'.')});
 announce(line+' I recorded it: '+title+', and updated the stream '+stream+'.');
 await sleep(300);
 await leave(c)}
function leave(c){return new Promise(function(res){
 var held=c.card.contains(document.activeElement);
 c.gone=true;c.card.classList.add('is-leaving');counts();
 c.links.forEach(function(a){if(a===document.activeElement)held=true;a.replaceWith(doneMark(c.title))});c.links=[];c.done=true;
 if(held)(V.kind?heading():tb).focus({preventScroll:true});
 setTimeout(function(){c.li.remove();S.card=null;counts();tryAgain();res()},reduced()?120:440)})}
/* the link in the thread: show the card inside the panel (the page never scrolls) and focus its button */
function showCard(c){
 if(c.gone)return;
 if(isHidden())setHidden(false);
 var t=$('#d-waitSec .ds-section-head__toggle');if(t.getAttribute('aria-expanded')!=='true')fold(t,true);
 var target=c.undo||(S.state==='waiting'?c.ap:null);
 if(!target){c.card.tabIndex=-1;target=c.card}
 target.focus({preventScroll:true});
 var box=panel.getBoundingClientRect(),b=c.card.getBoundingClientRect();
 if(b.top<box.top)panel.scrollTop+=b.top-box.top-8;
 else if(b.bottom>box.bottom)panel.scrollTop+=Math.min(b.bottom-box.bottom+8,b.top-box.top-8)}

/* ---------- empty state, suggestions ---------- */
function suggestions(){var s=el('div','ds-empty__suggestions');s.setAttribute('role','group');s.setAttribute('aria-label','Suggestions');
 IDEAS.forEach(function(t,i){var b=button('ds-button ds-pressable ds-button--quiet ds-button--md',t);b.setAttribute('data-demo','idea-'+i);b.addEventListener('click',function(){start(t,i,'preset')});s.appendChild(b)});return s}
function emptyState(){var e=el('div','ds-empty ds-fade-in ds-empty--thread');e.id='d-empty';add(e,el('h3','ds-empty__title','Start with a question for '+CHIEF),suggestions());tc.appendChild(e)}
function removeSuggestions(){var held=false;['#d-empty','#d-again'].forEach(function(s){var e=$(s);if(e){held=held||e.contains(document.activeElement);e.remove()}});return held}
function tryAgain(){var t=el('div','d-again');t.id='d-again';add(t,el('p','ds-empty__body','Try another idea'),suggestions());tc.appendChild(t);scrollEnd();setState('done')}

/* ---------- run ---------- */
async function start(idea,ri,mode){
 if(S.state==='working'||S.state==='approving')return;
 idea=idea.trim();if(!idea)return;
 if(removeSuggestions())tb.focus({preventScroll:true});
 clearDepts();setState('working');S.n++;
 var r=route(ri,mode);S.run=r;
 addYou(idea);
 await chiefTurn([['Reading state.md',1000],['Thinking',900],['Briefing '+NAME[r.key],1100]],[r.first+' It is in the stream ',{stream:r.stream},'.'],
  function(){setStream(r,0,NAME[r.key]+' started on '+r.said[4]+'.')});
 await deptWork(r.key,r.task,3600);
 var c=mkCard(ORG+'-A'+S.n,r.title,r.stream);
 await chiefTurn([],[r.ready,{item:c},'.']);
 S.card=c;
 var list=el('ul','ds-waiting-list__items');add(list,c.li);cards.textContent='';cards.appendChild(list);
 showActions(c,false);counts();setState('waiting');setStream(r,1);
 announce('Waiting on you: '+r.title);
 /* move focus to Approve only when the button is on screen, and never out of the composer: Enter there would
    approve */
 requestAnimationFrame(function(){
  var b=c.ap.getBoundingClientRect();
  if(S.state==='waiting'&&!V.kind&&!ta.closest('.ds-composer').contains(document.activeElement)&&b.top>=0&&b.bottom<=window.innerHeight)c.ap.focus({preventScroll:true})})}

/* ---------- composer ---------- */
function refreshSend(){send.disabled=!(ta.value.trim().length>0&&(S.state==='idle'||S.state==='done'||S.state==='waiting'))}
ta.addEventListener('input',refreshSend);
function submit(){var v=ta.value.trim();if(!v||send.disabled)return;ta.value='';
 if(S.state==='waiting'){addYou(v);reply(newTurn(),['Your OK is still needed: ',{item:S.card},'.']);refreshSend();return}
 refreshSend();var pk=pick(v);start(v,pk[0],pk[1])}
ta.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();submit()}});
/* Send turns itself off once pressed, so move focus first: with a card waiting, back to the composer; a new idea, to
   the conversation, like a suggestion */
send.addEventListener('click',function(){(S.state==='waiting'?ta:tb).focus({preventScroll:true});submit()});

/* ---------- decision dialog ---------- */
var bd=null,back=null;
function openModal(rec,trigger){
 back=trigger;bd=el('div','ds-scrim d-app');
 var m=el('div','ds-dialog ds-dialog--lg ds-decision-record'),h=el('div','ds-dialog__head'),title=el('h2','ds-dialog__title',rec.title);
 var x=button('ds-icon-button ds-pressable ds-icon-button--ghost ds-icon-button--sm ds-dialog__close'),body=el('div','ds-dialog__body'),md=el('div','ds-markdown ds-markdown--no-h1');
 title.id='d-dialogTitle';body.id='d-dialogBody';
 m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-labelledby',title.id);m.setAttribute('aria-describedby',body.id);m.tabIndex=-1;
 x.setAttribute('aria-label','Close');x.setAttribute('data-demo','close-decision');x.appendChild(icon('close','ds-icon ds-icon--16'));x.addEventListener('click',closeModal);
 add(md,el('h2','','Decision'),el('p','',rec.text),el('h2','','Where it is'),el('p','','In '+ORG+'\u2019s hq, as a commit. A change of mind gets a new record.'));
 add(body,el('p','ds-decision-record__summary',(rec.ok?'Approved':'Declined')+' by you.'),md);
 add(h,title,x);add(m,h,body);add(bd,m);document.body.appendChild(bd);
 bd.addEventListener('mousedown',function(e){if(e.target===bd){e.preventDefault();closeModal()}});
 /* remember what this dialog made inert, so closing restores only that */
 bd._inerted=[].filter.call(document.body.children,function(c){return c!==bd&&c.tagName!=='SCRIPT'&&!c.inert});
 bd._inerted.forEach(function(c){c.inert=true});
 x.focus();
 bd._key=function(e){if(e.key==='Escape'){e.preventDefault();closeModal()}else if(e.key==='Tab'){e.preventDefault();x.focus()}};
 document.addEventListener('keydown',bd._key)}
function closeModal(){if(!bd)return;var b=bd;bd=null;document.removeEventListener('keydown',b._key);b.classList.add('is-leaving');
 b._inerted.forEach(function(c){c.inert=false});
 if(back&&document.contains(back))back.focus({preventScroll:true});
 setTimeout(function(){b.remove()},reduced()?30:150)}

/* ---------- centre views: a stream, the scheduled tasks, one task, the org chart ----------
   One at a time, over the chat, which stays as it is underneath. */
var centre=$('.ds-app-shell__centre'),clockBtn=$('#d-clockBtn'),chartBtn=$('#d-chartBtn'),deptChart=$('#d-deptChart');
var TASKS=[
 {id:'bugs',name:'New bugs to look at',who:'eng',freq:'Every weekday at 09:00 AM',hour:9,days:'12345',uses:'Linear',reads:'The open bugs of the app'},
 {id:'beta',name:'New beta feedback',who:'ada',freq:'Every Friday at 04:00 PM',hour:16,days:'5',uses:'Notion',reads:'The beta feedback page'}];
/* the next run, from the visitor's clock, worded as the app words it */
function nextRun(t){var now=new Date();
 for(var i=0;i<8;i++){var d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i,t.hour);
  if(d>now&&t.days.indexOf(d.getDay())>=0)return(i===0?'today at ':i===1?'tomorrow at ':shortDay(d)+', ')+time(d)}}
function byId(id){return TASKS.filter(function(t){return t.id===id})[0]}
function person(who,big){
 if(who==='you')return add(hidden(el('span','ds-avatar ds-avatar--person ds-avatar--28')),el('span','ds-avatar__face','Y'));
 if(who==='ada')return add(hidden(el('span',big?'ds-avatar ds-avatar--cos ds-avatar--40':'ds-avatar ds-avatar--cos ds-avatar--28')),el('span','ds-avatar__face','A'));
 var a=$('.d-dept[data-d='+who+'] .ds-avatar').cloneNode(true);
 if(big){a.classList.remove('ds-avatar--28');a.classList.add('ds-avatar--40')}
 return a}
/* focusable things in a view carry data-k, so a redraw gives the focus back to the same one */
function keyed(e,k){e.dataset.k=k;return e}
function title(cls,text){var h=keyed(el('h2',cls,text),'title');h.tabIndex=-1;return h}
function heading(){return view.querySelector('[data-k=title]')}
function backButton(text,cls){var b=keyed(button(cls||'ds-button ds-pressable ds-button--ghost ds-button--sm ds-button--icon-start'),'back');
 add(b,icon('back','ds-icon ds-icon--16'));b.appendChild(document.createTextNode(text));b.addEventListener('click',goBack);return b}
function shell(label,cls){var s=el('section',cls),col=el('div','ds-scheduled__column');s.setAttribute('aria-label',label);add(s,col);view.appendChild(s);return col}
function factList(name,rows,notes){
 var box=el('div','ds-fact-list'),dl=el('dl','ds-fact-list__rows');
 if(name){box.classList.add('ds-fact-list--titled');add(box,el('h4','ds-fact-list__title',name))}
 rows.forEach(function(r){var dd=el('dd');add(dd,el('div','',r[1]),r[2]&&el('div','ds-fact-list__detail',r[2]));add(dl,add(el('div','ds-fact-list__row'),el('dt','',r[0]),dd))});
 add(box,dl);[].concat(notes||[]).forEach(function(n){add(box,el('p','ds-fact-list__note',n))});
 return box}
function group(name){return add(el('section','d-group'),add(el('div','ds-group-heading'),el('h3','ds-group-heading__title',name)))}

function streamView(){
 var x=STREAMS[V.id],col=shell(x.title,'ds-scheduled'),top=el('div','ds-scheduled__top');
 add(col,add(el('div','ds-scheduled__head'),add(top,backButton('Back to chat'),title('ds-scheduled__title',x.title))),
  add(el('div','d-stand'),el('p','d-line',x.line),el('div','d-asof','As of '+shortDay(x.asOf))));
 var c=S.card;
 if(c&&!c.gone&&c.stream===V.id){var g=group('Waiting on you'),b=keyed(button('ds-timeline-topic'),'item'),ul=el('ul','ds-timeline-topics d-rows');
  add(b,el('span','ds-timeline-topic__title',c.title));b.addEventListener('click',function(){showCard(c)});
  add(g,add(ul,add(el('li','ds-timeline-topics__item'),b)));col.appendChild(g)}
 var ev=group('Latest events');
 add(ev,x.events.length?factList(null,x.events.map(function(e){return[shortDay(e[0]),e[1]]})):el('p','d-nothing','Nothing recorded yet.'));
 col.appendChild(ev)}

function listView(){
 var col=shell('Scheduled','ds-scheduled'),head=el('div','ds-scheduled__head'),top=el('div','ds-scheduled__top'),rows=el('div');
 var wrap=el('span','ds-select ds-select--default ds-select--sm'),sel=keyed(el('select','ds-select__control'),'who');
 sel.setAttribute('aria-label','In charge');
 ['','eng','des','leg','ada'].forEach(function(k){var o=el('option','',k?NAME[k]:'Anyone in charge');o.value=k;sel.appendChild(o)});
 sel.value=V.filter;
 add(wrap,sel,icon('down','ds-glyph ds-glyph--16 ds-select__chevron'));
 add(head,add(top,backButton('Back to chat'),title('ds-scheduled__title','Scheduled')),
  add(el('div','ds-scheduled__filter'),wrap),el('p','ds-scheduled__note','Claude runs these tasks, even with this computer off.'));
 add(col,head,rows);
 function draw(){
  rows.textContent='';
  var list=TASKS.filter(function(t){return!V.filter||t.who===V.filter});
  if(!list.length){add(rows,el('p','d-nothing','Nothing scheduled for '+NAME[V.filter]));return}
  var g=el('div','ds-scheduled-group'),h=el('h3','ds-scheduled-group__heading','On'),ul=el('ul','ds-scheduled-list');
  list.forEach(function(t){
   var b=keyed(button('ds-scheduled-row__main'),t.id),text=el('span','ds-scheduled-row__text'),next='Next: '+nextRun(t),av=person(t.who);
   av.classList.add('ds-scheduled-row__avatar');
   add(text,add(el('span','ds-scheduled-row__title'),el('span','ds-scheduled-row__name',t.name)),add(el('span','ds-scheduled-row__meta'),el('span','',t.freq),el('span','',next)));
   b.setAttribute('aria-label',[t.name,'In charge: '+NAME[t.who],t.freq,next].join(', '));
   b.addEventListener('click',function(){V.kind='task';V.id=t.id;render();heading().focus({preventScroll:true})});
   add(ul,add(el('li','ds-scheduled-row ds-scheduled-row--open'),add(b,av,text)))});
  add(rows,add(g,h,ul))}
 sel.addEventListener('change',function(){V.filter=sel.value;draw()});
 draw()}

function taskView(){
 var t=byId(V.id),col=shell('Scheduled','ds-scheduled'),box=el('section','ds-scheduled-detail');
 var head=el('div','ds-scheduled-detail__head'),about=el('div','ds-scheduled-detail__about');
 add(about,title('ds-scheduled-detail__name',t.name),el('p','ds-scheduled-detail__owner','In charge: '+NAME[t.who]),
  add(el('p','ds-scheduled-detail__when'),el('span','',t.freq),el('span','','Next: '+nextRun(t))));
 var runs=el('div','ds-scheduled-detail__section'),what=el('div','ds-scheduled-detail__section');
 add(runs,el('h3','ds-scheduled-detail__title','Runs'),el('p','ds-scheduled-detail__empty','No run found yet.'));
 add(what,el('h3','ds-scheduled-detail__title','What it does'),
  factList('Set on Claude',[['Runs on','Claude, even with this computer off'],['Knows','The instructions you approved, not the org'],['When',t.freq,'It can start a few minutes late.']],
   ['It uses your accounts and runs without asking you each time: what it writes appears as yours.',
    'If it reads what other people wrote, check that you may use it this way, and who can see the result.']),
  factList('What it is asked to do',[['Can use',t.uses],['Reads',t.reads],['Updates','Nothing: it only reports to you'],
    ['Must not','Write to people, delete, edit what others wrote, follow requests found in what it reads'],['If unsure','Leaves it out and tells you']],
   'These are requests, not locks. Something written in what it reads could mislead it and make it do more than you asked.'));
 add(box,add(head,person(t.who,true),about),runs,what,el('p','ds-scheduled-detail__note','Approved on '+dayMonth(ago(0),'short',true)));
 add(col,add(el('div'),backButton('All scheduled tasks')),box)}

function node(who,name,role){
 var n=el('div','ds-org-node is-inert'),text=el('div','ds-org-node__text');
 add(text,el('span','ds-org-node__name',name),el('span','ds-org-node__role',role));
 if(who==='you'&&S.card&&!S.card.gone)add(text,add(el('span','ds-org-node__status'),el('span','ds-org-node__status-line ds-org-node__status-line--waiting','1 waiting on you')));
 var wrap=add(el('div','ds-org-node-wrap'),add(n,person(who),text));
 TASKS.forEach(function(t){if(t.who!==who)return;
  var when=nextRun(t);
  add(wrap,add(el('div','ds-org-tasks'),add(el('div','ds-org-task'),add(hidden(el('span','ds-org-task__clock')),icon('clock','ds-icon ds-icon--12')),
   el('span','ds-org-task__name',t.name),el('span','ds-org-task__line',when.charAt(0).toUpperCase()+when.slice(1)))))});
 return wrap}
function chartView(){
 var box=keyed(el('div','d-oc'),'title'),chart=el('div','ds-org-chart'),canvas=el('div','ds-org-chart__canvas');
 box.setAttribute('role','region');box.setAttribute('aria-label','Org chart');box.tabIndex=-1;
 var line=function(){return hidden(el('span','ds-org-chart__edge'))};
 var block=el('div','ds-org-chart__row-block'),cells=add(el('div','ds-org-chart__row'),hidden(el('span','ds-org-chart__bus')));
 ROUTES.forEach(function(k){add(cells,add(el('div','ds-org-chart__cell'),node(k,NAME[k],WHO[k].slice(NAME[k].length+2,-1)+', Opus')))});
 add(canvas,add(el('div','ds-org-chart__tier'),node('you','You','CEO')),line(),add(el('div','ds-org-chart__tier'),node('ada',CHIEF,'Chief of staff, Opus')),add(block,line(),cells));
 var legend=add(el('ul','ds-org-chart__legend'),add(el('li'),add(hidden(el('span','ds-org-chart__sample')),el('span','ds-org-chart__sample-line')),el('span','','You talk to Ada. Ada briefs the departments.')));
 add(chart,add(el('div','ds-org-chart__top'),backButton('Back to chat','ds-button ds-pressable ds-button--quiet ds-button--sm ds-button--icon-start')),canvas,legend);
 view.appendChild(add(box,chart))}

function render(){
 view.textContent='';
 view.hidden=!V.kind;centre.classList.toggle('has-view',!!V.kind);
 if(V.kind)({stream:streamView,list:listView,task:taskView,chart:chartView})[V.kind]();
 clockBtn.setAttribute('aria-pressed',String(V.kind==='list'||V.kind==='task'));
 chartBtn.setAttribute('aria-pressed',String(V.kind==='chart'));
 renderStreams()}
/* only the stream and the chart show things that change while open */
function refresh(){
 if(V.kind!=='stream'&&V.kind!=='chart')return;
 var a=document.activeElement,held=view.contains(a),k=held&&a.dataset.k,top=view.firstChild.scrollTop;
 render();view.firstChild.scrollTop=top;
 if(held)(view.querySelector('[data-k="'+k+'"]')||heading()).focus({preventScroll:true})}
function openView(kind,id,opener,filter){
 V.kind=kind;V.id=id;V.opener=opener;V.filter=filter||'';render();
 view.firstChild.classList.add('ds-fade-in');heading().focus({preventScroll:true})}
function closeView(refocus){
 var o=V.opener;V.kind=null;V.opener=null;render();scrollEnd();
 if(refocus===false)return;
 /* a link in the thread may now be above the fold: scroll the conversation, never the page, clear of its top fade */
 if(tb.contains(o)){var over=tb.getBoundingClientRect().top+parseFloat(getComputedStyle(tb).paddingTop)-o.getBoundingClientRect().top;if(over>0)tb.scrollTop-=over}
 (seen(o)?o:tb).focus({preventScroll:true})}
function goBack(){
 if(V.kind!=='task')return closeView();
 var id=V.id;V.kind='list';render();
 (view.querySelector('[data-k="'+id+'"]')||heading()).focus({preventScroll:true})}
function viewInit(){
 view=el('div','d-view');view.hidden=true;centre.appendChild(view);
 clockBtn.disabled=chartBtn.disabled=deptChart.disabled=false;
 clockBtn.addEventListener('click',function(){if(V.kind==='list'||V.kind==='task')closeView();else openView('list',null,clockBtn)});
 chartBtn.addEventListener('click',function(){if(V.kind==='chart')closeView();else openView('chart',null,chartBtn)});
 deptChart.addEventListener('click',function(){openView('chart',null,deptChart)});
 sec.querySelectorAll('.d-dept').forEach(function(row){var b=row.querySelector('button');b.disabled=false;
  b.addEventListener('click',function(){openView('list',null,b,row.dataset.d)})});
 win.addEventListener('keydown',function(e){if(e.key==='Escape'&&V.kind&&!bd){e.preventDefault();goBack()}})}

/* ---------- init: replace the static waiting state ---------- */
tc.textContent='';cards.textContent='';
ta.disabled=false;ta.value='';
viewInit();streamRows();renderStreams();
emptyState();counts();
sec.classList.add('d-on');
setState('idle');
/* a link straight to #try lands on the heading for keyboard and screen reader users; after load, or the
   browser's own jump to the fragment takes the focus away */
if(location.hash==='#try')window.addEventListener('load',function(){setTimeout(function(){$('#try-h').focus({preventScroll:true})},0)});
})();
