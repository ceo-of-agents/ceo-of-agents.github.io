(function(){
'use strict';
var D=document,root=D.documentElement;
root.classList.add('js');
function $(s){return D.querySelector(s)}
function $$(s){return [].slice.call(D.querySelectorAll(s))}
function cl(v,a,b){return v<a?a:v>b?b:v}
function sm(a,b,v){var t=cl((v-a)/(b-a),0,1);return t*t*(3-2*t)}
function lerp(a,b,t){return a+(b-a)*t}
/* copy buttons */
$$('.copy').forEach(function(x){x.hidden=false;x.addEventListener('click',function(){var t=x.previousElementSibling.textContent;var done=function(){x.textContent='Copied';setTimeout(function(){x.textContent='Copy'},1500)};if(navigator.clipboard){navigator.clipboard.writeText(t).then(done,done)}else{done()}})});
/* download links and count, from the public releases list */
var REL='https://api.github.com/repos/ceo-of-agents/ceo-of-agents-desktop/releases?per_page=100',DL='https://github.com/ceo-of-agents/ceo-of-agents-desktop/releases/latest/download/',SITE={mac:'ceo-of-agents-mac-arm64-site.dmg',windows:'ceo-of-agents-site-Setup.exe'};
function hasName(r,n){return(r.assets||[]).some(function(a){return a&&a.name===n})}
function latestRelease(rs){for(var i=0;i<rs.length;i++)if(rs[i]&&!rs[i].draft&&!rs[i].prerelease)return rs[i];return null}
function siteName(rs,k){var r=latestRelease(rs);return r&&hasName(r,SITE[k])?SITE[k]:null}
function totalDownloads(rs){var t=0;rs.forEach(function(r){if(!r||r.draft)return;(r.assets||[]).forEach(function(a){if(a&&/\.(dmg|exe)$/.test(a.name)&&a.download_count>0)t+=a.download_count})});return t}
/* when GitHub does not answer: the same total from Shields.io, then the last count this browser showed */
var BADGE='https://img.shields.io/github/downloads/ceo-of-agents/ceo-of-agents-desktop/total.json',SEEN='coa-downloads',WAIT=5000,LATEST=DL; /* a copy: DL is reused by the scene below */
/* "208" is exact; "1.2k" is rounded; anything else is refused */
function parseCount(v){var m=typeof v==='string'&&/^(?:(\d{1,9})|(\d{1,3}(?:\.\d{1,2})?)([kM]))$/.exec(v),n=m?(m[1]?+m[1]:m[2]*(m[3]==='k'?1e3:1e6)):0;return n>0?{n:n,exact:!!m[1],raw:v,text:m[1]?n.toLocaleString('en-US'):v}:null}
function seenCount(){try{return parseCount(localStorage.getItem(SEEN))}catch(e){return null}}
/* the download count line: "208 downloads [track] next stop, 250" */
var downloadLine=(function(){
 /* every text of the line; {…} marks are filled in below */
 var TEXT={
  one:'download',many:'downloads',
  next:'next stop, {stop}',
  /* what screen readers get instead of the visible line */
  said:'{count} app {noun}, updates included. Next stop, {stop}.',
  tip:'Total downloads of every app version from GitHub releases, including updates and repeat downloads. The count may be slightly out of date.'
 };
 /* stops: these five, then STEPS times 10, 100, 1000 and on */
 var FIRST=[0,100,250,500,750],STEPS=[100,125,150,200,250,300,400,500,750],RUN=900;
 var reduced=matchMedia('(prefers-reduced-motion:reduce)').matches,draw=bez(.4,0,.2,1);
 /* goal: the state to reach; leg: where the current movement started; shown: what is on screen */
 var ui,goal,leg,shown={},t0=null,raf=0;
 function fmt(n){return n.toLocaleString('en-US')}
 function model(text,n,exact){
  var s=FIRST.slice(),v=Math.round(n),i,p,prev,next;
  for(p=10;s[s.length-1]<=v;p*=10)for(i=0;i<STEPS.length;i++)s.push(STEPS[i]*p);
  for(i=0;s[i+1]<=v;i++);
  prev=s[i];next=s[i+1];
  /* from: where the digits start, one stop back when the count is exactly on a stop; x: head of the travelled part, kept off both ends */
  return{text:text,exact:exact,v:v,next:next,from:i&&v===prev?s[i-1]:prev,x:cl(3.5+64*(v-prev)/(next-prev),10,58)};
 }
 /* e: progress on the draw curve */
 function paint(e){
  var q=leg.e<1?(e-leg.e)/(1-leg.e):1;
  shown.e=e;shown.n=Math.round(leg.n+(goal.v-leg.n)*q);shown.x=leg.x+(goal.x-leg.x)*q;
  ui.live.textContent=goal.exact&&shown.n<goal.v?fmt(shown.n):goal.text;
  ui.travel.setAttribute('x2',Math.min(64,shown.x));ui.head.setAttribute('cx',shown.x);
 }
 function settle(){cancelAnimationFrame(raf);leg={n:goal.v,x:goal.x,e:0};paint(1)}
 function tick(t){
  if(t0===null)t0=t;
  var ms=t-t0;
  paint(draw(Math.min(1,ms/RUN)));
  if(ms<RUN)raf=requestAnimationFrame(tick);
 }
 function el(tag,cls,parent){var e=D.createElement(tag);e.className=cls;parent.appendChild(e);return e}
 function shape(svg,tag,cls,attrs){var e=D.createElementNS('http://www.w3.org/2000/svg',tag),k;e.setAttribute('class',cls);for(k in attrs)e.setAttribute(k,attrs[k]);svg.appendChild(e);return e}
 /* opens on mouse over, keyboard focus and tap; a second tap, a tap outside, Escape, blur and mouse leave close it */
 function tooltip(line){
  var tip=el('span','dl-tip',line),type='',was=false;
  tip.textContent=TEXT.tip;tip.id='dl-tip';tip.setAttribute('role','tooltip');line.setAttribute('aria-describedby','dl-tip');
  function open(on){tip.classList.toggle('open',on)}
  function isOpen(){return tip.classList.contains('open')}
  line.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')open(true)});
  line.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')open(false)});
  line.addEventListener('focus',function(){open(true)});
  line.addEventListener('blur',function(){open(false)});
  /* a tap may focus before it clicks: toggle from how it was when the finger went down */
  line.addEventListener('pointerdown',function(e){type=e.pointerType;was=isOpen()});
  line.addEventListener('click',function(e){if(!tip.contains(e.target))open(type==='mouse'||!(type?was:isOpen()));type=''});
  D.addEventListener('pointerdown',function(e){if(!line.contains(e.target))open(false)});
  D.addEventListener('keydown',function(e){if(e.key==='Escape'||e.key==='Esc')open(false)});
 }
 function build(line){
  var u={},svg,vis,left,num;
  line.textContent='';line.classList.add('dl');
  vis=el('span','dl-vis',line);vis.setAttribute('aria-hidden','true');
  left=el('span','dl-nw',vis);num=el('b','dl-num',left);
  u.ghost=el('span','dl-ghost',num);u.live=el('span','dl-live',num);
  u.noun=left.appendChild(D.createTextNode(''));
  svg=shape(vis,'svg','dl-track',{viewBox:'0 0 72 10',focusable:'false'});
  shape(svg,'line','rail',{x1:3.5,y1:5,x2:64,y2:5});
  u.travel=shape(svg,'line','travel',{x1:3.5,y1:5,x2:3.5,y2:5});
  shape(svg,'circle','ring',{cx:67.5,cy:5,r:3.5});
  u.head=shape(svg,'circle','head',{cx:3.5,cy:5,r:3.5});
  /* below 375px the line may wrap here */
  vis.appendChild(D.createElement('wbr'));
  u.end=el('span','dl-nw',vis);u.said=el('span','sr',line);
  tooltip(line);
  return u;
 }
 return function(text,n,exact){
  var line=$('#dlcount'),first=!goal,noun,stop;
  if(!first&&goal.text===text&&goal.exact===exact)return;
  if(first)ui=build(line);
  goal=model(text,n,exact);
  noun=exact&&goal.v===1?TEXT.one:TEXT.many;stop=fmt(goal.next);
  line.classList.toggle('dl-long',goal.next>=1e6);
  ui.ghost.textContent=text;ui.noun.nodeValue=' '+noun;
  ui.end.textContent=TEXT.next.replace('{stop}',stop);
  ui.said.textContent=TEXT.said.replace('{count}',text).replace('{noun}',noun).replace('{stop}',stop);
  if(reduced||!first&&shown.e>=1)settle();
  else if(first){leg={n:exact?goal.from:goal.v,x:3.5,e:0};paint(0);raf=requestAnimationFrame(tick)}
  /* still moving: go on from what is on screen, in the time left, and never count down */
  else{leg={n:Math.min(shown.n,goal.v),x:shown.x,e:shown.e};paint(leg.e)}
  line.hidden=false;
 };
})();
/* a live GitHub count always wins; any other count never replaces a higher exact one already seen */
function showCount(c,live){
 var el=$('#dlcount'),s=live?null:seenCount();
 if(!el||!c)return;
 if(s&&s.exact&&s.n>=c.n)c=s;
 downloadLine(c.text,c.n,c.exact);
 try{localStorage.setItem(SEEN,c.raw)}catch(e){}
}
function applyReleases(rs,live){
 $$('a[data-asset]').forEach(function(a){var n=siteName(rs,a.getAttribute('data-asset'));if(n)a.href=LATEST+n});
 showCount(parseCount(String(totalDownloads(rs))),live);
}
/* runs fail once, on an error or after WAIT; a late answer is still used */
function orElse(p,fail){var ran=false,t=setTimeout(go,WAIT);function go(){if(ran)return;ran=true;clearTimeout(t);fail()}p.then(function(){ran=true;clearTimeout(t)},go)}
function loadReleases(){
 var KEY='coa-releases',c,answered=false;
 try{c=JSON.parse(sessionStorage.getItem(KEY));if(c&&Date.now()-c.t<6e5&&Array.isArray(c.d)){applyReleases(c.d,false);return}}catch(e){}
 function last(){if(!answered)showCount(seenCount())}
 function badge(){
  if(answered)return;
  orElse(fetch(BADGE,{credentials:'omit',referrerPolicy:'no-referrer'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){
   var n=parseCount(d&&d.value);if(!n)throw 0;
   if(!answered)showCount(n);
  }),last);
 }
 if(!window.fetch){last();return}
 orElse(fetch(REL,{headers:{Accept:'application/vnd.github+json'}}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){
  if(!Array.isArray(d))throw 0;
  try{sessionStorage.setItem(KEY,JSON.stringify({t:Date.now(),d:d.map(function(r){return{draft:r.draft,prerelease:r.prerelease,assets:(r.assets||[]).map(function(a){return{name:a.name,download_count:a.download_count}})}})}))}catch(e){}
  applyReleases(d,true);answered=true;
 }),badge);
}
try{loadReleases()}catch(e){}
var still=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(still)root.classList.add('still');
var cv=$('#gl'),scene=$('#scene'),stage=$('#stage'),cbox=$('#chartbox'),you=$('#youT'),bottom=$('#bottom'),l1=$('#l1'),l2=$('#l2'),dam=$('#dam'),okb=$('#ok'),glow=$('#glow'),
 capA=$('#capA'),capB=$('#capB'),capD=$('#capD'),labC=$('#labC'),labR=$('#labR'),labD=[0,1,2,3].map(function(k){return $('#labD'+k)}),rowEls=$$('.row:not(.cos)'),cols=$$('.col.v');
var SANS="-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
/* ---------- house curves ---------- */
function bez(x1,y1,x2,y2){return function(x){if(x<=0)return 0;if(x>=1)return 1;var t=x,i,cx=3*x1,bx=3*(x2-x1)-cx,ax=1-cx-bx,cy=3*y1,by=3*(y2-y1)-cy,ay=1-cy-by;for(i=0;i<6;i++){var e=((ax*t+bx)*t+cx)*t-x;if(Math.abs(e)<1e-4)break;var d=(3*ax*t+2*bx)*t+cx;if(Math.abs(d)<1e-6)break;t-=e/d}return((ay*t+by)*t+cy)*t}}
var appear=bez(.22,1,.36,1),pop=bez(.34,1.4,.64,1),move=bez(.65,0,.35,1),whip=bez(.83,0,.17,1),draw=bez(.4,0,.2,1);
var _s=90210;function rnd(){_s=(_s+0x6D2B79F5)|0;var t=Math.imul(_s^(_s>>>15),1|_s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}
function gauss(){return(rnd()+rnd()+rnd()-1.5)/1.5}
/* ---------- paths ---------- */
function mk(pts){var c=[0],i,Ln=0;for(i=1;i<pts.length;i++){Ln+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);c.push(Ln)}return{p:pts,c:c,L:Ln||1}}
function samp(P,u,o){var d=cl(u,0,1)*P.L,lo=0,hi=P.c.length-1,m;while(hi-lo>1){m=(lo+hi)>>1;if(P.c[m]<d)lo=m;else hi=m}var sg=P.c[hi]-P.c[lo]||1,f=(d-P.c[lo])/sg;o[0]=P.p[lo][0]+(P.p[hi][0]-P.p[lo][0])*f;o[1]=P.p[lo][1]+(P.p[hi][1]-P.p[lo][1])*f}
function cub(a,b,c,d,n){var r=[],i,t,u;for(i=0;i<=n;i++){t=i/n;u=1-t;r.push([u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]])}return mk(r)}
function seg(a,b){return mk([a,b])}
function rev(P){return mk(P.p.slice().reverse())}
function cat(a,b){return mk(a.p.concat(b.p))}
/* ---------- state ---------- */
var W=0,H=0,desk=true,ph=false,VF=44,dpr=1,N=0,L={},SP={x:88,y0:70,y1:800},yOff=0;
var G,TX,TY,TZ,U,DL,RR,RA,RB,RC,KU,NX,NY,NZ,C0,BUF;
var gS=[],gE=[];
var PAL=[[45,212,191],[148,163,184],[248,250,252],[100,116,139],[167,139,250]];
var DA=[.6,.55,.45,.7];
/* group params: 0 dust,1 line,2 ring,3 dept,4 branch,5 drop,6 hub,7 trunk,8 centre drop,9 you,10 stream,11 pile */
var TS=[0,.3,.9,.55,1.15,1.1,1.35,1.7,1.5,1.2,0,0],DSP=[0,1.1,.5,.55,.5,.4,.4,.45,.4,.8,0,0],DUR=[1,1,.7,1,.9,.8,.9,.8,.8,1.2,1,1];
var EA=[appear,draw,pop,appear,appear,appear,appear,appear,appear,appear,appear,appear];
var GS=[2.1,2.7,3.1,3,2.6,2.5,3.1,2.7,2.5,2.8,3.8,3.5],GA=[.6,.95,1,.95,.9,.85,.95,.7,.8,.95,1,1],GC=[0,0,0,0,3,3,0,4,3,4,0,4];
var ringYs=[0,0,0,0,0],camBack=0,camZ=0,yaw=0,pit=0,camX=0,camY=0,camFx=0,camFy=0,camAx=0,camAy=0,camS=1;
var introBack=0,MX,MY,MZ,MKc,Fm=0,landed=0,TR=[],capTopS=0;
var mx=0,my=0,tmx=0,tmy=0;
/* chief of staff light: hubK = on/off envelope, hubA = glow gain (heartbeat), hubF = flare 0..1, hubPv = heartbeat 0..1 */
var hubK=0,hubA=1,hubF=0,hubPv=0,hubPh=0,maxPS=1024;
var UTC=1.8,UTL=3,UTA=1,UORD=[1,3,0,2,3,1,2,0];
var VR=[],damA=1,hv=1,released=false,relT0=-1,S=0,R=0,Rc=0,p=0,mm=0,dis=1,fl=0,clk=0,clkY=0,T=0,gl=null,ctx2=null;
function build(){
 var m=desk?1:0;
 var c={dust:m?1400:140,line:m?560:150,ring:m?64:22,dept:m?300:60,br:m?95:28,drop:m?34:12,hub:m?340:110,trunk:m?130:34,cd:m?70:20,you:m?1300:260,st:m?340:56,pile:m?340:80,halo:2,hg:3,un:6};
 N=c.dust+c.line+4*c.ring+4*c.dept+4*c.br+4*c.drop+c.hub+c.trunk+c.cd+c.you+c.st+c.pile+c.halo+c.hg+c.un;
 G=new Uint8Array(N);TX=new Float32Array(N);TY=new Float32Array(N);TZ=new Float32Array(N);U=new Float32Array(N);DL=new Float32Array(N);RR=new Float32Array(N);RA=new Float32Array(N);RB=new Float32Array(N);RC=new Float32Array(N);KU=new Uint8Array(N);NX=new Float32Array(N);NY=new Float32Array(N);NZ=new Float32Array(N);C0=new Uint8Array(N);BUF=new Float32Array(N*7);MX=new Float32Array(N);MY=new Float32Array(N);MZ=new Float32Array(N);MKc=new Uint8Array(N);
 var i=0,j,k,g,o=[0,0];
 function add(gr,x,y,z,u,dl,rr,ra,ku){G[i]=gr;TX[i]=x;TY[i]=y;TZ[i]=z;U[i]=u;DL[i]=dl;RR[i]=rr;RA[i]=ra;KU[i]=ku||0;RB[i]=rnd();RC[i]=rnd();NX[i]=(rnd()*2-1);NY[i]=(rnd()*2-1);NZ[i]=-1500+rnd()*1850;var q=rnd();C0[i]=q<.55?0:q<.75?1:q<.85?2:3;i++}
 for(g=0;g<15;g++)gS[g]=0;
 function mark(g){gS[g]=i}
 function done(g){gE[g]=i}
 mark(13);for(j=0;j<c.hg;j++)add(13,0,0,-10,j,0,0,0,j);done(13);
 mark(0);for(j=0;j<c.dust;j++)add(0,0,0,0,0,0,0,rnd()*6.283);done(0);
 mark(1);for(j=0;j<c.line;j++){var u=(j+rnd()*.8)/c.line,lx0=L.l0x+u*(L.l1x-L.l0x),ly0=L.l0y+u*(L.l1y-L.l0y),skip=false,q;for(q=0;q<5;q++){var rc0=q<4?L.ring[q]:L.dec,rr0=(q<4?L.ringR:L.decR)+5;if(Math.hypot(lx0-rc0[0],ly0-rc0[1])<rr0){skip=true;break}}add(1,0,0,(rnd()-.5)*16,u,u,skip?1:0,rnd()*6.283)}done(1);
 mark(2);for(k=0;k<4;k++)for(j=0;j<c.ring;j++){var th=j/c.ring*6.2832;add(2,0,0,(rnd()-.5)*10,k,k*.22+rnd()*.12,L.ringR+(rnd()-.5)*3.4,th,k)}done(2);
 mark(3);for(k=0;k<4;k++)for(j=0;j<c.dept;j++)add(3,0,0,(rnd()-.5)*60+L.dz[k],k,k*.25+rnd()*.35,L.deptR*Math.pow(rnd(),.55),rnd()*6.283,k);done(3);
 mark(4);for(k=0;k<4;k++)for(j=0;j<c.br;j++){var u2=(j+.5)/c.br;samp(L.br[k],u2,o);add(4,o[0]+(rnd()-.5)*2,o[1]+(rnd()-.5)*2,(rnd()-.5)*20+L.dz[k]*u2,u2,u2*.8+rnd()*.2,0,rnd()*6.283,k)}done(4);
 mark(5);for(k=0;k<4;k++)for(j=0;j<c.drop;j++){var u3=(j+.5)/c.drop;samp(L.drop[k],u3,o);add(5,o[0]+(rnd()-.5)*2,o[1]+(rnd()-.5)*2,(rnd()-.5)*10+L.dz[k]*(1-u3),u3,k*.2+rnd()*.3,0,rnd()*6.283,k)}done(5);
 mark(6);for(j=0;j<c.hub;j++)add(6,0,0,(rnd()-.5)*40,0,rnd(),L.hubR*Math.pow(rnd(),.6),rnd()*6.283);done(6);
 mark(7);for(j=0;j<c.trunk;j++){var u4=(j+.5)/c.trunk;samp(L.trunk,u4,o);add(7,o[0]+(rnd()-.5)*3,o[1],(rnd()-.5)*12,u4,u4*.8+rnd()*.2,0,rnd()*6.283)}done(7);
 mark(8);for(j=0;j<c.cd;j++){var u5=(j+.5)/c.cd;samp(L.cdrop,u5,o);add(8,o[0]+(rnd()-.5)*2,o[1]+(rnd()-.5)*2,(rnd()-.5)*10,u5,u5*.8+rnd()*.2,0,rnd()*6.283)}done(8);
 mark(9);var pts=L.glyph,ed=pts.edge,fi=pts.fill;
 for(j=0;j<c.you;j++){var e2=(j%2===0&&ed.length)?ed:fi;if(!e2.length)break;var q2=e2[(rnd()*e2.length)|0];add(9,q2[0]+(rnd()-.5)*1.6,q2[1]+(rnd()-.5)*1.6,(rnd()-.5)*30,0,cl((q2[0]-L.youL)/Math.max(1,L.youW)*.7+rnd()*.3,0,1),0,rnd()*6.283)}
 done(9);
 mark(10);for(j=0;j<c.st;j++)add(10,0,0,(rnd()-.5)*20,rnd(),0,0,rnd()*6.283,j%4),RC[i-1]=j/c.st;done(10);
 mark(11);for(j=0;j<c.pile;j++){var rr=Math.min(1,Math.sqrt(rnd())*.92+.06);add(11,0,0,(rnd()-.5)*30,rnd(),0,rr,rnd()*6.283);RC[i-1]=j/c.pile*6.2832}done(11);
 mark(12);for(j=0;j<c.halo;j++)add(12,0,0,-10,j,0,0,0);done(12);
 mark(14);for(j=0;j<c.un;j++)add(14,0,0,0,j%3,0,0,0,(j/3)|0);done(14);
 N=i;
 markAssign();
}
/* finale targets: the logo mark (viewBox 220 223 584 584) in screen space */
function markAssign(){
 var A=[],B=[],C=[],P=[],Q=[],T=[],V=[],i,j,m,n;
 for(i=gS[1];i<gE[1];i++)P.push(i);
 for(i=gS[2];i<gE[2];i++)(KU[i]<2?B:C).push(i);
 for(i=gS[3];i<gE[3];i++){j=i-gS[3];m=j%5;if(m===0)A.push(i);else if(m===1)B.push(i);else if(m===2)C.push(i)}
 for(i=gS[6];i<gE[6];i++)A.push(i);
 for(i=gS[9];i<gE[9];i++)if((i-gS[9])%2===0)V.push(i);
 for(i=gS[4];i<gE[4];i++)Q.push(i);for(i=gS[5];i<gE[5];i++)Q.push(i);for(i=gS[8];i<gE[8];i++)Q.push(i);
 for(i=gS[7];i<gE[7];i++)T.push(i);
 function S(i,u,v,col){MX[i]=L.mcx+(u-512)*L.ms;MY[i]=L.mcy+(v-515)*L.ms;MZ[i]=(rnd()-.5)*8;MKc[i]=col+1}
 function disc(a,cx,cy,col){n=a.length;for(m=0;m<n;m++){var rr=62*Math.sqrt((m+.5)/n),th=m*2.39996;S(a[m],cx+Math.cos(th)*rr,cy+Math.sin(th)*rr,col)}}
 function ring(a,cx){n=a.length;for(m=0;m<n;m++){var th=(m+.5)/n*6.2832*7.0,rr=44+(rnd()-.5)*21;S(a[m],cx+Math.cos(th)*rr,736+Math.sin(th)*rr,0)}}
 disc(A,512,496,0);disc(V,512,300,4);ring(B,312);ring(C,712);
 for(i=gS[11];i<gE[11];i++)MKc[i]=1;
 n=P.length;var SG=[[232,266],[358,466],[558,666],[758,792]];
 for(m=0;m<n;m++){var d=(m+.5)/n*284,q=0;while(q<3&&d>SG[q][1]-SG[q][0]){d-=SG[q][1]-SG[q][0];q++}S(P[m],SG[q][0]+d,736+(rnd()-.5)*20,0)}
 n=T.length;for(m=0;m<n;m++)S(T[m],512+(rnd()-.5)*14,362+(m+.5)/n*72,3);
 n=Q.length;var per=Math.ceil(n/3);
 for(m=0;m<n;m++){var br=m%3,t=((m/3|0)+.5)/per,bx=[312,512,712][br],u,v,w=1-t;
  if(br===1){u=512+(rnd()-.5)*14;v=558+t*130}
  else{u=w*w*w*512+3*w*w*t*512+3*w*t*t*bx+t*t*t*bx;v=w*w*w*558+3*w*w*t*636+3*w*t*t*612+t*t*t*688;u+=(rnd()-.5)*12;v+=(rnd()-.5)*12}
  S(Q[m],u,v,3)}
}
function glyph(el,yf){
 var gc=D.createElement('canvas'),sc=.5;gc.width=Math.ceil(W*sc);gc.height=Math.ceil(H*sc);var x=gc.getContext('2d');
 var r=el.getBoundingClientRect(),oyy=cbRect.top;
 x.font='800 '+yf+'px '+SANS;if('letterSpacing' in x)x.letterSpacing=(-.05*yf)+'px';
 var m=x.measureText('You'),fa=m.fontBoundingBoxAscent||yf*.93,fd=m.fontBoundingBoxDescent||yf*.24;
 var top=r.top-oyy,base=top+(r.height-(fa+fd))/2+fa;
 x.scale(sc,sc);x.fillStyle='#fff';x.textBaseline='alphabetic';x.fillText('You',r.left-cbRect.left,base);
 var d=x.getImageData(0,0,gc.width,gc.height).data,w=gc.width,h=gc.height,edge=[],fill=[],ix,iy;
 for(iy=1;iy<h-1;iy++)for(ix=1;ix<w-1;ix++){var a=d[(iy*w+ix)*4+3];if(a>128){var ee=d[(iy*w+ix-1)*4+3]<128||d[(iy*w+ix+1)*4+3]<128||d[((iy-1)*w+ix)*4+3]<128||d[((iy+1)*w+ix)*4+3]<128;(ee?edge:fill).push([ix/sc,iy/sc])}}
 return{edge:edge,fill:fill,base:base,left:r.left-cbRect.left,w:r.width,top:top,asc:m.actualBoundingBoxAscent||yf*.72};
}
var cbRect={left:0,top:0,width:0,height:0},capVi=-1,capVy=[0,0],shNow=0;
function youMetrics(yf){
 var x=D.createElement('canvas').getContext('2d');x.font='800 '+yf+'px '+SANS;var m=x.measureText('You'),fa=m.fontBoundingBoxAscent||yf*.93,fd=m.fontBoundingBoxDescent||yf*.24,asc=m.actualBoundingBoxAscent||yf*.72,bo=(yf-(fa+fd))/2+fa;
 return{baseOff:bo,capOff:bo-asc};
}
function layout(){
 TR.forEach(function(t){t.el.style.translate='';t.el.style.scale=''});TR=[];you.style.translate='';you.style.scale='';
 [capA,capB,capD].forEach(function(e){e.style.translate=''});
 var vw=innerWidth,vh=innerHeight;
 desk=vw>=900&&vh>=480&&vw/vh>1.2;
 root.classList.toggle('desk',desk);root.classList.toggle('mob',!desk);
 ph=!desk;VF=ph?16:44;
 dpr=Math.min(devicePixelRatio||1,2);
 var yf,padX=20,l2Top=0,l2h=0;
 if(desk){yf=Math.min(vh*.265,vw*.17);you.style.fontSize=yf+'px';you.style.top=(64+10)+'px';l1.style.left='';l2.style.right=''}
 else{
  yf=cl(Math.min(vw*.25,vh*.12),84,118);
  var h1p=cl(vw*.076,28,32);
  stage.style.setProperty('--h1',h1p+'px');stage.style.setProperty('--tw',(vw-2*padX)+'px');
  l1.style.left=padX+'px';l1.style.right='auto';l2.style.right=padX+'px';l2.style.left='auto';l2.style.maxWidth=(vw-2*padX)+'px';
  var l1Top=64+8,l1h=l1.offsetHeight,ym,youTop,need=Math.max(170,.45*vw),sp,it;
  l2h=l2.offsetHeight;l1.style.top=l1Top+'px';
  /* place the You glyph and the headline under it for the current glyph size yf */
  var pos=function(){ym=youMetrics(yf);youTop=l1Top+l1h+8-ym.capOff;you.style.fontSize=yf+'px';you.style.top=youTop+'px';l2Top=youTop+ym.baseOff+4;l2.style.top=l2Top+'px'};
  /* room left for the tree: from just under the headline (hub) to just above the bottom block (line) */
  var spn=function(){return bottom.getBoundingClientRect().top-cbox.getBoundingClientRect().top-26-(l2Top+l2h+6+22)};
  root.classList.remove('tight');pos();sp=spn();
  /* too little room: shrink the You glyph down to 64px, then put the two download buttons side by side */
  for(it=0;it<6&&sp<need;it++){
   if(yf>64){yf=Math.max(64,yf-(need-sp)/.72);pos()}
   else if(!root.classList.contains('tight'))root.classList.add('tight');
   else break;
   sp=spn();
  }
  stage.style.minHeight='';
  if(still){
   var dl0=vw/2+22+8;dam.style.left=dl0+'px';dam.style.width=(vw-dl0-16)+'px';
   var dh0=dam.offsetHeight,hy0=l2Top+l2h+6+22,lineMin=(hy0-22)+dh0+14+22+20+58,stNeed=lineMin+26+bottom.offsetHeight+10;
   if(stNeed>vh)stage.style.minHeight=stNeed+'px';
  }
 }
 var cr=cbox.getBoundingClientRect();
 cbRect={left:cr.left,top:cr.top,width:cr.width,height:cr.height};
 W=Math.round(cr.width);H=Math.round(cr.height);
 cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';
 if(still){cv.style.top=(cr.top+scrollY)+'px'}else cv.style.top='0';
 var cx=W/2,ye=you,r,base,gl_,bt,lineY,hy,hubR,dy,dr,pitch,i,k,yDesc=0;
 if(ph){var xm=D.createElement('canvas').getContext('2d');xm.font='800 '+yf+'px '+SANS;if('letterSpacing' in xm)xm.letterSpacing=(-.05*yf)+'px';yDesc=xm.measureText('You').actualBoundingBoxDescent||0}
 r=ye.getBoundingClientRect();
 gl_=glyph(ye,yf);base=gl_.base;
 L.glyph=gl_;L.youL=gl_.left;L.youW=gl_.w;
 var o=[0,0];
 {
  var capTop=gl_.top+ (base-gl_.asc-gl_.top)-6;
  if(desk){
   var h1s=cl(W*.036,30,56);stage.style.setProperty('--h1',h1s+'px');
   var tw=r.left-cbRect.left-40-48;stage.style.setProperty('--tw',tw+'px');
   l1.style.top=(capTop+cbRect.top)+'px';l1.style.right=(W-(r.left-cbRect.left-40))+'px';
   l2.style.top=(capTop+cbRect.top)+'px';l2.style.left=(r.right-cbRect.left+40)+'px';l2.style.maxWidth=(W-(r.right-cbRect.left+40)-48)+'px';
  }
  bt=bottom.getBoundingClientRect().top-cbRect.top;
  lineY=bt-(ph?26:64);
  var cw=ph?W-2*padX:Math.min(820,W-96),capY=lineY+(ph?64:80);
  [capA,capB,capD].forEach(function(e){e.style.left=((W-cw)/2)+'px';e.style.top=capY+'px';e.style.width=cw+'px';e.style.right='';e.style.bottom=''});
  capTopS=capY;L.capY=capY;
  L.shift=0;if(ph&&!still){var bTop=base-gl_.asc,bBot=capY+Math.max(capA.offsetHeight,capB.offsetHeight);L.shift=Math.max(0,(64+H)/2-(bTop+bBot)/2)}
  var avail=lineY-base;hubR=ph?22:Math.min(34,W*.025);dr=ph?22:Math.min(44,W*.031);pitch=ph?W*.2:Math.min(230,W*.16);
  var hx=cx;
  if(ph){hy=l2Top+l2h+6+hubR;dy=hy+(lineY-hy)*.58;if(still)dy=Math.max(dy,lineY-58)}else{hy=base+avail*.31;dy=base+avail*.68}
  L.hub=[hx,hy];L.hubR=hubR;L.deptR=dr;L.ringR=ph?10:20;L.decR=ph?14:26;
  L.dept=[];L.ring=[];L.br=[];L.drop=[];
  for(k=0;k<4;k++){var dx=cx+(k-1.5)*pitch;L.dept.push([dx,dy]);L.ring.push([dx,lineY]);
   var y0=hy+hubR*.5,y1=dy-dr,dd=y1-y0;L.br.push(cub([hx,y0],[hx,y0+dd*.6],[dx,y1-dd*.58],[dx,y1],40));
   L.drop.push(seg([dx,dy+dr],[dx,lineY-L.ringR]))}
  L.dec=[cx,lineY];
  L.l0x=-10;L.l0y=lineY;L.l1x=W+10;L.l1y=lineY;
  L.pile=[cx,base+30];L.prx=ph?54:82;L.pry=ph?20:34;L.dz=ph?[-50,27,-27,50]:[-110,60,-60,110];
  var mkBot=capY-18;L.ms=cl(Math.min((mkBot-78)/584,ph?(W-44)/560:99),ph?.25:.3,1.05);L.mcx=cx;L.mcy=(78+mkBot)/2;
  L.trunk=seg([cx,hy-hubR],[cx,base+8]);
  L.climb=seg([cx,hy],[cx,base+30]);
  L.cdrop=seg([cx,hy+hubR],[cx,lineY-L.decR]);
  SP.x=ph?22:88;SP.y0=72;SP.y1=H+10;
  // labels
  var ot=ph?0:cbRect.top;
  labC.style.right=(W-(hx-hubR-16-(ph?16:0)))+'px';labC.style.left='auto';labC.style.top=((ph?Math.min(hy-8,dy-dr-37):hy-8)+ot)+'px'; /* phone: lift the chief-of-staff label if the odd department labels would reach it */
  for(k=0;k<4;k++){
   if(ph){
    var dxk=L.dept[k][0];
    if(k%2===0){labD[k].style.left=(dxk+12)+'px';labD[k].style.right='auto';labD[k].style.top=(dy+dr+5)+'px'}
    else{labD[k].style.left='auto';labD[k].style.right=(W-(dxk-12))+'px';labD[k].style.top=(dy-dr-20)+'px'}
   }else{labD[k].style.left=(L.dept[k][0]+16)+'px';labD[k].style.right='auto';labD[k].style.top=(dy+dr+10)+'px'}
  }
  labR.style.width='200px';labR.style.fontSize=ph?'13px':'15px';labR.style.left=(cx-100)+'px';labR.style.textAlign='center';labR.style.top=(lineY+L.decR+(ph?6:10))+'px';
  if(ph){
   var dl=cx+hubR+8;dam.style.left=dl+'px';dam.style.top=(still?hy-hubR:base+yDesc+14)+'px';dam.style.width=(W-dl-16)+'px';
  }else{dam.style.left=(cx+112)+'px';dam.style.top=(base+12)+'px';dam.style.width=Math.min(330,W-cx-112-32)+'px'}
  dam.style.right='auto';dam.style.bottom='auto';
  L.gy=base-(ph?36:70);L.hy=hy+40;shNow=0;delete last.shd;glow.style.setProperty('--gx',cx+'px');glow.style.setProperty('--gy',L.gy+'px');glow.style.setProperty('--hx',cx+'px');glow.style.setProperty('--hy',L.hy+'px');
 }
 root.style.setProperty('--mkx',(SP.x-$('#rows').getBoundingClientRect().left)+'px');
 L.sp=[];L.fb=[];for(k=0;k<4;k++){L.sp.push(cat(rev(L.br[k]),L.cdrop));L.fb.push(L.br[k].L/(L.br[k].L+L.cdrop.L))}
 L.rel=cat(rev(L.climb),L.cdrop);
 L.spv=[];L.fbv=[];for(k=0;k<4;k++){L.spv.push(cat(rev(L.br[k]),L.climb));L.fbv.push(L.br[k].L/(L.br[k].L+L.climb.L))}
 VR=[];
 function vr(e,pad,h){var q=e.getBoundingClientRect();if(!q.width)return;VR.push({x0:q.left-cbRect.left-pad,y0:q.top-cbRect.top-pad,x1:q.right-cbRect.left+pad,y1:q.bottom-cbRect.top+pad,h:h,a:1})}
 function tr(e,z,pad,lo,hi,lab){var q=e.getBoundingClientRect();if(!q.width)return;var t={el:e,z:z,pad:pad,lo:lo,hi:hi,lab:lab,cx:q.left-cbRect.left+q.width/2,cy:q.top-cbRect.top+q.height/2,hw:q.width/2,hh:q.height/2,o:0,sc:1,vi:-1};if(pad>=0){t.vi=VR.length;VR.push({x0:0,y0:0,x1:0,y1:0,h:0,a:1})}TR.push(t)}
 vr(l1,ph?10:14,1);vr(l2,ph?10:14,1);vr(bottom,ph?10:14,1);vr(capA,ph?10:14,0);capVi=VR.length-1;capVy=[VR[capVi].y0,VR[capVi].y1];tr(dam,0,ph?8:16,1,ph?1:1.3,0);
 for(k=0;k<4;k++)tr(labD[k],L.dz[k],ph?(k%2?-1:0):6,1,1.5,1); /* phone: the odd labels sit on the incoming branch, so they keep only their own text halo and no veil (as labR) */tr(labC,0,ph?0:6,1,1.5,1);tr(labR,0,ph?-1:6,1,1.5,1);
 tr(you,0,-1,.2,4,0);TR[TR.length-1].ni=1;
 camFx=camAx=W/2;camFy=camAy=H/2;camBack=0;camX=camY=0;cY=1;sY=0;cP=1;sP=0;Fm=0;trackAll();
 _s=90210;build();
 initGL();
 rowCache();
}
/* ---------- GL ---------- */
var glp=null,glb=null,uRes=null,uDpr=null;
function initGL(){
 if(gl||ctx2){if(gl){gl.viewport(0,0,cv.width,cv.height)}return}
 try{gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'})}catch(e){gl=null}
 if(gl){
  var vs='attribute vec2 aP;attribute vec2 aS;attribute vec3 aC;uniform vec2 uR;uniform float uD;varying float vA;varying vec3 vC;void main(){gl_Position=vec4(aP.x/uR.x*2.-1.,1.-aP.y/uR.y*2.,0.,1.);gl_PointSize=aS.x*uD;vA=aS.y;vC=aC;}';
  var fs='precision mediump float;varying float vA;varying vec3 vC;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float a=vA*(1.-smoothstep(.25,1.,r));gl_FragColor=vec4(vC*a,a);}';
  function sh(t,s){var h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);return h}
  glp=gl.createProgram();gl.attachShader(glp,sh(gl.VERTEX_SHADER,vs));gl.attachShader(glp,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(glp);
  if(!gl.getProgramParameter(glp,gl.LINK_STATUS)){gl=null}
 }
 if(gl){
  gl.useProgram(glp);glb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,glb);
  var a=gl.getAttribLocation(glp,'aP'),b=gl.getAttribLocation(glp,'aS'),c=gl.getAttribLocation(glp,'aC');
  gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,28,0);
  gl.enableVertexAttribArray(b);gl.vertexAttribPointer(b,2,gl.FLOAT,false,28,8);
  gl.enableVertexAttribArray(c);gl.vertexAttribPointer(c,3,gl.FLOAT,false,28,16);
  uRes=gl.getUniformLocation(glp,'uR');uDpr=gl.getUniformLocation(glp,'uD');
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  try{var psr=gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE);maxPS=psr[1]||64}catch(e){maxPS=64}
 }else{
  ctx2=cv.getContext('2d');
 }
 if(gl)gl.viewport(0,0,cv.width,cv.height);
}
function render(){
 if(gl){
  gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.bindBuffer(gl.ARRAY_BUFFER,glb);gl.bufferData(gl.ARRAY_BUFFER,BUF,gl.DYNAMIC_DRAW);
  gl.uniform2f(uRes,W,H);gl.uniform1f(uDpr,dpr);gl.drawArrays(gl.POINTS,0,N);
 }else if(ctx2){
  ctx2.setTransform(dpr,0,0,dpr,0,0);ctx2.clearRect(0,0,W,H);
  for(var i=0;i<N;i+=(i<gS[0]?1:2)){var o=i*7,s=BUF[o+2];if(s<=.3||BUF[o+3]<=.02)continue;if(s>40){var rg=ctx2.createRadialGradient(BUF[o],BUF[o+1],0,BUF[o],BUF[o+1],s*.5),cc3=((BUF[o+4]*255)|0)+','+((BUF[o+5]*255)|0)+','+((BUF[o+6]*255)|0);rg.addColorStop(.25,'rgba('+cc3+','+Math.min(1,BUF[o+3]).toFixed(2)+')');rg.addColorStop(1,'rgba('+cc3+',0)');ctx2.fillStyle=rg;ctx2.fillRect(BUF[o]-s*.5,BUF[o+1]-s*.5,s,s);continue}ctx2.fillStyle='rgba('+((BUF[o+4]*255)|0)+','+((BUF[o+5]*255)|0)+','+((BUF[o+6]*255)|0)+','+Math.min(1,BUF[o+3]*1.2).toFixed(2)+')';ctx2.beginPath();ctx2.arc(BUF[o],BUF[o+1],s*.5,0,6.283);ctx2.fill()}
 }
}
/* ---------- simulation ---------- */
var o2=[0,0],F=900,sx=0,sy=0,ss=0,fogd=0;
var cY=1,sY=0,cP=1,sP=0;
/* chart plane point (x,y,z) -> screen. Camera = focus point (camFx,camFy) shown at anchor (camAx,camAy), dolly camBack, yaw/pitch. DOM labels use the same function. */
function proj(x,y,z){
 var X=x-camFx,Y=y-camFy,x1=X*cY+z*sY,z1=-X*sY+z*cY,y2=Y*cP-z1*sP,z2=Y*sP+z1*cP,dd=F-z2+camBack;
 if(dd<120){ss=0;return}
 ss=F/dd;fogd=dd-F;sx=camAx+x1*ss+camX*(1-ss);sy=camAy+y2*ss+camY*(1-ss);
}
/* text veils: particles fade near reading text. sk: skip the hero rects (formed chart stays intact under them) */
function veil(x,y,sk){var f=1,j,r,dx,dy,d,k;for(j=0;j<VR.length;j++){r=VR[j];if(r.h){if(sk)continue;k=hv}else k=r.a;if(k<.02)continue;dx=Math.max(r.x0-x,0,x-r.x1);dy=Math.max(r.y0-y,0,y-r.y1);d=Math.sqrt(dx*dx+dy*dy);if(d<VF){var q=d/VF;f*=1-k*(1-q*q*(3-2*q))}}return f}
function trackAll(){
 for(var a=0;a<TR.length;a++){var t=TR[a],cb=camBack;if(t.ni)camBack-=introBack;proj(t.cx,t.cy,t.z);camBack=cb;if(ss<=0)continue;
  var sc=cl(ss,t.lo,t.hi);t.sx=sx;t.sy=sy;t.sc=sc;
  t.el.style.translate=(sx-t.cx).toFixed(1)+'px '+(sy-t.cy).toFixed(1)+'px';t.el.style.scale=sc.toFixed(3);
  if(t.vi>=0){var r=VR[t.vi];r.x0=sx-t.hw*sc-t.pad;r.x1=sx+t.hw*sc+t.pad;r.y0=sy-t.hh*sc-t.pad;r.y1=sy+t.hh*sc+t.pad;r.a=(1-sm(0,.12,Fm))*(t.lab?(still?1:t.o):t.el===dam?damA:1)}}
}
function step(t){
 cY=Math.cos(yaw);sY=Math.sin(yaw);cP=Math.cos(pit);sP=Math.sin(pit);
 var al_gap=1,i,g,e,ee,tx,ty,tz,al,sz,cr,cg,cb,c0,c1,u,k,o=0,mu,ang,rad,v,z,dx,dy,fog,fi,cm,hasSp,spx,spy,mk;
 var breath=1+.06*Math.sin(t*1.35);
 var intro=1-sm(0,3.4,clk),yAu=sm(3.1,3.9,clkY)*(1-sm(.64,.72,p)),Fg=appear(cl(Fm,0,1)),MSZ=desk?4.8:4.2;
 for(i=0;i<N;i++){
  g=G[i];
  z=((NZ[i]+camZ+1500)%1850+1850)%1850-1500;
  e=0;al=.6;sz=2;c0=PAL[C0[i]];c1=c0;
  if(g===0){
   dx=NX[i]*W*1.4+Math.sin(t*.2+RA[i]*5)*14;dy=NY[i]*H*1.4+Math.cos(t*.17+RA[i]*3)*14;
   al=DA[C0[i]]*sm(-1500,-1250,z)*(1-sm(110,340,z))*(1-.55*mm);
   if(!desk)al*=.9;
   proj(dx,dy,z);
   if(ss<=0){BUF[o+2]=0;BUF[o+3]=0;o+=7;continue}
   fog=1-cl(fogd/1900,0,.8);al*=veil(sx,sy,0);
   BUF[o]=sx;BUF[o+1]=sy;BUF[o+2]=Math.max(1.1+.9*intro,sz*ss*1.25*(C0[i]===2?.8:1));BUF[o+3]=Math.min(1,al*fog*(1+1.2*intro));BUF[o+4]=c0[0]/255;BUF[o+5]=c0[1]/255;BUF[o+6]=c0[2]/255;o+=7;continue;
  }
  if(g===12){var hs=S*(1-(released?Rc:0))*(1-sm(0,.2,Fm));proj(L.pile[0],L.pile[1],-20);if(ss<=0){BUF[o+2]=0;BUF[o+3]=0;o+=7;continue}BUF[o]=sx;BUF[o+1]=sy;BUF[o+2]=(KU[i]===0?(desk?230:130):(desk?130:80))*breath*hs*ss;BUF[o+3]=.16*hs;BUF[o+4]=PAL[4][0]/255;BUF[o+5]=PAL[4][1]/255;BUF[o+6]=PAL[4][2]/255;o+=7;continue}
  if(g===13){ /* hub light: three stacked soft teal sprites under everything */
   proj(L.hub[0],L.hub[1],0);
   if(ss<=0||hubK<=0){BUF[o+2]=0;BUF[o+3]=0;o+=7;continue}
   var hk=KU[i];
   BUF[o]=sx;BUF[o+1]=sy;BUF[o+2]=Math.min([8.4,4.8,2.6][hk]*L.hubR*(1+.05*hubPv+.1*hubF)*ss,maxPS/dpr);
   BUF[o+3]=Math.min(.85,[.085,.15,.25][hk]*hubA*(1+1.2*hubF)*(desk?1:.85)*(1-.5*mm));
   BUF[o+4]=PAL[0][0]/255;BUF[o+5]=PAL[0][1]/255;BUF[o+6]=PAL[0][2]/255;o+=7;continue}
  if(g===14){ /* work units: in from a department, through the chief of staff, out to the commit line (teal) or up the trunk (violet) */
   var us=KU[i],nc=Math.floor(T/UTC),nn=((nc&1)===us)?nc:nc-1,ag=T-nn*UTC-U[i]*.11,uv=0;
   var uk=UORD[nn%8],uvio=(nn%3===2),ufb=uvio?L.fbv[uk]:L.fb[uk];
   uv=ag<UTA?ufb*ag/UTA:ufb+(1-ufb)*(ag-UTA)/(UTL-UTA); /* reaches the hub exactly UTA seconds after it leaves, whatever the department */
   if(still||hubK<=0||nn<0||ag<=0||ag>=UTL){BUF[o+2]=0;BUF[o+3]=0;o+=7;continue}
   samp(uvio?L.spv[uk]:L.sp[uk],uv,o2);
   tz=L.dz[uk]*(1-sm(0,ufb,uv));
   var um=uvio?sm(ufb-.02,ufb+.1,uv):0,tl=1-.3*U[i];
   proj(o2[0],o2[1],tz);if(ss<=0){BUF[o+2]=0;BUF[o+3]=0;o+=7;continue}
   BUF[o]=sx;BUF[o+1]=sy;BUF[o+2]=(desk?6:4.8)*tl*ss;BUF[o+3]=sm(0,.07,uv)*(1-sm(.9,1,uv))*tl*hubK*dis*(1-sm(0,.35,Fm))*veil(sx,sy,1);
   BUF[o+4]=lerp(PAL[0][0],PAL[4][0],um)/255;BUF[o+5]=lerp(PAL[0][1],PAL[4][1],um)/255;BUF[o+6]=lerp(PAL[0][2],PAL[4][2],um)/255;o+=7;continue}
  tx=TX[i];ty=TY[i];tz=TZ[i];
  c1=PAL[GC[g]];
  if(g===10){ /* stream: teal work in flight */
   k=KU[i];
   if(RC[i]>fl){BUF[o+2]=0;BUF[o+3]=0;o+=7;continue}
   v=(U[i]+t*.085+p*2.2)%1;samp(L.sp[k],v,o2);
   tx=o2[0]+(RB[i]-.5)*5;ty=o2[1]+(RA[i]/6.283-.5)*5;tz=TZ[i]+L.dz[k]*(1-sm(0,L.fb[k],v));
   al=.95*sm(0,.07,v)*(1-sm(.9,1,v))*dis*(1-sm(0,.35,Fm));sz=3.1;e=1;c0=c1;
  }else if(g===11){ /* the pile, then the decision ring */
   var o1=U[i],cc,c,spread,ox,oy;
   ox=Math.cos(RA[i])*RR[i]*L.prx;oy=Math.sin(RA[i])*RR[i]*L.pry;
   if(R<=0){
    cc=cl(S*1.65-o1*.65,0,1);c=move(cc);samp(L.climb,c,o2);
    spread=sm(.5,1,c);
    tx=o2[0]*(1-spread)+(L.pile[0]+ox*breath)*spread+(RB[i]-.5)*10*(1-spread);
    ty=o2[1]*(1-spread)+(L.pile[1]+oy*breath)*spread;
    al=sm(0,.1,cc)*.95;sz=3.1;e=1;c0=c1;
   }else{
    var rr=cl((R-o1*.4)/.6,0,1),wp=whip(rr);samp(L.rel,wp,o2);
    var offk=(1-sm(0,.25,wp));
    var dcx=lerp(lerp(L.dec[0],L.mcx,Fg),SP.x,mm),dcy=lerp(lerp(L.dec[1],L.mcy+221*L.ms,Fg),ringYs[4],mm);
    var rad2=lerp(lerp(L.decR,44*L.ms,Fg),L.decR,mm),jit=lerp(lerp(4,21*L.ms,Fg),4,mm);
    var sl=RC[i],slx=dcx+Math.cos(sl)*(rad2+(RB[i]-.5)*jit),sly=dcy+Math.sin(sl)*(rad2+(RB[i]-.5)*jit);
    var px=o2[0]+ox*offk,py=o2[1]+oy*offk,m2=sm(.74,1,wp);
    tx=lerp(px,slx,m2);ty=lerp(py,sly,m2);
    al=.95;sz=lerp(lerp(3.1,2.7,m2),MSZ,Fg*(1-mm));e=1;c0=PAL[4];c1=PAL[0];
    ee=Rc;cr=lerp(c0[0],c1[0],ee);cg=lerp(c0[1],c1[1],ee);cb=lerp(c0[2],c1[2],ee);
    proj(tx,ty,tz*(1-Fg));if(ss<=0){BUF[o+2]=0;BUF[o+3]=0;o+=7;continue}
    if(ph)al*=veil(sx,sy,1);
    BUF[o]=sx;BUF[o+1]=sy;BUF[o+2]=sz*ss;BUF[o+3]=al;BUF[o+4]=cr/255;BUF[o+5]=cg/255;BUF[o+6]=cb/255;o+=7;continue;
   }
  }else{
   var lineLayer=(g===1||g===2),cc2=g===9?clkY:clk;
   mk=MKc[i];fi=0;hasSp=false;mu=0;
   v=(cc2-(TS[g]+DL[i]*DSP[g]))/DUR[g];e=EA[g](v<0?0:v>1?1:v);
   if(!lineLayer)e*=mk?dis:Math.min(dis,1-sm(0,.55,Fm));
   if(g===1){u=U[i];mu=cl(mm*1.5-u*.5,0,1);mu=mu*mu*(3-2*mu);
    tx=L.l0x+u*(L.l1x-L.l0x)+(RB[i]-.5)*2.4;ty=L.l0y+u*(L.l1y-L.l0y)+(RA[i]/6.283-.5)*2.4;
    spx=SP.x+(RB[i]-.5)*2.4;spy=SP.y0+u*(SP.y1-SP.y0)+(RA[i]/6.283-.5)*2.4;hasSp=true}
   else if(g===2){k=KU[i];mu=cl(mm*1.4-k*.1,0,1);mu=mu*mu*(3-2*mu);
    tx=L.ring[k][0]+Math.cos(RA[i])*RR[i];ty=L.ring[k][1]+Math.sin(RA[i])*RR[i];
    spx=SP.x+Math.cos(RA[i])*RR[i];spy=ringYs[k]+Math.sin(RA[i])*RR[i];hasSp=true}
   else if(g===3||g===6){
    var cen=g===3?L.dept[KU[i]]:L.hub;
    ang=RA[i]+t*(.12+RB[i]*.22)*((KU[i]&1)||g===6?1:-1);rad=RR[i]*(1+.04*Math.sin(t*.9+RA[i]*3))*(g===6?1+.1*hubPv+.2*hubF:1);
    tx=cen[0]+Math.cos(ang)*rad;ty=cen[1]+Math.sin(ang)*rad;}
   else if(g===9){var rj=yAu*(desk?1.2+RB[i]*5.5:2.5+RB[i]*10);tx+=Math.cos(RA[i]*3+t*.35)*rj;ty+=Math.sin(RA[i]*2+t*.3)*rj;}
   if(mk&&Fm>0){ /* finale: ride a curve onto the logo mark, top first */
    fi=appear(cl(Fm*1.5-(cl((MY[i]-L.mcy)/(584*L.ms)+.5,0,1)*.3+RB[i]*.2),0,1));
    var cu=Math.sin(Math.PI*fi)*(60+RB[i]*70);
    tx=lerp(tx,MX[i],fi)+Math.cos(RA[i]*7)*cu;ty=lerp(ty,MY[i],fi)+Math.sin(RA[i]*5)*cu;tz=lerp(tz,MZ[i],fi);
    if(fi>.98){var sh=1-mm;tx+=Math.sin(t*.9+RA[i]*3)*.8*sh;ty+=Math.cos(t*.8+RA[i]*2)*.8*sh}
   }
   if(hasSp&&mu>0){tx=lerp(tx,spx,mu);ty=lerp(ty,spy,mu)}
   ee=cl(e,0,1);
   if(e<1){
    dx=NX[i]*W*1.4+Math.sin(t*.2+RA[i]*5)*14;dy=NY[i]*H*1.4+Math.cos(t*.17+RA[i]*3)*14;
    var cu2=Math.sin(Math.PI*e)*(e<0?0:1)*110,cax=Math.cos(RA[i]*7),cay=Math.sin(RA[i]*5);
    tx=lerp(dx,tx,e)+cax*cu2;ty=lerp(dy,ty,e)+cay*cu2;tz=lerp(z,tz,e);
    al=lerp(.55,GA[g],ee);sz=lerp(2,GS[g],ee);
    cr=lerp(c0[0],c1[0],ee);cg=lerp(c0[1],c1[1],ee);cb=lerp(c0[2],c1[2],ee);
   }else{al=GA[g];sz=GS[g];cr=c1[0];cg=c1[1];cb=c1[2]}
   if(g===9)al*=lerp(1,desk?.42:.7,yAu);
   if(g===6){sz*=1.2+.25*hubPv+.45*hubF;al=Math.min(1,al*(1+.12*hubF))}
   if(fi>0){cm=PAL[mk-1];cr=lerp(cr,cm[0],fi);cg=lerp(cg,cm[1],fi);cb=lerp(cb,cm[2],fi);sz=lerp(sz,mk===4?MSZ*1.3:MSZ,fi);al=lerp(al,1,fi*.5)}
   proj(tx,ty,tz);if(ss<=0){BUF[o+2]=0;BUF[o+3]=0;o+=7;continue}
   fog=1-cl(fogd/1900,0,.8);al*=veil(sx,sy,e>=.98&&!(ph&&g===7));
   if(g===1){var gp=1-RR[i]*(1-Math.max(mu,fi));al*=gp}
   BUF[o]=sx;BUF[o+1]=sy;BUF[o+2]=Math.max(1.1,sz*ss);BUF[o+3]=al*fog*(e<=0?.9:1);BUF[o+4]=cr/255;BUF[o+5]=cg/255;BUF[o+6]=cb/255;o+=7;continue;
  }
  proj(tx,ty,tz);if(ss<=0){BUF[o+2]=0;BUF[o+3]=0;o+=7;continue}
  if(g===10)al*=veil(sx,sy,1);
  BUF[o]=sx;BUF[o+1]=sy;BUF[o+2]=sz*ss;BUF[o+3]=al;BUF[o+4]=c0[0]/255;BUF[o+5]=c0[1]/255;BUF[o+6]=c0[2]/255;o+=7;
 }
}
/* ---------- decode text ---------- */
var GLY='01{}<>/_=+#%&*~^|:;';
function mkDec(el,gc,fast){
 var txt=el.textContent;el.textContent='';
 var sr=D.createElement('span');sr.className='sr';sr.textContent=txt;
 var dv=D.createElement('span');dv.className='dv';dv.setAttribute('aria-hidden','true');
 var cs=[];
 txt.split(' ').forEach(function(w,wi,arr){var ws=D.createElement('span');ws.className='w';for(var i=0;i<w.length;i++){var c=D.createElement('i');c.className='c s';c.textContent=w[i];c.setAttribute('data-g',GLY[(Math.random()*GLY.length)|0]);ws.appendChild(c);cs.push(c)}dv.appendChild(ws);if(wi<arr.length-1)dv.appendChild(D.createTextNode(' '))});
 el.appendChild(sr);el.appendChild(dv);if(gc)el.style.setProperty('--gc',gc);
 var sch=null;
 if(fast){ /* hero: about 70% of the letters are right from frame 1, the rest settle within 450 ms */
  sch=[];cs.forEach(function(c,j){if((j*37+11)%10<7){c.classList.remove('s');c.removeAttribute('data-g');sch.push(0)}else sch.push(80+((j*53)%11)/10*250)});
 }
 return{el:el,cs:cs,t0:-1,dur:1000,fin:false,sch:sch};
}
var decs=[];
function startDec(d,delay,dur){if(!d||d.t0>=0)return;d.t0=performance.now()+(delay||0);d.dur=dur||(d.cs.length*55+250)}
function tickDec(now){
 var nz=(now/80)|0;
 for(var a=0;a<decs.length;a++){var d=decs[a];if(d.fin)continue;
  var el=d.t0<0?-1:now-d.t0,per=d.dur/d.cs.length,allDone=true;
  for(var j=0;j<d.cs.length;j++){var c=d.cs[j];
   if(el>=(d.sch?d.sch[j]:j*per+120)){if(c.classList.contains('s')){c.classList.remove('s');c.removeAttribute('data-g')}}
   else{allDone=false;if(d._nz!==nz)c.setAttribute('data-g',GLY[(Math.random()*GLY.length)|0])}}
  d._nz=nz;if(allDone&&el>=0){d.fin=true;}}
}
function finishDec(d){d.fin=true;d.t0=0;d.cs.forEach(function(c){c.classList.remove('s');c.removeAttribute('data-g')})}
/* ---------- rows ---------- */
var rowY=[];
function rowCache(){}
function readRows(){
 var h=H,k;
 for(k=0;k<5;k++){var r=rowEls[k].getBoundingClientRect();var ry=r.top+16-cbRect.top*0;var q=h-44-(4-k)*52;rowY[k]=Math.min(ry,q)}
}
/* ---------- progress / dom ---------- */
function win(a,b,c,d){return sm(a,b,p)*(1-sm(c,d,p))}
var last={};
function setS(el,key,op,vis){var v=op.toFixed(3);if(last[key]!==v){last[key]=v;el.style.opacity=v;if(vis!==undefined)el.style.visibility=vis?'visible':'hidden'}}
function release(now){if(released)return;released=true;relT0=now;if(still){R=1;Rc=1;S=1}dam.classList.add('is-done')}
function ui(){
 var tag=desk;
 // hero fade
 hv=still?1:1-sm(.06,.13,p);
 if(!still){
  var hy=(1-hv)*-18;
  [l1,l2].forEach(function(e,ii){setS(e,'h'+ii,hv)});setS(bottom,'hb',hv,hv>.01);
  bottom.style.transform='translateX(-50%) translateY('+(-hy*-1).toFixed(1)+'px)';
  var cp=desk?1:0;
 }
 // captions
 if(!still){
  var wa=win(.13,.17,.27,.31),wb=win(.33,.38,.47,.51),wd=win(.79,.83,.95,.99),wdam=win(.3,.35,.66,.70);
  var ps=function(e,key,w,d){setS(e,key,w,w>.01);e.style.pointerEvents=w>.5?'auto':'none';if(w>.2&&d.t0<0&&d)startDec(d,0)};
  ps(capA,'ca',wa,capA._d);ps(capB,'cb',wb,capB._d);ps(capD,'cd',wd,capD._d);
  damA=wdam;if(capVi>=0&&!VR[capVi].h)VR[capVi].a=wa;
  setS(dam,'dam',wdam);dam.style.pointerEvents=wdam>.6?'auto':'none';
  if(wdam>.3&&dam._d.t0<0)startDec(dam._d,100,900);
  labR.classList.toggle('on',released&&R>.92&&Fm<.02);
 }
 // labels
 var lbOn=clk>1.7&&p<.66;
 if(lbOn!==last.lbOn){last.lbOn=lbOn;labD.forEach(function(e,k){e.classList.toggle('on',lbOn);if(lbOn&&decsMap[k])startDec(decsMap[k],k*160,520)});labC.classList.toggle('on',lbOn)}
 if(released&&still)labR.classList.add('on');
 // you takeover
 if(!still){setS(you,'you',(sm(3.0,3.6,clkY)*(1-sm(.12,.2,p)*(1-sm(.30,.38,p))))*(1-sm(.64,.72,p)))
  /* chart-bound labels: ease opacity, hide when the camera pushes them under the caption or off the stage */
  for(var a=0;a<TR.length;a++){var t=TR[a];if(!t.lab||!(t.sy>0))continue;
   var vis=sm(capTopS-4,capTopS-44,t.sy+t.hh*t.sc)*sm(66,100,t.sy-t.hh*t.sc)*sm(0,24,t.sx-t.hw*t.sc)*sm(0,24,W-t.sx-t.hw*t.sc),tg=t.el.classList.contains('on')?vis:0;
   t.o+=(tg-t.o)*(1-Math.exp(-dtG*8));t.el.style.opacity=t.o<.004?'0':t.o.toFixed(3)}
 }
 // glow
 glow.style.setProperty('--ga',(.16+.1*S*(1-(released?Rc:0))).toFixed(3));
 glow.style.setProperty('--go',(1-mm).toFixed(3));
}
var decsMap=[],dtG=.016;
function mixK(a,b,t){var o=[],i;for(i=0;i<6;i++)o.push(lerp(a[i],b[i],t));return o}
/* camera path: [zoom, focus x, focus y, anchor x, anchor y, yaw]. Desktop: push in on the chief of staff, climb the trunk to the pile, pull back for the finale. Phone: same path, shallower. */
function pose(){
 var cx=W/2,cy=H/2,hub=L.hub,pl=L.pile,K=[1,cx,cy,cx,cy,0],i;
 if(!still){
  var P0=[1,hub[0],hub[1],hub[0],hub[1],0],P1=[1,pl[0],pl[1],pl[0],pl[1],0];
  var A=desk?[1.5,hub[0],hub[1],cx,H*.31,.13]:[1.16,hub[0],hub[1],cx,hub[1],.13];
  var B=desk?[1.38,pl[0],pl[1],cx,H*.44,-.07]:[1,pl[0],pl[1],cx,pl[1],-.07];
  var B2=desk?[1.3,pl[0],pl[1],cx,H*.45,.03]:[1,pl[0],pl[1],cx,pl[1],.03];
  K=mixK(P0,A,move(cl((p-.08)/.18,0,1)));
  K=mixK(K,B,move(cl((p-.26)/.14,0,1)));
  K=mixK(K,B2,sm(.40,.52,p));
  K=mixK(K,P1,Math.max(move(cl((p-.52)/.14,0,1)),released?move(R):0));
  K[0]*=1-(desk?.2:.08)*Math.sin(Math.PI*sm(.64,.80,p));
  if(ph&&L.shift)K[4]+=L.shift*sm(.10,.15,p)*(1-mm);
 }
 introBack=still?0:(desk?680:300)*(1-sm(0,3.2,clk));
 camBack=F/K[0]-F+introBack;
 camFx=K[1];camFy=K[2];camAx=K[3];camAy=K[4];
 if(ph&&!still){var sh=L.shift?L.shift*sm(.10,.15,p)*(1-mm):0;if(Math.abs(sh-shNow)>.05||shNow===0&&sh===0&&last.shd===undefined){shNow=sh;last.shd=1;[capA,capB,capD].forEach(function(e){e.style.translate='0 '+sh.toFixed(1)+'px'});capTopS=L.capY+sh;if(capVi>=0){VR[capVi].y0=capVy[0]+sh;VR[capVi].y1=capVy[1]+sh}glow.style.setProperty('--gy',(L.gy+sh)+'px');glow.style.setProperty('--hy',(L.hy+sh)+'px')}}
 var ib=still?0:Math.pow(1-sm(0,3.4,clk),2);
 yaw=(desk?mx*.105*(1-.6*Fm):0)+K[5]+(still?0:Math.sin(T*.15)*.006)+ib*.34;
 pit=desk?-my*.06+ib*.12:0;
 camX=desk?mx*38:0;camY=desk?my*24:0;
 cY=Math.cos(yaw);sY=Math.sin(yaw);cP=Math.cos(pit);sP=Math.sin(pit);
}
function frameState(now,dt){
 T+=dt;dtG=dt;
 // scroll
 var r=scene.getBoundingClientRect(),dist=scene.offsetHeight-innerHeight;
 p=still?.46:cl(-r.top/Math.max(1,dist),0,1);
 if(still){clk=99;clkY=99}
 else{
  clk=T;clkY=T;
 }
 mm=still?0:sm(.92,.99,p);dis=1-(still?0:sm(.92,.97,p));
 fl=still?.7:Math.max(.5*sm(2.4,3.6,clk),sm(.06,.2,p))*1;
 if(!still)fl=Math.max(fl,.55*sm(2.4,3.6,clkY));
 S=still?1:sm(.3,.43,p);
 if(!released&&!still&&p>.5)release(now);
 landed=0;if(released&&!still){var el=(now-relT0)/1000;R=cl(el/2.6,0,1);Rc=cl((el-2.6)/1.4,0,1);landed=cl((el-2)/.8,0,1)}
 if(still&&released){R=1;Rc=1}
 Fm=still?0:sm(.68,.80,p)*landed;
 // camera
 if(still){hubK=1;hubA=1.5;hubF=0;hubPv=0}
 else{ /* heartbeat: 1.8 s cycle in the intro, calming to 2.4 s and a lower amplitude; off when the pinned scene ends */
  var calm=sm(3.4,10,T);hubPh+=dt*6.2832/lerp(1.8,2.4,calm);
  hubK=sm(1.9,2.8,clk)*(1-sm(0,.5,Fm))*(1-sm(.9,.97,p));
  hubPv=(.5-.5*Math.cos(hubPh))*hubK;
  hubA=1+lerp(.3,.15,calm)*(2*(.5-.5*Math.cos(hubPh))-1)*hubK;
  /* flare: a unit reaches the hub; raised cosine over 1 s (rise and fall 0.5 s each), one unit per 1.8 s so never above 0.6 per second */
  hubF=0;var nc0=Math.floor(T/UTC),mq,ui0,ta,tau;
  for(mq=nc0-2;mq<=nc0;mq++){if(mq<0)continue;ta=mq*UTC+UTA-.4;tau=(T-ta)/1;if(tau>0&&tau<1)hubF=Math.max(hubF,.5-.5*Math.cos(6.2832*tau))}
  hubF*=hubK;
 }
 camZ=still?0:(T*26+p*2400);
 if(!still){mx+=(tmx-mx)*.06;my+=(tmy-my)*.06}
 pose();
 // rows
 if(mm>0.001||true){readRows();for(var k=0;k<5;k++)ringYs[k]=ringYs[k]?ringYs[k]+(rowY[k]-ringYs[k])*.2:rowY[k]}
}
/* ---------- loop ---------- */
var raf=0,lastT=0,running=false,lastSY=-1,skipN=0,foot=$('footer'),clipPrev=['',''];
/* the fixed layers end at the footer's top edge, so a rubber-band overscroll below the footer shows only the page colour (iOS does not paint the footer's own shadow or background outside the document) */
function clipFx(){if(still)return;var ft=foot.getBoundingClientRect().top;[cv,glow].forEach(function(e,i){var c=ft<innerHeight?'inset(0 0 '+Math.max(0,e.getBoundingClientRect().bottom-ft).toFixed(1)+'px 0)':'';if(c!==clipPrev[i]){clipPrev[i]=c;e.style.clipPath=c}})}
function loop(now){
 if(D.hidden){running=false;raf=0;return}
 raf=requestAnimationFrame(loop);
 clipFx();
 /* past the pinned scene and not scrolling: render at a quarter rate */
 if(p>=.999&&scrollY===lastSY&&T>6&&(++skipN%4))return;
 lastSY=scrollY;
 var dt=Math.min(.05,(now-lastT)/1000||0.016);lastT=now;
 frameState(now,dt);if(!still)trackAll();ui();tickDec(now);step(T);render();
}
function start(){if(running)return;running=true;lastT=performance.now();raf=requestAnimationFrame(loop)}
D.addEventListener('visibilitychange',function(){if(!D.hidden)start()});
/* ---------- init ---------- */
function init(){
 layout();
 if(!gl&&!ctx2){root.classList.remove('js');return}
 if(!still)root.classList.add('live');
 // re-measure after live class changes layout
 if(!still){layout()}
 // decode setup (desktop hero + labels + captions)
 if(!still){
  {l1._d=mkDec(l1,0,1);l2._d=mkDec(l2,0,1);decs.push(l1._d,l2._d);startDec(l1._d,0,500);startDec(l2._d,0,500)}
  capA._d=mkDec(capA.querySelector('h2'));capB._d=mkDec(capB.querySelector('h2'));capD._d=mkDec(capD.querySelector('h2'));
  dam._d=mkDec(dam.querySelector('.tag'));
  decs.push(capA._d,capB._d,capD._d,dam._d);
  labD.forEach(function(e,k){decsMap[k]=mkDec(e);decs.push(decsMap[k])});
 }
 if(still){
  frameState(performance.now(),0);ui();step(0);render();
  labC.classList.add('on');labD.forEach(function(e){e.classList.add('on')});
 }else{
  start();
 }
 addEventListener('scroll',clipFx,{passive:true});
 okb.addEventListener('click',function(){release(performance.now());if(still){frameState(performance.now(),0);step(0);render();labR.classList.add('on')}});
 okb.addEventListener('focus',function(){if(still||p>.34)return;var top=scene.getBoundingClientRect().top+scrollY,dist=scene.offsetHeight-innerHeight;scrollTo(0,top+dist*.45)});
 addEventListener('pointermove',function(ev){if(ev.pointerType==='touch')return;tmx=(ev.clientX/innerWidth-.5)*2;tmy=(ev.clientY/innerHeight-.5)*2},{passive:true});
 var rt=0;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){layout();if(still){frameState(performance.now(),0);ui();step(0);render()}},150)});
}
init();
/* ---------- built-with charts: each node is a small cloud of dots in the scene's own style; static, with a one-time gentle gather on first view ---------- */
(function(){
 var NS='http://www.w3.org/2000/svg',svgs=$$('.org'),seed=7;
 function r2(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 svgs.forEach(function(sv){
  var nodes=[].slice.call(sv.querySelectorAll('[data-n]')),g=D.createElementNS(NS,'g');
  nodes.forEach(function(nd,ni){
   var cx=+nd.getAttribute('cx'),cy=+nd.getAttribute('cy'),R=+nd.getAttribute('r'),n=+nd.getAttribute('data-n'),col=nd.classList.contains('nv')?'#A78BFA':'#2DD4BF',j;
   for(j=0;j<n;j++){var a=r2()*6.283,rr=R*(1.05+Math.sqrt(r2())*1.5),c=D.createElementNS(NS,'circle');
    c.setAttribute('class','d');c.setAttribute('cx',(cx+Math.cos(a)*rr).toFixed(1));c.setAttribute('cy',(cy+Math.sin(a)*rr).toFixed(1));c.setAttribute('r',(.8+r2()*1.1).toFixed(1));c.setAttribute('fill',col);c.setAttribute('fill-opacity',(.45+r2()*.5).toFixed(2));
    c.style.setProperty('--dx',((r2()-.5)*36).toFixed(0)+'px');c.style.setProperty('--dy',((r2()-.5)*36).toFixed(0)+'px');c.style.transitionDelay=(ni*.05+r2()*.25).toFixed(2)+'s';g.appendChild(c)}
  });
  sv.insertBefore(g,sv.firstChild);
  if(!still&&'IntersectionObserver' in window){sv.classList.add('pre');var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){sv.classList.remove('pre');io.disconnect()}})},{threshold:.4});io.observe(sv)}
 });
})();
/* ---------- in-page anchors: hand-written eased scroll (no library, no wheel smoothing). The scene reads scrollY every frame, so the camera and particles pass through every state on the way. ---------- */
(function(){
 var HDR=64,GAP=32,anim=0;
 function absTop(e){return e.getBoundingClientRect().top+scrollY}
 function maxY(){return Math.max(0,D.documentElement.scrollHeight-innerHeight)}
 function headingOf(t){
  if(t===dam)return dam.classList.contains('is-done')?dam.querySelector('.done b'):dam.querySelector('.tag');
  if(/^H[1-6]$/.test(t.tagName)||t.id==='get-plugin'||t===$('#top'))return t;
  return t.querySelector('h1,h2,h3')||t;
 }
 function dest(t){
  if(t===$('#top'))return 0;
  if(t.id==='how'&&!still){return absTop(scene)+(scene.offsetHeight-innerHeight)*.22}
  if(t===dam&&!still){var st=absTop(scene),dist=scene.offsetHeight-innerHeight;return st+dist*.45}
  var h=headingOf(t);return cl(absTop(h)-HDR-GAP,0,maxY());
 }
 function stop(){if(anim){cancelAnimationFrame(anim);anim=0}}
 function finish(t,hash,push){
  if(push&&location.hash!==hash)history.pushState(null,'',hash);
  var h=headingOf(t);if(!h.hasAttribute('tabindex'))h.setAttribute('tabindex','-1');
  h.focus({preventScroll:true});
 }
 function go(t,hash){
  stop();var y0=scrollY,y1=dest(t),d=Math.abs(y1-y0);
  if(still||d<2){scrollTo(0,y1);finish(t,hash,true);return}
  var dur=800+400*cl(d/5000,0,1),ez=d>3200?whip:move,t0=0;
  function tick(now){
   if(!t0)t0=now;var k=cl((now-t0)/dur,0,1);
   scrollTo(0,y0+(y1-y0)*ez(k));
   if(k<1)anim=requestAnimationFrame(tick);else{anim=0;finish(t,hash,true)}
  }
  anim=requestAnimationFrame(tick);
 }
 /* the user takes over: stop at once, no hash or focus change */
 ['wheel','touchstart','keydown','mousedown'].forEach(function(ev){addEventListener(ev,stop,{passive:true})});
 D.addEventListener('click',function(ev){
  if(ev.defaultPrevented||ev.button||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
  var a=ev.target.closest&&ev.target.closest('a[href^="#"]');if(!a)return;
  var hash=a.getAttribute('href'),t=hash.length>1&&D.getElementById(hash.slice(1));
  if(!t)return;ev.preventDefault();go(t,hash);
 });
})();
})();
