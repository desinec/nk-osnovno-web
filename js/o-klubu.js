/* Skripta samo za stranicu O klubu. Cijela stranica je jedna pozornica:
   1. zastor se otvori i lopta se dokotrlja na teren,
   2. skrolanjem lopta vodi do knjige (L ide od 0 do 1), a kad je dotakne, upale se reflektori,
   3. daljnje skrolanje okreće stranice (S je korak knjige), a lopta se kotrlja po crti na dnu.
   Tko u sustavu ima isključene animacije ili vrlo nizak ekran, vidi mirnu stranicu bez klase "live". */
(function(){
"use strict";
var tale=document.getElementById("prica");
if(!tale)return;

/* godine kluba računaju se same (od 1950.) */
var years=String(new Date().getFullYear()-1950),nums=[].slice.call(tale.querySelectorAll(".num"));
nums.forEach(function(n){if(n.dataset.n==="years"){n.dataset.n=years;n.textContent=years}});

if(matchMedia("(prefers-reduced-motion: reduce)").matches||innerHeight<600)return;
document.body.classList.add("live");

/* naziv poglavlja za svaki položaj knjige (0 = zatvorena, zadnji = zatvorena s druge strane) */
var CHAP=["Naša priča","Naša priča","Klub danas","Klub u brojkama","Važni trenuci","Važni trenuci","Važni trenuci","Naše vrijednosti","Postani dio naše priče","Priča se nastavlja"];

function $(s){return tale.querySelector(s)}
function clamp(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,p){return a+(b-a)*p}
function ss(v,a,b){var p=clamp((v-a)/(b-a),0,1);return p*p*(3-2*p)}

var stage=$(".tale-stage"),book=$(".book"),leaves=[].slice.call(tale.querySelectorAll(".leaf")),ribbon=$(".ribbon"),btn=tale.querySelectorAll(".turn button"),
 chap=$("#chap"),trk=$(".trk"),head=$(".ok-head"),drapes=$(".drapes"),field=$(".field"),fc=field.getContext("2d"),ballEl=$(".ball"),bc=ballEl.getContext("2d"),N=leaves.length;
var shadow=document.createElement("i");shadow.className="book-shadow";book.insertBefore(shadow,book.firstChild);

/* koraci: f = koliko je listova okrenuto, x = pomak knjige (u širinama stranice), y = pomak (u visinama), s = veličina.
   Na mobitelu je vidljiva jedna stranica, pa knjiga klizi s lijeve na desnu. */
var WIDE=[{f:0,x:-.5,y:.015,s:.91}],NARROW=[{f:0,x:-.455,y:.01,s:.87}],i;
for(i=1;i<N;i++){WIDE.push({f:i,x:0,y:0,s:1});NARROW.push({f:i,x:.5,y:0,s:1},{f:i,x:-.5,y:0,s:1})}
WIDE.push({f:N,x:.5,y:.015,s:.91});NARROW.push({f:N,x:.455,y:.01,s:.87});

var TH=27,      /* debljina polovice knjige (kao --th u css-u) */
 FAR=8,         /* koliko je knjiga daleko na početku */
 BR=100;        /* veličina platna lopte u css-u */
var K,M,small,pw,ph,W,H,DPR,hor,base,G,R,trkX,trkY,trkW,back,edges,total;
var S=0,V=0,goal=0,want=0,L=0,Lt=0,E=0,opened=false,lit=false,litAt=0,first=true,seen=true,raf=0,last=0,shown=-1,dirty=true;

function size(){small=innerWidth<=760;K=small?NARROW:WIDE;M=K.length-1;tale.style.setProperty("--steps",M+1);
 pw=leaves[0].offsetWidth;ph=leaves[0].offsetHeight;W=stage.clientWidth;H=stage.clientHeight;DPR=Math.min(1.5,devicePixelRatio||1);
 field.width=W*DPR;field.height=H*DPR;var bd=Math.min(2.5,(devicePixelRatio||1)*1.2);ballEl.width=ballEl.height=BR*bd;bc.setTransform(bd,0,0,bd,0,0);
 hor=H*.55;base=H/2-33+ph*(K[0].y+K[0].s/2);G=base-hor;R=small?19:27;
 var a=trk.getBoundingClientRect(),b=stage.getBoundingClientRect();trkX=a.left-b.left;trkW=a.width;trkY=a.bottom-b.top-11;
 /* zadnja stranica s gumbima ostaje otvorena malo dulje */
 edges=[0];total=0;for(var k=0;k<=M;k++){total+=k===M-1?1.7:1;edges.push(total)}
 backdrop();goal=clamp(goal,0,M);S=clamp(S,0,M);dirty=true}

/* nebo i tribine: nacrtaju se jednom */
function backdrop(){back=document.createElement("canvas");back.width=W*DPR;back.height=Math.ceil(hor*DPR);var c=back.getContext("2d");c.scale(DPR,DPR);
 var g=c.createLinearGradient(0,0,0,hor);g.addColorStop(0,"#1d4f86");g.addColorStop(1,"#4d90ce");c.fillStyle=g;c.fillRect(0,0,W,hor);
 var t=H*.13,y=hor-t,rows=6,q=small?9:13,r,x;c.fillStyle="#1b4576";c.fillRect(0,y,W,t);c.fillStyle="#143764";c.fillRect(0,y-6,W,6);
 for(r=0;r<rows;r++)for(x=(r%2)*q/2;x<W;x+=q){var h=(Math.sin(x*12.9+r*78.2)*43758.5)%1;h=h<0?-h:h;c.fillStyle=h<.16?"#ff4f5e":h<.42?"#e6eef6":h<.75?"#5b9bd8":"#275f99";c.globalAlpha=.75;c.fillRect(x,y+5+r*(t-14)/rows,q*.5,(t-14)/rows*.62)}
 c.globalAlpha=1;c.fillStyle="#f4ebda";c.fillRect(0,hor-7,W,7)}

/* --- teren u perspektivi: x u širinama stranice, z od kamere prema tribinama; knjiga stoji na z = FAR --- */
function dist(){return Math.pow(FAR,1-ss(L,0,1))}
function pt(x,z,cam){var d=Math.max(.5,z-cam);return[W/2+x*pw/d,hor+G/d]}
function poly(P,cam){fc.beginPath();P.forEach(function(p,i){var q=pt(p[0],p[1],cam);if(i)fc.lineTo(q[0],q[1]);else fc.moveTo(q[0],q[1])});fc.stroke()}
/* put lopte za zadani L */
function path(l){var cam=FAR-Math.pow(FAR,1-ss(l,0,1)),end=-K[0].s/2-(R+3)/pw;return{x:end*ss(l,.5,1)+.34*Math.sin(l*Math.PI*2)*(1-l),z:cam+lerp(.84,1,ss(l,.4,1))+.75*Math.sin(Math.PI*l)}}
var ring=[],a;for(a=0;a<=40;a++)ring.push([Math.cos(a*Math.PI/20),Math.sin(a*Math.PI/20)]);
function drawField(){var cam=FAR-dist(),z,y1,y2,g;fc.setTransform(DPR,0,0,DPR,0,0);fc.drawImage(back,0,0,W,Math.ceil(hor));
 g=fc.createLinearGradient(0,hor,0,H);g.addColorStop(0,"#3673b1");g.addColorStop(.5,"#3a7fc1");g.addColorStop(1,"#2f6fae");fc.fillStyle=g;fc.fillRect(0,hor,W,H-hor);
 fc.fillStyle="rgba(9,34,72,.13)";for(z=Math.floor(cam/1.4)*1.4;z<cam+16;z+=1.4){y1=pt(0,z,cam)[1];y2=pt(0,z+.7,cam)[1];if(z-cam<.5)y1=H;fc.fillRect(0,y2,W,y1-y2)}
 fc.strokeStyle="rgba(255,255,255,.62)";fc.lineWidth=small?2:3;fc.lineJoin="round";
 poly([[-3,cam],[-3,FAR+7],[3,FAR+7],[3,cam]],cam);
 poly([[-3,FAR],[3,FAR]],cam);poly(ring.map(function(p){return[p[0]*1.25,FAR+p[1]*.42]}),cam);
 poly([[-1.5,0],[-1.5,2.3],[1.5,2.3],[1.5,0]],cam);poly([[-3,.2],[3,.2]],cam);
 poly(ring.slice(0,21).map(function(p){return[p[0]*.6,2.3+p[1]*.42]}),cam);
 /* trag kredom iza lopte */
 if(L>.002){var P=[],s;for(s=0;s<=40;s++){var q=path(L*s/40);if(q.z-cam>.5)P.push([q.x,q.z])}fc.strokeStyle="rgba(255,255,255,.9)";fc.lineWidth=small?2.5:3.5;fc.setLineDash([12,10]);if(P.length>1)poly(P,cam);fc.setLineDash([])}}

/* --- lopta: prava kugla s peterokutima koja se okreće kako se kotrlja --- */
var F=(1+Math.sqrt(5))/2,ico=[],pents=[],seams=[],rot=[1,0,0,0,1,0,0,0,1];
[-1,1].forEach(function(s){[-F,F].forEach(function(t){ico.push([0,s,t],[s,t,0],[t,0,s])})});
function unit(v){var m=Math.hypot(v[0],v[1],v[2]);return[v[0]/m,v[1]/m,v[2]/m]}
function mixv(a,b,p){return unit([lerp(a[0],b[0],p),lerp(a[1],b[1],p),lerp(a[2],b[2],p)])}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
ico.forEach(function(v,i){var nb=ico.filter(function(w){var d=Math.hypot(v[0]-w[0],v[1]-w[1],v[2]-w[2]);return d>.1&&d<2.1}),n=unit(v),u=unit(cross(n,[.31,.52,.79])),t=cross(n,u);
 var c=nb.map(function(w){return mixv(v,w,.34)});c.sort(function(a,b){return Math.atan2(dot(a,t),dot(a,u))-Math.atan2(dot(b,t),dot(b,u))});pents.push(c);
 nb.forEach(function(w){if(ico.indexOf(w)>i)seams.push([mixv(v,w,.34),mixv(v,w,.5),mixv(v,w,.66)])})});
function mul(v){return[rot[0]*v[0]+rot[1]*v[1]+rot[2]*v[2],rot[3]*v[0]+rot[4]*v[1]+rot[5]*v[2],rot[6]*v[0]+rot[7]*v[1]+rot[8]*v[2]]}
/* kotrljanje: dx udesno (oko osi prema nama), dz u dubinu (oko vodoravne osi), u radijanima */
function roll(dx,dz){var c=Math.cos(dx),s=Math.sin(dx),A=[c,-s,0,s,c,0,0,0,1],k=Math.cos(dz),q=Math.sin(dz),B=[1,0,0,0,k,-q,0,q,k];rot=mm(mm(A,B),rot)}
function mm(a,b){var r=[],i,j;for(i=0;i<3;i++)for(j=0;j<3;j++)r.push(a[i*3]*b[j]+a[i*3+1]*b[j+3]+a[i*3+2]*b[j+6]);return r}
function drawBall(x,y,r,sh){var c=bc,m=BR/2;ballEl.style.transform="translate3d("+(x-m).toFixed(1)+"px,"+(y-m).toFixed(1)+"px,0)";c.clearRect(0,0,BR,BR);
 if(sh>0){c.fillStyle="rgba(6,20,44,"+(.45*sh)+")";c.beginPath();c.ellipse(m+r*.12,m+r*.96,r*.95,r*.24,0,0,7);c.fill()}
 c.save();c.beginPath();c.arc(m,m,r,0,7);c.fillStyle="#fff";c.fill();c.clip();
 c.strokeStyle="#9db1c8";c.lineWidth=Math.max(.7,r*.055);seams.forEach(function(s){var a=mul(s[0]),b=mul(s[1]),d=mul(s[2]);if(b[2]>.05)return;c.beginPath();c.moveTo(m+a[0]*r,m+a[1]*r);c.lineTo(m+b[0]*r,m+b[1]*r);c.lineTo(m+d[0]*r,m+d[1]*r);c.stroke()});
 c.fillStyle="#143764";pents.forEach(function(p){var q=p.map(mul),z=0;q.forEach(function(v){z+=v[2]});if(z>.2)return;c.beginPath();q.forEach(function(v,i){if(i)c.lineTo(m+v[0]*r,m+v[1]*r);else c.moveTo(m+v[0]*r,m+v[1]*r)});c.fill()});
 var g=c.createRadialGradient(m-r*.35,m-r*.45,r*.1,m,m,r);g.addColorStop(0,"rgba(255,255,255,.35)");g.addColorStop(.55,"rgba(20,55,100,0)");g.addColorStop(1,"rgba(12,34,68,.5)");c.fillStyle=g;c.fillRect(0,0,BR,BR);c.restore()}
/* poskok nakon klika na gumb: dva skoka, drugi niži (h = visina u polumjerima lopte) */
var hop=0;
function hopH(n){if(!hop)return 0;var t=n-hop,a=t/430,b=(t-430)/270;if(b>=1){hop=0;return 0}return a<1?2.3*4*a*(1-a):.7*4*b*(1-b)}
var px=null,pz=0,mxp=0;
function ball(n){var p=path(L),cam=FAR-dist(),d=p.z-cam,q=pt(p.x,p.z,cam),e=1-Math.pow(1-E,3),b=ss(S,0,.85);
 var x0=p.x-(1-e)*(W*.62/pw),sx=W/2+x0*pw/d,r=R/d,sy=q[1]-r;
 var mx=trkX+trkW*S/M,mr=10,rr=R/pw;
 if(px!==null)roll(clamp((x0-px)/rr*(1-b),-1,1)+(mx-mxp)/mr*b,clamp((p.z-pz)/rr*.3,-1,1));px=x0;pz=p.z;mxp=mx;
 var up=hopH(n)*(1-b);if(up)roll(.09,0);drawBall(lerp(sx,mx,b),lerp(sy-up*r,trkY-mr,b),lerp(r,mr,b),(1-b*.8)*(1-Math.min(1,up*.8)))}

/* --- knjiga --- */
function place(){var i=Math.min(M-1,Math.floor(S)),u=S-i,a=K[i],b=K[i+1],f=lerp(a.f,b.f,u),d=dist(),x=lerp(a.x,b.x,u)/d,s=lerp(a.s,b.s,u)/d,y=lerp(a.y,b.y,u)*ph;
 /* dok je daleko, donji rub stoji na travi */
 if(L<1)y=hor+G/d-ph*s/2-(H/2-33);
 book.style.transform="translate3d("+(x*pw).toFixed(1)+"px,"+y.toFixed(1)+"px,0) rotateX(8deg) rotateY("+(19*clamp(f-N+1,0,1)-19*clamp(1-f,0,1)).toFixed(2)+"deg) scale("+s.toFixed(4)+")";
 var fl=Math.floor(f);
 leaves.forEach(function(l,k){var p=clamp(f-k,0,1),z=k===0?lerp(2*TH+2,0,p):k===N-1?lerp(0,2*TH+2,p):TH+1+lerp(N-1-k,k,p)*.8,sh=Math.sin(Math.PI*p);
  l.style.transform="translateZ("+(z+sh*6).toFixed(2)+"px) rotateY("+(-180*p).toFixed(2)+"deg)"+(k&&k<N-1?" skewY("+(-sh*3.5).toFixed(2)+"deg)":"");l.style.setProperty("--sh",(sh*.85).toFixed(3));
  /* listovi koji su skroz ispod drugih ne crtaju se, a stranice koje se ne vide ne hvataju miš */
  l.style.visibility=k&&k<N-1&&(k<fl-1||k>fl+1)?"hidden":"";
  l.children[0].style.visibility=p>=1?"hidden":"";l.children[1].style.visibility=p<=0?"hidden":""});
 var A=clamp(f,0,1),B=clamp(N-f,0,1),sl=Math.max(0,-Math.cos(Math.PI*A)),sr=Math.max(0,-Math.cos(Math.PI*B));shadow.style.transform="translate3d("+(-sl*pw).toFixed(1)+"px,16px,-3px) scaleX("+(sl+sr).toFixed(3)+")";
 ribbon.style.transform="translate3d("+(lerp(24,-6,A)+lerp(-36,0,B)).toFixed(1)+"px,0,"+(TH+.5)+"px)";
 /* stranica koja je upravo na redu dobije klasu "on" */
 var r=Math.round(f),near=Math.abs(f-r)<.3,side=small?(lerp(a.x,b.x,u)>0?1:0):-1;
 leaves.forEach(function(l,k){on(l.children[0],near&&k===r&&side!==1);on(l.children[1],near&&k===r-1&&side!==0)});
 if(r!==shown){shown=r;chap.textContent=CHAP[r]||""}
 stage.classList.toggle("reading",S>.35);
 btn[0].disabled=goal<=0;btn[1].disabled=goal>=M}
function on(p,v){if(p.classList.contains("on")===v)return;p.classList.toggle("on",v);if(v&&p.classList.contains("nums"))count()}
/* brojke se izbroje kad se otvori njihova stranica */
var cnt=0;function count(){cancelAnimationFrame(cnt);var t0=0;(function step(t){if(t&&!t0)t0=t;var p=clamp(t?(t-t0-250)/1200:0,0,1),e=1-Math.pow(1-p,3);nums.forEach(function(n){var v=Number(n.dataset.n),from=v>1900?1950:0;n.textContent=Math.round(lerp(from,v,e))});if(p<1)cnt=requestAnimationFrame(step)})(0)}

/* okretanje: krene polako i stane polako; promjena smjera usred okretanja ide bez trzaja */
var tw=null;
function turn(to){if(to===goal)return;goal=to;tw={x0:S,v0:V,d:to-S,T:Math.min(3600,1150+Math.abs(to-S)*450),t:0}}
function flip(ms){if(!tw)return;tw.t+=ms;var s=Math.min(1,tw.t/tw.T),s3=s*s*s,p=S;
 S=clamp(tw.x0+tw.d*s3*(10-15*s+6*s*s)+tw.v0*tw.T*(s-s3*(6-8*s+3*s*s)),0,M);V=(S-p)/ms;if(s>=1){S=goal;V=0;tw=null}}

function look(){var o=ss(L,0,.3);head.style.opacity=1-o;head.style.transform="translate3d(0,"+(-o*90).toFixed(1)+"px,0)";head.style.visibility=o>=1?"hidden":"";
 var c=ss(L,.02,.4);drapes.style.visibility=c>=1?"hidden":"";[].forEach.call(drapes.children,function(d,k){d.style.translate=k<2?(k?1:-1)*c*22+"% 0":"0 "+-c*110+"%"});
 if(!lit&&L>.955){lit=true;litAt=performance.now();stage.classList.add("lit")}else if(lit&&L<.8){lit=false;stage.classList.remove("lit")}}
function frame(n){raf=0;var ms=last?Math.min(50,n-last):16,dt=ms/1000,S0=S,L0=L,E0=E;last=n;
 if(opened&&E<1)E=Math.min(1,E+dt/2.4);
 /* put do knjige: prati skrolanje, ali nikad brže od mirnog kotrljanja; natrag tek kad se knjiga zatvori */
 var t=S>.01?1:Lt,d=t-L;L+=clamp(d*(1-Math.exp(-dt*7)),-dt*.8,dt*.42);if(Math.abs(t-L)<.0006)L=t;
 if(!want||(L>=1&&n-litAt>650))turn(want);
 flip(ms);
 if(L!==L0||dirty){drawField();look()}
 if(L!==L0||S!==S0||dirty)place();
 if(L!==L0||S!==S0||E!==E0||hop||dirty)ball(n);
 dirty=false;
 if(seen&&(E<1||L!==t||hop||tw||want!==goal))raf=requestAnimationFrame(frame);else last=0}
function wake(){if(!raf&&seen){last=0;raf=requestAnimationFrame(frame)}}

function top0(){return parseFloat(getComputedStyle(stage).top)||0}
function lead(){return parseFloat(getComputedStyle(tale).getPropertyValue("--lead"))*innerHeight/100}
function room(){return tale.offsetHeight-stage.offsetHeight-lead()}
function onScroll(){var r=tale.getBoundingClientRect(),y=top0()-r.top,p=(y-lead())/room()*total,k=0;
 Lt=clamp(y/(lead()*.86),0,1);while(k<M&&p>=edges[k+1])k++;want=p<=0?0:k;
 /* izvan ekrana ili pri učitavanju: odmah u pravi položaj */
 if(first||r.top>=innerHeight||r.bottom<=0){L=Lt;S=goal=want;V=0;tw=null;dirty=true;first=false}
 wake()}
/* gumbi skrolaju na sredinu koraka */
function toStep(k){scrollTo({top:tale.getBoundingClientRect().top+scrollY-top0()+lead()+room()*(edges[k]+edges[k+1])/2/total,behavior:"smooth"})}
[].forEach.call(btn,function(b){b.onclick=function(){toStep(clamp(goal+Number(b.dataset.d),0,M))}});
/* gumb: val svjetla oko gumba, lopta na terenu poskoči, pa krene prema knjizi */
var start=$(".start"),going=0;
$("#open-book").onclick=function(e){e.preventDefault();if(going)return;start.classList.add("go");if(E>=1)hop=performance.now();wake();
 going=setTimeout(function(){toStep(1);going=setTimeout(function(){going=0;start.classList.remove("go")},1600)},620)};

if("IntersectionObserver" in window)new IntersectionObserver(function(e){seen=e[0].isIntersecting;wake()}).observe(stage);
addEventListener("scroll",onScroll,{passive:true});
var rz=0;addEventListener("resize",function(){cancelAnimationFrame(rz);rz=requestAnimationFrame(function(){size();onScroll()})});
size();onScroll();
/* zastor se otvori čim su slova spremna */
function open(){if(opened)return;opened=true;stage.classList.add("open");wake()}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){setTimeout(open,350)});setTimeout(open,1500);
})();
