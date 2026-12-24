/* LJUDI NA UOKVIRENIM SLIKAMA (Važni trenuci): crtaju se na <canvas> preko crteža u okviru.
   Prirodne mjere tijela, bez crta lica, u prigušenim bojama i s istim svjetlom kao slika, pa djeluju kao stara plakatna ilustracija.
   Jedna funkcija po slici, redom kao u o-klubu.html; mjere su iste kao u crtežu (760 x 470, tlo je na y = 420).
   Poza: nagib, lijevo bedro, koljeno, desno bedro, koljeno, lijeva ruka, lakat, desna ruka, lakat. */
(function(){
"use strict";
var hall=document.getElementById("hodnik"),man=window.NKman;if(!hall||!man)return;
var eras=[].slice.call(hall.querySelectorAll(".era")),live=document.body.classList.contains("live"),c;
function lerp(a,b,p){return a+(b-a)*p}
function ss(v,a,b){var p=Math.max(0,Math.min(1,(v-a)/(b-a)));return p*p*(3-2*p)}
function mix(a,b,p){return a.map(function(v,i){return lerp(v,b[i],p)})}
var RED={shirt:"#c23a47",shorts:"#1b3a63",sock:"#e9dfca",trim:"#efe5d0",band:"#c23a47"},WHITE={shirt:"#ece3cf",shorts:"#24405f",sock:"#24405f",trim:"#24405f",band:"#ece3cf"},BLUE={shirt:"#326a9f",shorts:"#e9dfca",sock:"#326a9f",trim:"#efe5d0",band:"#efe5d0"},
 WORK={shirt:"#5d6b78",shorts:"#38434f",sock:"#38434f",trim:"#5d6b78"},COAT={shirt:"#22364f",shorts:"#2d3540",sock:"#2d3540",trim:"#22364f"},TRACK={shirt:"#1f4f82",shorts:"#17304f",sock:"#17304f",trim:"#efe5d0"};
var SK=["#c08f6c","#a9775a","#cfa381","#8f6248"],HR=["#2b211b","#4a3527","#6b5038","#8c8a86"];
var ST=[2,7,3,-7,4,-8,16,8,14],WIND=[7,16,20,-34,72,38,26,-34,34],HIT=[-7,-12,12,46,14,-40,28,44,26],FOL=[-9,-10,10,66,10,-30,30,34,34];
function kick(u){return u<-.45||u>1?ST:u<-.1?mix(ST,WIND,ss(u,-.45,-.1)):u<.02?mix(WIND,HIT,ss(u,-.1,.02)):u<.2?mix(HIT,FOL,ss(u,.02,.2)):mix(FOL,ST,ss(u,.25,1))}
function run(q,k){var s=Math.sin(q),o=Math.cos(q);return[9*k,(42*s+6)*k,(16+66*Math.max(0,o))*k,(-42*s+6)*k,(16+66*Math.max(0,-o))*k,-40*s*k,76*k+8,40*s*k,76*k+8]}
function idle(t,i){var s=Math.sin(t*1.4+i*2);return[2+s*.7,7,3,-7,4,-8+s*2,16+s*2,8-s*2,14+s*2]}
function cheer(t,i){var s=Math.sin(t*4.2+i*1.7),b=8+7*Math.max(0,s);return[-3,b,b*1.8,-b*.6,b*1.6,150+s*9,18-s*8,-164+s*7,-14]}
function P(x,h,p,kit,i,o){o=o||{};var y=o.y||420;c.fillStyle="rgba(10,18,32,.3)";c.beginPath();c.ellipse(x+h*.03,y+1,h*.2,h*.024,0,0,7);c.fill();man(c,x,y,h,p,kit,{dir:o.dir||1,skin:SK[i%4],hair:o.grey?HR[3]:HR[i%3],plain:1,long:o.long,cap:o.cap,head:o.kid?1.24:1,up:o.up})}
function ball(x,y,r){c.fillStyle="#f6f0e2";c.beginPath();c.arc(x,y,r,0,7);c.fill();c.strokeStyle="#26384f";c.lineWidth=r*.16;c.stroke();c.save();c.translate(x,y);c.rotate(x/r*.9);c.fillStyle="#26384f";c.beginPath();for(var i=0;i<5;i++)c.lineTo(Math.sin(i*1.2566)*r*.42,-Math.cos(i*1.2566)*r*.42);c.fill();c.lineWidth=r*.13;for(i=0;i<5;i++){c.beginPath();c.moveTo(Math.sin(i*1.2566)*r*.42,-Math.cos(i*1.2566)*r*.42);c.lineTo(Math.sin(i*1.2566)*r*.92,-Math.cos(i*1.2566)*r*.92);c.stroke()}c.restore()}
var SCENE=[
 /* 1950.: dvojica se dodaju na livadi, gledatelji uz rub */
 {tone:"70,58,36",f:function(t){var T=3.4,u=t%T,A=376,B=640,h=152,a=u>T-.5?u-T:u,b=u-T/2,x0=A+44,x1=B-44,x;
  P(4,150,idle(t,1),COAT,1,{long:1,cap:1});P(54,144,idle(t+2,2),WORK,2,{long:1});
  P(B,h,kick(b),WHITE,0,{dir:-1});P(A,h,kick(a),RED,1);
  x=u<T/2?lerp(x0,x1,1-Math.pow(1-Math.min(1,u/1.25),2.2)):lerp(x1,x0,1-Math.pow(1-Math.min(1,(u-T/2)/1.25),2.2));ball(x,410,9.5)}},
 /* 1968.: dogovor pred novom zgradom, a radnik nosi gredu */
 {tone:"52,58,62",f:function(t){var u=t%11/11,x=lerp(20,430,u),a=ss(u,0,.08)*(1-ss(u,.9,1)),h=156;c.globalAlpha=a;var p=run(x/h*4.6,.62);p[7]=152;p[8]=26;P(x,h,p,WORK,3,{long:1,cap:1});c.save();c.translate(x+4,420-h*.985);c.rotate(-.03);c.fillStyle="#8a6a45";c.fillRect(-78,-5,156,10);c.fillStyle="rgba(20,16,10,.25)";c.fillRect(-78,2,156,3);c.restore();c.globalAlpha=1;
  var s=Math.sin(t*5)*ss(Math.sin(t*.9),.1,.6)*5;P(478,186,[4,8,3,-8,4,-6,12,50+s,24],COAT,0,{long:1});P(592,182,[4,8,3,-8,4,-6,12,50+s,24],COAT,2,{long:1,dir:-1,grey:1,cap:1})}},
 /* 1987.: momčad oko pehara */
 {tone:"16,38,72",f:function(t){[[56,420,176,0],[136,376,166,1],[212,376,162,2],[644,420,176,3],[564,376,166,0],[488,376,162,1]].forEach(function(q,i){P(q[0],q[2],i%3===0?mix(idle(t,i),cheer(t,i),.5+.5*Math.sin(t*.8+i)):cheer(t,i),RED,q[3]+i,{y:q[1],dir:i<3?1:-1})})}},
 /* 2004.: trener pokazuje, djeca vode loptu oko čunjeva i pucaju */
 {tone:"34,62,96",f:function(t){var p=idle(t,0),w=ss(Math.sin(t*.8),-.2,.5);p[7]=lerp(8,84+Math.sin(t*3)*4,w);p[8]=lerp(14,8,w);P(116,212,p,TRACK,0,{long:1});
  [0,.36].forEach(function(o,i){var u=(t/6.4+o)%1,go=u<.5,v=(go?u:1-u)*2,x=lerp(186,430,v<.5?2*v*v*(1.5-v)*1:1-2*(1-v)*(1-v)*(1.5-(1-v))),e=.5-.5*Math.cos(v*Math.PI*2),d=u<.03?lerp(0,1,u/.03):u<.47?1:u<.53?lerp(1,-1,(u-.47)/.06):u<.97?-1:lerp(-1,0,(u-.97)/.03),h=i?122:130;if(Math.abs(d)<.5)d=d<0?-.5:.5;
   P(x,h,run(x/h*4.9,.35+.65*e),i?BLUE:RED,i+1,{dir:d,kid:1});ball(x+d*(31+5*Math.sin(x/h*4.9)),411,8.500)});
  var T=3,q=t%T,k=q>T-.5?q-T:q;P(482,128,kick(k),RED,2,{kid:1});if(q<1.5){var z=Math.min(1,q/.6);ball(lerp(521,640,z),411-Math.sin(z*Math.PI*.62)*62,8.5)}else{c.globalAlpha=ss(q,2.1,2.5);ball(521,411,8.5);c.globalAlpha=1}}},
 /* danas: sve generacije kluba zajedno */
 {tone:"14,34,66",f:function(t){P(160,200,idle(t,3),TRACK,0,{long:1,grey:1,cap:1});P(232,136,cheer(t,1),RED,2,{kid:1});P(306,196,mix(idle(t,2),cheer(t,2),.5+.5*Math.sin(t*.7)),RED,1);
  P(400,196,mix(idle(t,1),cheer(t,4),.5-.5*Math.sin(t*.7)),RED,3,{dir:-1});P(472,130,cheer(t,5),RED,0,{kid:1,dir:-1});P(546,202,idle(t,5),COAT,2,{long:1,dir:-1})}}];
var boxes=eras.map(function(e,i){var v=document.createElement("canvas");v.className="era-ppl";v.setAttribute("aria-hidden","true");e.querySelector(".pic").appendChild(v);return{e:e,v:v,c:v.getContext("2d"),s:SCENE[i],t:0,on:false}});
function size(){boxes.forEach(function(b){var w=b.v.clientWidth,h=b.v.clientHeight,d=Math.min(document.body.classList.contains("lite")?1.5:2,(devicePixelRatio||1)*1.25);b.w=b.v.width=Math.round(w*d);b.h=b.v.height=Math.round(h*d)})}
function draw(b){if(!b.s||!b.w)return;c=b.c;var k=Math.max(b.w/760,b.h/470);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,b.w,b.h);c.setTransform(k,0,0,k,(b.w-760*k)/2+30*k,b.h-460*k);
 b.s.f(b.t+1);
 /* svjetlo slike: odozgo mekše, prema tlu dublja sjena */
 c.globalCompositeOperation="source-atop";var g=c.createLinearGradient(0,250,0,424);g.addColorStop(0,"rgba("+b.s.tone+",.12)");g.addColorStop(1,"rgba("+b.s.tone+",.36)");c.fillStyle=g;c.fillRect(-30,-10,760,470);g=c.createLinearGradient(0,0,700,0);g.addColorStop(0,"rgba(255,246,224,.16)");g.addColorStop(1,"rgba("+b.s.tone+",.16)");c.fillStyle=g;c.fillRect(-30,-10,760,470);
 c.globalCompositeOperation="source-over"}
var raf=0,last=0,seen=false,acc=0,stage=hall.querySelector(".hall-stage");
function loop(n){raf=0;var dt=last?Math.min(.05,(n-last)/1000):0;last=n;
 /* lagani način: u hodu slike miruju, a pred slikom se miče samo ona, 30 puta u sekundi */
 var lite=document.body.classList.contains("lite");if(lite){acc+=dt;if(acc>=.031&&!stage.classList.contains("walk")){boxes.forEach(function(b){if(b.e.classList.contains("on")){b.t+=acc;draw(b)}});acc=0}else if(acc>.05)acc=0}
 else boxes.forEach(function(b){var v=b.e.classList.contains("vis");if(v){b.t+=dt;draw(b)}});if(seen&&!document.hidden)raf=requestAnimationFrame(loop);else last=0}
function go(){if(!raf&&live&&seen){last=0;raf=requestAnimationFrame(loop)}}
size();boxes.forEach(draw);
addEventListener("resize",function(){size();boxes.forEach(draw)});
if(live){new IntersectionObserver(function(e){seen=e[0].isIntersecting;go()}).observe(hall);document.addEventListener("visibilitychange",go)}
})();
