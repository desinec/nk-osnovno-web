/* KNJIGA "NAŠA PRIČA": skrolanje bira stranicu, a list se okrene vlastitim mirnim tempom.
   Na kraju se knjiga zatvori, dotrči sudac, zazviždi i pokaže dalje. Kod listanja natrag sudac prvo otrči, tek onda se knjiga otvori.
   Bez animacija u sustavu stranice stoje jedna do druge, bez okretanja. */
(function(){
"use strict";
var tale=document.getElementById("prica");
if(!tale||matchMedia("(prefers-reduced-motion: reduce)").matches||!("IntersectionObserver" in window)||innerHeight<540)return;
document.body.classList.add("live");
var stage=tale.querySelector(".tale-stage"),book=tale.querySelector(".book"),leaves=[].slice.call(tale.querySelectorAll(".leaf")),ribbon=tale.querySelector(".ribbon"),
 cv=tale.querySelector(".ref"),c=cv.getContext("2d"),btn=tale.querySelectorAll(".turn button"),N=leaves.length;
var shadow=document.createElement("i");shadow.className="book-shadow";book.insertBefore(shadow,book.firstChild);
function clamp(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,p){return a+(b-a)*p}
function ss(v,a,b){var p=clamp((v-a)/(b-a),0,1);return p*p*(3-2*p)}

/* koraci: f = koliko je listova okrenuto, x = pomak knjige (u širinama stranice), y = pomak (u visinama), s = veličina.
   Na mobitelu je vidljiva jedna stranica, pa knjiga klizi s lijeve na desnu. */
var WIDE=[{f:0,x:-.5,y:.015,s:.91},{f:1,x:0,y:0,s:1},{f:2,x:0,y:0,s:1},{f:3,x:-.4,y:0,s:.84}],
 NARROW=[{f:0,x:-.455,y:.01,s:.87},{f:1,x:.5,y:0,s:1},{f:1,x:-.5,y:0,s:1},{f:2,x:.5,y:0,s:1},{f:2,x:-.5,y:0,s:1},{f:3,x:.23,y:-.22,s:.46}];
var TH=27,leave=0; /* TH = debljina polovice knjige (kao --th u css-u), leave = sudac upravo odlazi */
var K,M,small,pw,ph,W,H,DPR,F,S=0,V=0,goal=0,raf=0,seen=false,refT=0,last=0;
function size(){small=innerWidth<=760;K=small?NARROW:WIDE;M=K.length-1;WIDE[3].s=innerWidth<1000?.7:.84;WIDE[3].x=innerWidth<1000?-.34:-.4;tale.style.setProperty("--steps",M+1);
 pw=leaves[0].offsetWidth;ph=leaves[0].offsetHeight;W=stage.clientWidth;H=stage.clientHeight;DPR=Math.min(2,devicePixelRatio||1);cv.width=W*DPR;cv.height=H*DPR;F=small?Math.min(H*.36,230):Math.min(H*.56,W*.28,380);
 goal=clamp(goal,0,M);S=clamp(S,0,M);place()}

function place(){var i=Math.min(M-1,Math.floor(S)),u=S-i,a=K[i],b=K[i+1],f=lerp(a.f,b.f,u),x=lerp(a.x,b.x,u),s=lerp(a.s,b.s,u),y=lerp(a.y,b.y,u);
 book.style.transform="translate3d("+(x*pw).toFixed(1)+"px,"+(y*ph).toFixed(1)+"px,0) rotateX(8deg) rotateY("+((small||W<1000?19:29)*clamp(f-N+1,0,1)-19*clamp(1-f,0,1)).toFixed(2)+"deg) scale("+s.toFixed(4)+")";
 leaves.forEach(function(l,k){var p=clamp(f-k,0,1),z=k===0?lerp(2*TH+2,0,p):k===N-1?lerp(0,2*TH+2,p):TH+1,sh=Math.sin(Math.PI*p);
  l.style.transform="translateZ("+(z+sh*6).toFixed(2)+"px) rotateY("+(-180*p).toFixed(2)+"deg)"+(k&&k<N-1?" skewY("+(-sh*3.5).toFixed(2)+"deg)":"");l.style.setProperty("--sh",(sh*.85).toFixed(3));
  /* stranice koje se ne vide ne čitaju se mišem ni odabirom teksta */
  l.children[0].style.visibility=p>=1?"hidden":"";l.children[1].style.visibility=p<=0?"hidden":""});
 var L=clamp(f,0,1),R=clamp(N-f,0,1),sl=Math.max(0,-Math.cos(Math.PI*L)),sr=Math.max(0,-Math.cos(Math.PI*R));shadow.style.transform="translate3d("+(-sl*pw).toFixed(1)+"px,16px,-3px) scaleX("+(sl+sr).toFixed(3)+")";
 ribbon.style.transform="translate3d("+(lerp(24,-6,L)+lerp(-36,0,R)).toFixed(1)+"px,0,"+(TH+.5)+"px)";
 stage.classList.toggle("popped",f>1.75&&f<2.35);stage.classList.toggle("over",S>M-.02&&!leave);
 btn[0].disabled=goal<=0;btn[1].disabled=goal>=M}
function refSpot(){return small?{x:W*.44,y:H-122}:{x:W/2+pw*.2,y:H/2+Math.min(ph*.42,F*.55)}}

/* sudac: dotrči, zviždi, pa rukama pokazuje naprijed */
var KIT={shirt:"#1b2a41",shirt2:"#111c2e",shorts:"#111c2e",sock:"#143764",trim:"#ff4f5e"};
function mix(a,b,p){return a.map(function(v,i){return lerp(v,b[i],p)})}
function run(q){var s=Math.sin(q),k=Math.cos(q);return[12,46*s+8,18+72*Math.max(0,k),-46*s+8,18+72*Math.max(0,-k),-48*s,82,48*s,82]}
var WH=[-3,8,5,-9,6,12,16,62,112],DOWN=[4,14,8,-14,12,-18,14,-10,14],ON=[-4,20,10,-16,8,98,4,82,6];
function referee(dt){c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,W,H);
 if(leave)leave+=dt/.6;else if(S>M-.02)refT+=dt;if(refT<=0||!window.NKman)return false;
 var o=refSpot(),e=ss(refT,.15,1.15),x=lerp(-F*.5,o.x,e),p,t=refT;if(!small)x=lerp(W+F*.5,o.x,e);var dir=small?1:(e<1?-1:1);
 if(leave){var h=Math.min(1,leave);x=small?lerp(x,-F*.6,h*h*.6+h*.4):lerp(x,W+F*.6,h*h*.6+h*.4);dir=small?-1:1}
 if(leave)p=run(x/F*3.3*dir);
 else if(e<1)p=mix(run(x/F*3.3*dir),WH,ss(e,.86,1));
 else{p=mix(WH,DOWN,ss(t,1.75,2));if(t>2){var q=(t-2)%2.3;p=mix(DOWN,ON,ss(q,0,.5)*(1-ss(q,1.7,2.3)));var w=Math.sin(q*7)*(q>.5&&q<1.7?1:0);p[5]+=w*7;p[7]+=w*7}}
 var a=ss(refT,.05,.3);c.globalAlpha=a;c.fillStyle="rgba(70,50,15,.25)";c.beginPath();c.ellipse(x,o.y+F*.01,F*.2,F*.03,0,0,7);c.fill();
 window.NKman(c,x,o.y,F,p,KIT,{dir:dir,skin:"#d9a37d",hair:"#2c201a"});
 /* zvuk zviždaljke */
 if(!leave&&e>=1&&t<1.75){var z=(t*3)%1;c.strokeStyle="#ff4f5e";c.lineWidth=F*.014;c.lineCap="round";for(var i=0;i<3;i++){c.globalAlpha=a*(1-z)*.9;c.beginPath();c.arc(x+F*.1,o.y-F*.9,F*(.07+i*.05+z*.05),-.6,.6);c.stroke()}}
 /* crte pokreta ispred ruku */
 if(!leave&&t>2){q=(t-2)%2.3;var m=ss(q,.35,.6)*(1-ss(q,1.4,1.8));if(m>0){c.strokeStyle="#ff4f5e";c.lineWidth=F*.018;c.lineCap="round";c.globalAlpha=m;for(i=0;i<3;i++){var yy=o.y-F*(.86-i*.09),x0=x+F*(.38+.02*Math.sin(q*9+i));c.beginPath();c.moveTo(x0,yy);c.lineTo(x0+F*(.08+(i===1?.05:0)),yy);c.stroke()}}}
 c.globalAlpha=1;return true}
function loop(n){raf=0;var dt=last?Math.min(.05,(n-last)/1000):0;last=n;var busy=referee(dt);
 if(leave&&(leave>=1||!busy)){leave=refT=0;c.clearRect(0,0,W,H);busy=false;if(goal!==S)go(goal);else place()}
 if((busy||S>M-.02)&&seen)raf=requestAnimationFrame(loop);else last=0}
function wake(){if(!raf&&seen){last=0;raf=requestAnimationFrame(loop)}}

/* okretanje: krene polako i stane polako; promjena smjera usred okretanja ide bez trzaja */
var run1=0;
/* natrag s kraja: sudac i natpis se maknu, pa se knjiga otvara */
function turn(to){if(to===goal)return;goal=to;btn[0].disabled=goal<=0;btn[1].disabled=goal>=M;if(leave)return;
 if(refT>0&&to<M){leave=.001;cancelAnimationFrame(run1);run1=0;V=0;stage.classList.remove("over");wake();return}go(to)}
function go(to){cancelAnimationFrame(run1);var x0=S,v0=V,d=to-x0,T=1150+Math.abs(d)*450,t0=0,pt=0;
 function step(t){if(!t0){t0=pt=t}var s=Math.min(1,(t-t0)/T),s3=s*s*s,px=S;
  S=clamp(x0+d*s3*(10-15*s+6*s*s)+v0*T*(s-s3*(6-8*s+3*s*s)),0,M);if(t>pt)V=(S-px)/(t-pt);pt=t;
  if(s<1)run1=requestAnimationFrame(step);else{S=to;V=0;run1=0}place();if(S>M-.4)wake()}
 run1=requestAnimationFrame(step)}
/* lead: prvi dio skrolanja pripada izlasku iz svlačionice (js/o-klubu-uvod.js), knjiga tada mirno čeka iza vrata */
function lead(){return parseFloat(getComputedStyle(tale).getPropertyValue("--lead"))*innerHeight/100||0}
function room(){return tale.offsetHeight-stage.offsetHeight-lead()}
function onScroll(){var r=tale.getBoundingClientRect(),top=parseFloat(getComputedStyle(stage).top)||0;
 if(r.top>=innerHeight||r.bottom<=0){var e=r.top>0?0:M;leave=0;if(goal!==e||S!==e){cancelAnimationFrame(run1);run1=0;V=0;S=goal=e;if(!e)refT=0;place()}return}
 turn(clamp(Math.floor((top-r.top-lead())/room()*(M+1)),0,M))}
[].forEach.call(btn,function(b){b.onclick=function(){var s=clamp(goal+Number(b.dataset.d),0,M),top=parseFloat(getComputedStyle(stage).top)||0;
 scrollTo({top:tale.getBoundingClientRect().top+scrollY-top+lead()+room()*(s+.45)/(M+1),behavior:"smooth"})}});
new IntersectionObserver(function(e){seen=e[0].isIntersecting;if(seen)wake()}).observe(stage);
addEventListener("scroll",onScroll,{passive:true});addEventListener("resize",function(){size();onScroll()});
size();onScroll();
})();
