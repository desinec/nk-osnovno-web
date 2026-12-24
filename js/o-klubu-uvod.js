/* UVOD NA STRANICI O KLUBU: ulaz u klub i taktika u svlačionici.
   Priđemo zgradi, otvore se vrata, prođemo klupsku prostoriju i uđemo u svlačionicu. Na zidu visi taktička ploča: trener
   pokazuje na zamisao koja se crta, igrači gledaju s klupe, a kružići odigraju korner, zabiju i slave s navijačima.
   Skrolanjem izlazimo kroz bočna vrata svlačionice, a kroz njih se vidi knjiga (sekcija #prica stoji točno iza naslovnice).
   Uvod se ponovi klikom na "O klubu" ili gumbom u kutu. ENTER je trajanje ulaska, a vremena na ploči su u T (sekunde).
   Mjesta na terenu: u = 0 (naš gol) do 1 (protivnički gol), v = 0 (strana kornera) do 1. Bez animacija vidi se završni prizor. */
(function(){
"use strict";
var hero=document.querySelector(".ok-hero"),bar=document.getElementById("bar");if(!hero||!bar)return;
var mc=hero.querySelector("canvas"),m=mc.getContext("2d"),cv=document.createElement("canvas"),g=cv.getContext("2d"),again=hero.querySelector(".again");
var calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
var ENTER=3;
var T={set:.75,out:1.6,shift:2.1,draw:3.3,kick:5.2,head:6.2,net:6.62,line:7.3,sign:8.2,end:9.6};
var RED="#ff4f5e",BLUE="#3a7fc1",DEEP="#275f99",NIGHT="#143764",IVORY="#fbf4e6",LIGHT="#a9d0f2";
function clamp(v,a,z){return v<a?a:v>z?z:v}
function lerp(a,z,p){return a+(z-a)*p}
function ss(t,a,z){var p=clamp((t-a)/(z-a),0,1);return p*p*(3-2*p)}
function rnd(s){var x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function mid(a,b,p){return[lerp(a[0],b[0],p),lerp(a[1],b[1],p)]}

/* ---------- momčadi ----------  n: broj, a: početna postava, b: raspored za korner, c: gdje utrči kad lopta krene */
var HOME=[{n:1,a:[.05,.5],b:[.07,.5]},{n:2,a:[.29,.86],b:[.5,.72]},{n:5,a:[.23,.63],b:[.79,.54],c:[.87,.56]},{n:4,a:[.23,.37],b:[.79,.68],c:[.925,.65]},{n:3,a:[.29,.14],b:[.5,.3]},
 {n:6,a:[.43,.5],b:[.63,.58]},{n:8,a:[.52,.2],b:[.7,.36],c:[.76,.4]},{n:10,a:[.52,.8],b:[.75,.8],c:[.86,.76]},{n:11,a:[.74,.85],b:[.84,.3],c:[.945,.32]},{n:9,a:[.74,.5],b:[.77,.45],c:[.905,.44]},{n:7,a:[1,0]}],
 AWAY=[{n:1,a:[.965,.5],b:[.97,.49]},{n:2,a:[.84,.16],b:[.94,.41],c:[.955,.38]},{n:3,a:[.85,.38],b:[.85,.44],c:[.87,.43]},{n:4,a:[.85,.62],b:[.87,.55],c:[.93,.55]},{n:5,a:[.84,.84],b:[.87,.67],c:[.9,.7]},
 {n:6,a:[.63,.3],b:[.82,.36],c:[.85,.36]},{n:8,a:[.62,.62],b:[.73,.56],c:[.8,.54]},{n:7,a:[.64,.86],b:[.82,.79],c:[.85,.83]},{n:10,a:[.36,.5],b:[.66,.45]},{n:11,a:[.4,.24],b:[.42,.36]},{n:9,a:[.4,.76],b:[.42,.62]}];
var STRIKE=[.905,.44],SHOT=[1.022,.548],PHOTO=[2,5,6,4,3,1,8,9,10,7,11]; /* prvih 5 stoji iza, ostali ispred */

/* ---------- mjere ---------- */
var fans=[],FK,FH,W,H,DPR,R,px,py,PL,PW,wide,flip=false,start,small;
var VW,VH,P,CY,BY,FL,TP,RW,DH,DT,EH,zB,z1,z2,zd; /* prostorija: pod, strop, pola širine, vrata i mjesta zidova po dubini */
function size(){
 VW=hero.clientWidth;VH=hero.clientHeight;DPR=Math.min(2,devicePixelRatio||1);mc.width=VW*DPR;mc.height=VH*DPR;P=Math.max(VW*.7,VH*.95);CY=VH/2;
 var tall=VW<VH*1.15;H=VH*.715;W=tall?Math.min(VW*.9,H*.95):Math.min(VW*.76,H*2.05);H=Math.min(H,W*1.75);BY=-VH*.465+H/2;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
 wide=W>H*1.15;small=W<620;R=wide?Math.min(H*.038,W*.021):Math.min(W*.037,H*.03);start=[W*(wide?.62:.3),R*1.9];
 FL=VH*.66;TP=-VH*.62;RW=Math.max(VW*.5+VH*.1,W/2+VH*.3);DH=Math.min(VH*.34,VW*.42);DT=-VH*.3;zB=-P;z1=P*.9;z2=P*2.7;zd=P*.06;EH=Math.min(VH*.34,VW*.4);
 hero.style.setProperty("--bw",W+"px");hero.style.setProperty("--by",(CY+BY-H/2)+"px");hero.style.setProperty("--fs",Math.min(W*(wide?.054:VW>640?.083:.112),76)+"px");
 if(wide){px=R*2.4;py=R*1.5;PL=W-R*5.8;PW=H-R*3}else{px=R*1.4;py=R*3;PW=W-R*2.8;PL=H-R*4.4}
 /* navijači uz donji rub, isti kao na Početnoj: stražnji red manji i svjetliji, dio njih drži šal */
 FK=small?.92:1.3;FH=92*FK;fans=[];var i=0,f;
 for(f=10;f<W/FK;f+=34+rnd(i)*10,i++)fans.push({x:f,y:18+rnd(i+.2)*6,s:.8,arms:rnd(i+.4)<.7,d:rnd(i+.6),back:1});
 for(f=25;f<W/FK;f+=44+rnd(i)*16,i++)fans.push({x:f,y:32+rnd(i+.2)*8,s:1,arms:rnd(i+.4)<.7,scarf:rnd(i+.8)<.35,d:rnd(i+.6)})}
function crowd(t,clock){var up=ss(t,T.net+.05,T.net+.65);if(up<=0)return;g.save();g.translate(0,H-FH*up);g.scale(FK,FK);g.lineCap="round";
 fans.forEach(function(f,i){var j=Math.abs(Math.sin(clock*(f.back?6.3:7.4)+f.d*3)),s=f.s,x=f.x,y=f.y;g.save();g.translate(x,y+60*s);g.rotate((i%3?2:-3)*j*Math.PI/180);g.translate(-x,-y-60*s-12*j);
  g.fillStyle=g.strokeStyle=f.back?"rgba(18,52,96,.32)":"rgba(18,52,96,.55)";g.beginPath();g.arc(x,y+10*s,9*s,0,7);g.fill();
  var a=x-13*s,b=y+21*s,w=26*s,q=11*s;g.beginPath();g.moveTo(a,b+90*s);g.lineTo(a,b+q);g.arcTo(a,b,a+q,b,q);g.lineTo(a+w-q,b);g.arcTo(a+w,b,a+w,b+q,q);g.lineTo(a+w,b+90*s);g.fill();
  if(f.arms){g.lineWidth=7*s;g.beginPath();g.moveTo(x-10*s,y+26*s);g.lineTo(x-22*s,y-6*s);g.moveTo(x+10*s,y+26*s);g.lineTo(x+22*s,y-6*s);g.stroke();if(f.scarf){g.fillStyle=RED;g.fillRect(x-24*s,y-12*s,48*s,7*s)}}
  g.restore()});g.restore()}
function M(u,v){return wide?[px+u*PL,py+v*PW]:[px+(flip?v:1-v)*PW,py+(1-u)*PL]}
function Q(p){return M(p[0],p[1])}

/* ---------- ploča ---------- */
function poly(a,close){g.beginPath();a.forEach(function(p){var q=Q(p);g.lineTo(q[0],q[1])});if(close)g.closePath();g.stroke()}
function arc(u,v,r,a,z){g.beginPath();for(var i=0;i<=40;i++){var w=lerp(a,z,i/40),c=M(u,v),d=Math.cos(w)*r,e=Math.sin(w)*r;g.lineTo(c[0]+(wide?d:e),c[1]+(wide?e:-d))}g.stroke()}
function board(t){
 var gr=g.createRadialGradient(W*.5,H*.45,0,W*.5,H*.45,Math.max(W,H)*.68);gr.addColorStop(0,"#4a8fd0");gr.addColorStop(.55,BLUE);gr.addColorStop(1,DEEP);g.fillStyle=gr;g.fillRect(0,0,W,H);
 g.fillStyle="rgba(9,30,62,.09)";for(var i=0;i<12;i+=2){var a=M(i/12,0),b=M((i+1)/12,1);if(wide)g.fillRect(a[0],0,b[0]-a[0],H);else g.fillRect(0,b[1],W,a[1]-b[1])}
 g.strokeStyle="rgba(255,255,255,.5)";g.lineWidth=Math.max(1.6,R*.11);g.lineJoin="round";g.lineCap="round";
 poly([[0,0],[1,0],[1,1],[0,1]],true);poly([[.5,0],[.5,1]]);
 var k=(wide?PW:PL)*.13,D=(wide?PL:PL);if(!wide)k=PW*.15;arc(.5,.5,k,0,Math.PI*2);g.fillStyle="rgba(255,255,255,.5)";
 [[.5,.5],[.115,.5],[.885,.5]].forEach(function(p){var q=Q(p);g.beginPath();g.arc(q[0],q[1],R*.13,0,7);g.fill()});
 [0,1].forEach(function(s){function X(u){return s?1-u:u}poly([[X(0),.18],[X(.17),.18],[X(.17),.82],[X(0),.82]]);poly([[X(0),.35],[X(.065),.35],[X(.065),.65],[X(0),.65]]);
  var th=Math.acos(clamp(.055*D/k,-1,1));arc(X(.115),.5,k,s?Math.PI-th:-th,s?Math.PI+th:th);
  [0,1].forEach(function(v){var q=M(X(0),v),w=M(X(.02),v?.97:.03),dx=Math.sign(w[0]-q[0]),dy=Math.sign(w[1]-q[1]);g.beginPath();var a0=Math.atan2(dy,0),a1=Math.atan2(0,dx);g.arc(q[0],q[1],R*.55,Math.min(a0,a1)<-1&&Math.max(a0,a1)>3?Math.PI:Math.min(a0,a1),Math.min(a0,a1)<-1&&Math.max(a0,a1)>3?Math.PI*1.5:Math.max(a0,a1));g.stroke()})});
 goal(0,0);goal(1,t>T.net?Math.exp(-(t-T.net)*3)*Math.cos((t-T.net)*12):0)}
/* gol odozgo, mreža se zatrese */
function goal(s,k){var d=s?1:-1,dep=R*1.35,A=M(s,.425),B=M(s,.575),o=wide?[d,0]:[0,-d];
 function pt(p,q){var c=mid(A,B,p),b=dep*q*(1+k*.55*Math.exp(-Math.pow((p-.8)*3,2)));return[c[0]+o[0]*b,c[1]+o[1]*b]}
 g.save();g.strokeStyle="rgba(255,255,255,.42)";g.lineWidth=1;var i,j,p;
 for(i=0;i<=8;i++){g.beginPath();for(j=0;j<=4;j++){p=pt(i/8,j/4);g.lineTo(p[0],p[1])}g.stroke()}for(j=1;j<=4;j++){g.beginPath();for(i=0;i<=8;i++){p=pt(i/8,j/4);g.lineTo(p[0],p[1])}g.stroke()}
 g.strokeStyle="#fff";g.lineWidth=R*.2;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke();g.restore()}

/* ---------- kružić igrača ---------- */
function disc(x,y,n,team,s,a){if(a<=0||s<=0)return;var r=R*s,gk=n===1,home=team===0,fill=home?(gk?IVORY:RED):(gk?LIGHT:IVORY),rim=home?(gk?RED:"#fff"):NIGHT,ink=home&&!gk?"#fff":NIGHT;
 g.save();g.globalAlpha=a;g.shadowColor="rgba(8,26,50,.42)";g.shadowBlur=r*.55*DPR;g.shadowOffsetY=r*(.2+(s-1)*.5)*DPR;g.fillStyle=rim;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.shadowColor="transparent";
 g.fillStyle=fill;g.beginPath();g.arc(x,y,r*.9,0,7);g.fill();g.fillStyle=ink;g.font="900 "+r*1.12+"px 'Big Shoulders Display',sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(n,x,y+r*.07);
 if(home&&n===10&&r>16){g.fillStyle="#fff";g.beginPath();g.arc(x+r*.8,y-r*.75,r*.36,0,7);g.fill();g.fillStyle=NIGHT;g.font="800 "+r*.44+"px Manrope,sans-serif";g.fillText("K",x+r*.8,y-r*.72)}
 g.restore()}
function drawBall(x,y,r,rot){g.save();g.translate(x,y);g.rotate(rot);g.fillStyle="#fff";g.beginPath();g.arc(0,0,r,0,7);g.fill();g.fillStyle=NIGHT;g.strokeStyle=NIGHT;g.lineWidth=r*.13;g.beginPath();for(var i=0;i<5;i++){var a=i*1.2566;g.lineTo(Math.sin(a)*r*.42,-Math.cos(a)*r*.42)}g.closePath();g.fill();
 for(i=0;i<5;i++){a=i*1.2566;g.beginPath();g.moveTo(Math.sin(a)*r*.4,-Math.cos(a)*r*.4);g.lineTo(Math.sin(a)*r*.95,-Math.cos(a)*r*.95);g.stroke()}g.beginPath();g.arc(0,0,r*.96,0,7);g.stroke();g.restore()}

/* ---------- što trener nacrta ----------  p: točke krivulje, od/do: vrijeme crtanja, run: isprekidano trčanje, ring: zaokruženo mjesto */
function corner(){var c=M(1,0),i=M(.98,.03);return[c[0]+(c[0]-i[0])*.1,c[1]+(c[1]-i[1])*.1]}
function bez(a,c,b,p){var q=1-p;return[q*q*a[0]+2*q*p*c[0]+p*p*b[0],q*q*a[1]+2*q*p*c[1]+p*p*b[1]]}
function side(i){return HOME.filter(function(h){return h.n===i})[0]}
function lines(){var L=[],k=corner();
 L.push({f:function(p){return bez(start,mid(start,k,.5).map(function(v,i){return v+(i?R*1.6:0)}),k,p)},t0:T.out+.15,t1:T.out+.75,run:1,off:T.shift+1});
 L.push({f:function(p){return crossAt(p)},t0:T.draw,t1:T.draw+.6});
 [[11,.72,.2],[9,1,.3],[4,1.38,.22]].forEach(function(d){var h=side(d[0]),a=Q(h.b),b=Q(h.c),m=mid(a,b,.5),n=[-(b[1]-a[1])*.18,(b[0]-a[0])*.18];L.push({f:function(p){return bez(a,[m[0]+n[0],m[1]+n[1]],b,p)},t0:T.draw+d[1]-.04,t1:T.draw+d[1]+d[2],run:1,from:R*1.15})});
 var s=Q(STRIKE);L.push({f:function(p){var a=-1.2+p*6.9,r=R*(1.55+.12*Math.sin(p*5));return[s[0]+Math.cos(a)*r*1.1,s[1]+Math.sin(a)*r]},t0:T.draw+1.45,t1:T.draw+1.75,ring:1});return L}
function crossAt(p){var k=corner(),b=Q(STRIKE),c=M(.86,.1);return bez(k,c,b,p)}
function ink(l,t){var p=clamp((t-l.t0)/(l.t1-l.t0),0,1);if(p<=0)return;var a=1-ss(t,(l.off||T.head+.1)-.1,(l.off||T.head+.1)+.35);if(a<=0)return;
 g.save();g.globalAlpha=a;g.strokeStyle=l.ring?"#ffd9dc":"#fff";g.lineWidth=R*(l.ring?.15:.17);g.lineCap="round";g.lineJoin="round";g.shadowColor="rgba(8,26,50,.35)";g.shadowBlur=R*.25*DPR;if(l.run)g.setLineDash([R*.42,R*.42]);
 var A=l.f(0),n=46,q,pts=[];for(var i=0;i<=n*p;i++){q=l.f(i/n);if(l.from&&Math.hypot(q[0]-A[0],q[1]-A[1])<l.from)continue;pts.push([q[0]+Math.sin(i*.9)*R*.025,q[1]+Math.cos(i*.7)*R*.025])}
 if(pts.length>1){g.beginPath();pts.forEach(function(v){g.lineTo(v[0],v[1])});g.stroke();
  if(!l.ring){g.setLineDash([]);var e=pts[pts.length-1],b=pts[Math.max(0,pts.length-5)],w=Math.atan2(e[1]-b[1],e[0]-b[0]),z=R*.62;g.beginPath();g.moveTo(e[0]-Math.cos(w-.55)*z,e[1]-Math.sin(w-.55)*z);g.lineTo(e[0],e[1]);g.lineTo(e[0]-Math.cos(w+.55)*z,e[1]-Math.sin(w+.55)*z);g.stroke()}}g.restore()}
/* mjesto koje svi gledaju: prati crtu koja se crta, zatim loptu */
function tip(L,t){var t0=L[0].t0-.35,t1=L[L.length-1].t1,home=[W*(wide?.86:.7),H*(wide?.5:.45)],i,l;
 if(t<t0)return home;if(t<L[0].t0)return mid(home,L[0].f(0),ss(t,t0,L[0].t0));
 if(t>=t1){var b=ballAt(Math.min(t,T.net),layout(Math.min(t,T.net)));return mid(L[L.length-1].f(1),[b.x,b.y],ss(t,t1,t1+.35))}
 for(i=0;i<L.length;i++){l=L[i];if(t>=l.t0&&t<=l.t1)return l.f((t-l.t0)/(l.t1-l.t0));if(L[i+1]&&t>l.t1&&t<L[i+1].t0)return mid(l.f(1),L[i+1].f(0),ss(t,l.t1,L[i+1].t0))}return home}

/* ---------- raspored u trenutku t ---------- */
function photo(n){var i=PHOTO.indexOf(n),back=i<5,k=back?i-2:i-5-2.5,s=Math.min(W*(small?.145:.1),R*4.6);return[W/2+k*s,H-FH-R*(small?1.5:1.35)-(back?R*(small?3.3:2.95):0)]}
function where(p,team,i,t){var q=Q(p.a);if(p.b)q=mid(q,Q(p.b),ss(t,T.shift+i*.04,T.shift+.75+i*.04));
 if(p.c){var e=p.n===9&&!team?T.head:T.head-.06+rnd(i+team*20)*.2;q=mid(q,Q(p.c),ss(t,T.kick+.12+rnd(i+3)*.15,e))}
 if(t<T.kick&&t>T.shift+.8){var j=ss(t,T.shift+.8,T.shift+1.2);q=[q[0]+Math.sin(t*3.1+i*2+team)*R*.13*j,q[1]+Math.cos(t*2.6+i*1.7)*R*.13*j]}
 return q}
function layout(t){var all=[],i;
 HOME.forEach(function(p,i){var q,fix=0;
  if(p.n===7){var k=corner(),u=ss(t,T.shift,T.shift+.95),pop=ss(t,T.out,T.out+.4);q=t<T.shift?[start[0],lerp(-R*1.6,start[1],pop)]:bez(start,mid(start,k,.5).map(function(v,i){return v+(i?R*1.6:0)}),k,u);q=mid(q,Q([.9,.13]),ss(t,T.kick+.25,T.net));fix=1}
  else{q=where(p,0,i,t);if(p.n===9)fix=1}
  all.push({x:q[0],y:q[1],n:p.n,team:0,i:i,fix:fix})});
 AWAY.forEach(function(p,i){var q=where(p,1,i,t);if(p.n===1)q=mid(mid(q,Q([.972,.455]),ss(t,T.kick+.4,T.head)),Q([.985,.505]),ss(t,T.head+.1,T.net+.1));all.push({x:q[0],y:q[1],n:p.n,team:1,i:i,fix:p.n===1})});
 /* kružići se ne preklapaju, nego se guraju */
 for(var it=0;it<5;it++)for(i=0;i<all.length;i++)for(var j=i+1;j<all.length;j++){var a=all[i],b=all[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,m=R*2.12-d;if(m<=0||(a.fix&&b.fix))continue;var wa=a.fix?0:b.fix?1:.5;a.x-=dx/d*m*wa;a.y-=dy/d*m*wa;b.x+=dx/d*m*(1-wa);b.y+=dy/d*m*(1-wa)}
 all.forEach(function(d){
  /* spuštanje magneta na ploču */
  var at=T.set+d.i*.045+d.team*.2,e=clamp((t-at)/.4,0,1);d.a=ss(t,at,at+.18);d.s=lerp(1.9,1,1-Math.pow(1-e,3));if(d.n===7&&!d.team){d.a=t>T.out?1:0;d.s=1}
  if(d.team){d.a*=1-ss(t,T.line-.2,T.line+.45)}
  else if(t>T.net+.1){ /* slavlje oko strijelca, pa momčadska slika */
   var c=Q([.84,.44]),n=d.i*.571+(t-T.net)*1.5,rr=R*(d.n===9?0:3.5),hug=d.n===1||d.n===2||d.n===3?0:ss(t,T.net+.1,T.line-.05),f=photo(d.n),z=ss(t,T.line+d.i*.035,T.line+.95+d.i*.035);
   var X=lerp(d.x,c[0]+Math.cos(n)*rr,hug),Y=lerp(d.y,c[1]+Math.sin(n)*rr,hug);d.x=lerp(X,f[0],z);
   /* zalete se do navijača, malo se odbiju i skaču u valu zajedno s njima */
   var hop=Math.abs(Math.sin(t*4.6-Math.abs(f[0]-W/2)/W*3))*z;d.y=lerp(Y,f[1],z)+Math.sin(Math.PI*ss(t,T.line+.35,T.line+1.5))*R*1.3-hop*R*.75;d.s=lerp(1,small?1.4:1.35,z)*(1+.08*hop)}
  if(d.n===9&&!d.team)d.s*=1+.28*Math.exp(-Math.pow((t-T.head)*7,2))});
 return all}
function ballAt(t,all){var k=all[10],b=R*.46,K=corner(),s=Q(STRIKE),off=wide?[-R*1.05,R*.75]:[flip?R*.75:-R*.75,R*1.05];
 if(t<T.kick){var o=t<T.shift?[R*.95,R*.8]:off,m=ss(t,T.shift,T.shift+.5);return{x:k.x+lerp(R*.95,o[0],m),y:k.y+lerp(R*.8,o[1],m),r:b,h:0,rot:k.x*.05}}
 var p,q,c;if(t<T.head){p=(t-T.kick)/(T.head-T.kick);q=crossAt(p);c=1-p;return{x:q[0]+off[0]*c*c,y:q[1]+off[1]*c*c,r:b*(1+.75*Math.sin(Math.PI*p)),h:Math.sin(Math.PI*p),rot:p*14}}
 var e=Q(SHOT);p=clamp((t-T.head)/(T.net-T.head),0,1);q=mid(s,e,p);return{x:q[0],y:q[1],r:b*(1+.2*Math.sin(Math.PI*p)),h:.3*Math.sin(Math.PI*p),rot:14+p*8}}

/* trenerova bilješka u kutu: koji je korak na redu */
var STEPS=[[T.set,"Postava"],[T.shift,"Korner"],[T.draw+.65,"Utrčavanje"],[T.kick,"Ubačaj"],[T.head,"Udarac"],[T.net,"Gol!"]];
function note(t){var i=-1;STEPS.forEach(function(s,k){if(t>=s[0])i=k});if(i<0)return;var s=STEPS[i],a=ss(t,s[0],s[0]+.2)*(1-ss(t,T.line+.2,T.line+.6));if(a<=0)return;var h=small?34:42,x=small?14:Math.max(26,px*.6),y=H-h-(small?16:24),goal=i===5;
 g.save();g.globalAlpha=a;g.font="800 "+h*.38+"px Manrope,sans-serif";var w=g.measureText(s[1]).width+h*1.75;g.translate(x,y+(1-a)*8);g.shadowColor="rgba(8,26,50,.35)";g.shadowBlur=14*DPR;g.shadowOffsetY=5*DPR;g.fillStyle=goal?RED:IVORY;g.beginPath();g.arc(h/2,h/2,h/2,Math.PI/2,Math.PI*1.5);g.arc(w-h/2,h/2,h/2,-Math.PI/2,Math.PI/2);g.fill();g.shadowColor="transparent";
 g.fillStyle=goal?"#fff":RED;g.beginPath();g.arc(h/2,h/2,h*.34,0,7);g.fill();g.fillStyle=goal?RED:"#fff";g.textAlign="center";g.textBaseline="middle";g.font="900 "+h*.42+"px 'Big Shoulders Display',sans-serif";g.fillText(i+1,h/2,h*.53);
 g.fillStyle=goal?"#fff":NIGHT;g.textAlign="left";g.font="800 "+h*.38+"px Manrope,sans-serif";g.fillText(s[1],h*1.05,h*.53);g.restore()}

/* ---------- konfeti ---------- */
var conf=[];
function burst(){conf=[];var n=VW<700?110:210;for(var i=0;i<n;i++){var l=i%2;conf.push({x:l?-10:VW+10,y:VH*(.3+rnd(i)*.35),vx:(l?1:-1)*VW*(.18+rnd(i+.3)*.62),vy:-VH*(.55+rnd(i+.6)*.85),s:(VW<700?5:7)+rnd(i+.9)*7,c:[RED,"#ff8a94","#5b9bd8",IVORY,"#fff"][i%5],r:rnd(i+1.2)*6,vr:(rnd(i+1.5)-.5)*12,d:rnd(i+1.8)*.7,ph:rnd(i+2.1)*6})}}
function confetti(dt,t){if(!conf.length)return;var live=0;conf.forEach(function(p){if(p.d>0){p.d-=dt;live++;return}p.vx*=Math.pow(.22,dt);p.vy+=VH*1.05*dt;p.vy=Math.min(p.vy,VH*.2);p.x+=(p.vx+Math.sin(t*2+p.ph)*30)*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;if(p.y>VH+20)return;live++;
  m.save();m.translate(p.x,p.y);m.rotate(p.r);m.scale(1,Math.cos(t*5+p.ph));m.fillStyle=p.c;m.fillRect(-p.s/2,-p.s*.3,p.s,p.s*.6);m.restore()});if(!live)conf=[]}

/* ---------- ploča u trenutku t ---------- */
function plan(t,clock){g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H);
 var shake=t>T.net&&t<T.net+.5?Math.sin(t*70)*R*.12*(1-(t-T.net)*2):0;g.save();g.translate(shake,0);board(t);
 var L=lines(),all=layout(t),i,b;
 /* mjesto udarca zasvijetli */
 var z=ss(t,T.draw+1.45,T.draw+1.8)*(1-ss(t,T.head,T.head+.3));if(z>0){var s=Q(STRIKE);g.fillStyle="rgba(255,79,94,"+z*(.24+.08*Math.sin(clock*6))+")";g.beginPath();g.ellipse(s[0],s[1],R*1.75,R*1.6,0,0,7);g.fill()}
 L.forEach(function(l){ink(l,t)});
 /* valovi od gola */
 if(t>T.net&&t<T.net+1.2){var e=Q([1,.548]);for(i=0;i<3;i++){var w=clamp((t-T.net-i*.14)/.85,0,1);if(w<=0||w>=1)continue;g.strokeStyle="rgba(255,255,255,"+.7*(1-w)+")";g.lineWidth=R*.2*(1-w)+1;g.beginPath();g.arc(e[0],e[1],R*(1+w*8),0,7);g.stroke()}}
 var end=1-ss(t,T.line,T.line+.4);if(t>T.out&&end>0){b=ballAt(t,all);if(t>T.kick&&t<T.net+.1)for(i=14;i>0;i--){var tr=ballAt(Math.max(T.kick,t-i*.02),all);g.globalAlpha=.17*(1-i/15);g.fillStyle="#fff";g.beginPath();g.arc(tr.x,tr.y,tr.r*(1-i*.05),0,7);g.fill()}
  g.globalAlpha=.3*end;g.fillStyle="#081a32";g.beginPath();g.ellipse(b.x+R*(.12+b.h*.9),b.y+R*(.2+b.h*1.3),b.r,b.r*.85,0,0,7);g.fill();g.globalAlpha=1}
 all.sort(function(a,c){return c.team-a.team||a.y-c.y}).forEach(function(d){disc(d.x,d.y,d.n,d.team,d.s,d.a)});
 crowd(t,clock);
 if(b){g.globalAlpha=end;drawBall(b.x,b.y,b.r,b.rot);g.globalAlpha=1}
 note(t);g.restore()}

/* ---------- zgrada kluba, prostorija i svlačionica u 3D ---------- */
var cam={x:0,z:0,a:0},ca=1,sa=0,NEAR=12,crest=new Image(),cr=document.getElementById("crest");
if(cr){var cs=getComputedStyle(document.documentElement);crest.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="480" viewBox="0 0 100 120">'+cr.innerHTML.replace(/var\((--[\w-]+)[^)]*\)/g,function(a,n){return cs.getPropertyValue(n).trim()||"#3a7fc1"})+"</svg>")}
function V(x,y,z){x-=cam.x;z-=cam.z;return[x*ca+z*sa,y,x*sa-z*ca]}
function proj(x,y,z){var v=V(x,y,z),k=P/Math.max(v[2],1);return[VW/2+v[0]*k,CY+v[1]*k,k,v[2]]}
function path(pts){var q=pts.map(function(p){return V(p[0],p[1],p[2])}),o=[],i,a,b,k;for(i=0;i<q.length;i++){a=q[i];b=q[(i+1)%q.length];if(a[2]>=NEAR)o.push(a);if((a[2]>=NEAR)!==(b[2]>=NEAR)){k=(NEAR-a[2])/(b[2]-a[2]);o.push([lerp(a[0],b[0],k),lerp(a[1],b[1],k),NEAR])}}
 if(o.length<3)return false;m.beginPath();o.forEach(function(v){m.lineTo(VW/2+v[0]*P/v[2],CY+v[1]*P/v[2])});m.closePath();return true}
function face(p,c){if(path(p)){m.fillStyle=c;m.fill()}}
function front(z,x0,x1,y0,y1,c){face([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],c)}
function sideW(x,y0,y1,za,zb,c){face([[x,y0,za],[x,y0,zb],[x,y1,zb],[x,y1,za]],c)}
function flat(y,x0,x1,za,zb,c){face([[x0,y,za],[x1,y,za],[x1,y,zb],[x0,y,zb]],c)}
function text(z,x,y,s,str,c,max){var p=proj(x,y,z);if(p[3]<NEAR)return;m.fillStyle=c;m.font="900 "+s*p[2]+"px 'Big Shoulders Display',sans-serif";m.textAlign="center";m.textBaseline="middle";m.fillText(str,p[0],p[1],max?max*p[2]:undefined)}
function badge(z,x,y,h){var p=proj(x,y,z);if(p[3]>NEAR&&crest.naturalWidth)m.drawImage(crest,p[0]-h*.4167*p[2],p[1]-h/2*p[2],h*.8333*p[2],h*p[2])}
/* slika na stražnjem zidu; kad se pogled okreće, crta se u uskim okomitim trakama */
function pic(img,x0,x1,y0,y1,z){var iw=img.width,ih=img.height;if(Math.abs(sa)<.0005){var a=proj(x0,y0,z),b=proj(x1,y1,z);m.drawImage(img,a[0],a[1],b[0]-a[0],b[1]-a[1]);return}
 var n=260,i,p,q,r,w=iw/n;for(i=0;i<n;i++){p=proj(lerp(x0,x1,i/n),y0,z);q=proj(lerp(x0,x1,(i+1)/n),y0,z);r=proj(lerp(x0,x1,i/n),y1,z);if(p[3]<NEAR||q[3]<NEAR||p[0]>VW||q[0]<0)continue;
  m.save();m.transform((q[0]-p[0])/w,(q[1]-p[1])/w,0,(r[1]-p[1])/ih,p[0],p[1]);m.drawImage(img,i*w,0,Math.min(w+3,iw-i*w),ih,0,0,Math.min(w+3,iw-i*w),ih);m.restore()}}
/* dvokrilna vrata u zidu okrenutom prema nama; o = 0..1 koliko su otvorena (otvaraju se od nas) */
function leaves(z,hw,o,glass){[-1,1].forEach(function(s){var a=o*1.5,x=s*hw,w=hw*Math.cos(a),e=z-hw*Math.sin(a),hh=FL-DT;
 function q(u0,u1,v0,v1,c){var y0=DT+hh*v0,y1=DT+hh*v1;face([[x-s*w*u0,y0,lerp(z,e,u0)],[x-s*w*u1,y0,lerp(z,e,u1)],[x-s*w*u1,y1,lerp(z,e,u1)],[x-s*w*u0,y1,lerp(z,e,u0)]],c)}
 q(0,1,0,1,"#2a669f");q(.03,.985,.012,1,"#3372ae");q(.17,.83,.09,glass?.62:.4,NIGHT);q(.2,.8,.105,glass?.605:.385,glass?"#cfe4f7":"#e6f0fa");if(glass)q(.2,.8,.34,.36,NIGHT);q(.3,.42,.105,glass?.605:.385,"rgba(255,255,255,.4)");q(.17,.83,.7,.92,"#275f99");q(.86,.92,.44,.6,IVORY);q(.985,1,0,1,NIGHT)})}
/* zid s otvorom za vrata */
function doorWall(z,hw,ext,top,c,base){front(z,-ext,-hw,top,FL,c);front(z,hw,ext,top,FL,c);front(z,-hw,hw,top,DT,c);var b=FL-VH*.2;[[-ext,-hw],[hw,ext]].forEach(function(q){front(z,q[0],q[1],b,FL,base);front(z,q[0],q[1],b-VH*.016,b,RED)});
 var t=VH*.03;front(z,-hw-t,hw+t,DT-t,DT,NIGHT);front(z,-hw-t,-hw,DT-t,FL,NIGHT);front(z,hw,hw+t,DT-t,FL,NIGHT)}
function box(za,zb,wallC,floorC){flat(TP,-RW,RW,za,zb,"#f7efdd");flat(FL,-RW,RW,za,zb,floorC);sideW(-RW,TP,FL,za,zb,wallC);sideW(RW,TP,FL,za,zb,wallC);[-1,1].forEach(function(s){var b=FL-VH*.2;sideW(s*RW,b,FL,za,zb,DEEP);sideW(s*RW,b-VH*.016,b,za,zb,RED)});
 for(var z=za-P*.25;z>zb+P*.15;z-=P*.42){flat(TP+1,-RW*.42,RW*.42,z,z-P*.13,"#fff");flat(FL,-RW*.42,RW*.42,z,z-P*.13,"rgba(255,255,255,.14)")}}
function locker(s,z,w,c){var x=s*(RW-VH*.012),t=-VH*.24,b=FL-VH*.05;sideW(x,t-6,b+4,z,z-w,"#0f2c52");sideW(x-s,t,b,z-w*.04,z-w*.96,c);for(var i=0;i<4;i++)sideW(x-s*2,t+VH*(.04+i*.022),t+VH*(.048+i*.022),z-w*.25,z-w*.75,"rgba(8,26,50,.4)");sideW(x-s*2,VH*.12,VH*.19,z-w*.8,z-w*.88,IVORY);sideW(x-s*2,-VH*.1,-VH*.045,z-w*.32,z-w*.68,IVORY)}

/* igrači na klupi: broj, mjesto, boja kose i kože */
var SQUAD=[[8,"#33241c","#dba783"],[4,"#6d4a2f","#e3b48f"],[9,"#1f2330","#b97f58"],[10,"#4a2f1e","#dba783"],[3,"#a9793f","#ecc3a0"],[6,"#1f2330","#c98d67"]];
function coach(b,clock){var d=P*.9,h=small?VH*.6:VH*.72,z=-d,aside=small?ss(b,T.line,T.line+.9)*VH*.2:0,wx=Math.min(W/2+(wide?VH*.1:-VH*.01),VW/2*.98-(small?VH*.05:VH*.12))+aside,f=proj(wx,FL,z);if(f[3]<P*.2)return;var k=f[2],hh=h*k,x=f[0],y=f[1]+Math.sin(clock*1.7)*hh*.002,L=lines(),q=tip(L,b),p=proj(q[0]-W/2,BY-H/2+q[1],zB);
 var on=ss(b,T.set+.2,T.set+.8)*(1-ss(b,T.net,T.net+.25)),joy=ss(b,T.net+.05,T.net+.4)*(1-ss(b,T.sign,T.sign+.7)),hop=Math.abs(Math.sin(clock*6.5))*joy*hh*.03;y-=hop;
 /* ruka je opuštena i samo pokazuje prema ploči; smjer tek malo prati akciju */
 var sx=x-hh*.106,sy=y-hh*.785,base=small?-2.25:-2.62,an=base+clamp((Math.atan2(p[1]-sy,p[0]-sx)-base)*.3,-.16,.16)+Math.sin(clock*2.1)*.025,reach=hh*.262,rest=[x-hh*.155,y-hh*.5],point=[sx+Math.cos(an)*reach,sy+Math.sin(an)*reach],lh=mid(rest,point,on),rh=[x+hh*.12,y-hh*.53];
 lh=mid(lh,[x-hh*.2,y-hh*1.03],joy);rh=mid(rh,[x+hh*.2,y-hh*1.03],joy);
 window.NKsuit(m,x,y,hh,{lh:lh,rh:rh,suit:"#24487a",dark:"#183660",hair:"#5b4636",brow:"#4a382b",beard:"rgba(91,70,54,.5)",turn:-.9*on-.25,open:joy>.4||(on>.5&&Math.sin(clock*9)>.25&&b<T.kick),pin:1,bend:[joy>.5?-1:1,joy>.5?1:-1]});
 /* ispruženi kažiprst */
 if(on>.3){var fx=Math.cos(an),fy=Math.sin(an),q0=lh[0]+fx*hh*.018,q1=lh[1]+fy*hh*.018;m.strokeStyle="#dba783";m.lineCap="round";m.lineWidth=hh*.0125;m.beginPath();m.moveTo(q0,q1);m.lineTo(q0+fx*hh*.034*on,q1+fy*hh*.034*on);m.stroke()}}
function squad(b,clock){var d=P*.62,s=Math.min(VH*.185,VW*.19),y=VH*.255,z=-d,n=VW<700?3:VW<1100?4:6,sp=Math.min(s*1.36,VW*.6*.96/n),i,k,f,up=ss(b,T.net+.02,T.net+.35)*(1-ss(b,T.sign-.4,T.sign+.5));
 var seat=y+s*1.12,bw=sp*n/2+s*.2;if(proj(0,0,z)[3]<P*.12)return;front(z-8,-bw,bw,seat,seat+VH*.028,"#f1e5ca");front(z-8,-bw,bw,seat+VH*.028,seat+VH*.04,"#cdb98f");for(i=-1;i<2;i++)front(z-8,i*bw*.85-8,i*bw*.85+8,seat+VH*.04,FL,"#0f2c52");
 for(i=0;i<n;i++){k=SQUAD[i];f=proj((i-(n-1)/2)*sp,y,z);if(f[3]<P*.12)continue;var j=Math.abs(Math.sin(clock*7+i*1.3))*up,look=clamp((tip(lines(),b)[0]-W/2)/W,-.5,.5)*(b<T.net?1:0);
  window.NKback(m,f[0],f[1]-j*s*.22*f[2],s*f[2],{n:k[0],hair:k[1],skin:k[2],shirt:"#e5485a",trim:IVORY,ink:IVORY,up:up*(.75+.25*rnd(i)),w:Math.sin(clock*(1.1+rnd(i)*.5)+i*2)*.03+Math.sin(clock*7+i)*.1*up,turn:look*1.6+Math.sin(clock*.7+i*1.9)*.35})}}

/* ---------- cijeli prizor: s = sekunde od početka, e = 0..1 izlazak iz svlačionice ---------- */
function scene(s,dt,clock,e){var b=s-ENTER,i,z,gr;e=e||0;m.setTransform(DPR,0,0,DPR,0,0);m.clearRect(0,0,VW,VH);
 var w=ss(s,.3,ENTER+.75);cam.z=lerp(P*4.2,0,w);cam.x=0;cam.a=0;
 if(e>0){var u=ss(e,0,.5),go=ss(e,.4,1);cam.a=u*Math.PI/2;cam.z=lerp(cam.z,zd,u);cam.x=lerp(-RW*.42*u,RW+NEAR+8,go)}
 ca=Math.cos(cam.a);sa=Math.sin(cam.a);if(cam.x>RW-NEAR)return;
 if(cam.z>z2){gr=m.createLinearGradient(0,0,0,CY*1.3);gr.addColorStop(0,"#6aa6df");gr.addColorStop(1,"#dcebf8");m.fillStyle=gr;m.fillRect(0,0,VW,VH)}else{m.fillStyle="#e9dfc9";m.fillRect(0,0,VW,VH)}
 /* svlačionica */
 if(cam.z<z1&&e>0){doorWall(z1,DH,RW,TP,"#efe5d0",DEEP);leaves(z1,DH,0)}
 box(z1,zB,"#e8dcc3","#2f6ba8");front(zB,-RW,RW,TP,FL,"#efe5d0");front(zB,-RW,RW,FL-VH*.2,FL,DEEP);front(zB,-RW,RW,FL-VH*.216,FL-VH*.2,RED);
 var lw=P*.115,n=Math.floor((z1-zB)/lw)-1;for(i=n;i>=0;i--){z=zB+lw*(n-i+1.3);locker(-1,z,lw,i%4===1?"#d42e40":i%2?"#3372ae":BLUE);if(z<zd-EH-VH*.04||z-lw>zd+EH+VH*.04)locker(1,z,lw,i%4===2?"#d42e40":i%2?BLUE:"#3372ae")}
 /* ploča na zidu */
 if(s>1.2){plan(Math.max(b,0),clock);var fr=VH*.017;m.fillStyle="rgba(60,40,10,.2)";if(path([[-W/2-fr,BY-H/2+fr,zB],[W/2+fr*2.2,BY-H/2+fr,zB],[W/2+fr*2.2,BY+H/2+fr*3,zB],[-W/2-fr,BY+H/2+fr*3,zB]]))m.fill();
  front(zB,-W/2-fr,W/2+fr,BY-H/2-fr,BY+H/2+fr,NIGHT);front(zB,-W/2-fr*.4,W/2+fr*.4,BY-H/2-fr*.4,BY+H/2+fr*.4,"#dfe7f0");pic(cv,-W/2,W/2,BY-H/2,BY+H/2,zB);front(zB,-W*.16,W*.16,BY+H/2+fr*.6,BY+H/2+fr*1.5,"#c9d4e2")}
 /* vrata za izlaz u desnom zidu: iza njih je knjiga */
 var tr=VH*.03;sideW(RW-2,DT-tr,FL,zd+EH+tr,zd-EH-tr,NIGHT);var hole=[[RW-2,DT,zd+EH],[RW-2,DT,zd-EH],[RW-2,FL,zd-EH],[RW-2,FL,zd+EH]],op=ss(e,.3,.68);
 if(path(hole)){m.save();m.clip();m.globalCompositeOperation="destination-out";m.fillStyle="#000";m.fillRect(0,0,VW,VH);m.globalCompositeOperation="source-over";
  [-1,1].forEach(function(d){var a=op*1.5,z0=zd+d*EH,wz=EH*Math.cos(a),wx=EH*Math.sin(a),hh=FL-DT;function q(u0,u1,v0,v1,c){var y0=DT+hh*v0,y1=DT+hh*v1;face([[RW-2+wx*u0,y0,z0-d*wz*u0],[RW-2+wx*u1,y0,z0-d*wz*u1],[RW-2+wx*u1,y1,z0-d*wz*u1],[RW-2+wx*u0,y1,z0-d*wz*u0]],c)}
   q(0,1,0,1,"#2a669f");q(.03,.985,.012,1,"#3372ae");q(.17,.83,.09,.4,NIGHT);q(.2,.8,.105,.385,"#e6f0fa");q(.17,.83,.7,.92,DEEP);q(.86,.92,.44,.6,IVORY);q(.985,1,0,1,NIGHT)});m.restore()}
 if(e>0&&e<1){var sg=proj(RW-4,DT-VH*.1,zd);if(sg[3]>NEAR&&e>.12){m.save();m.globalAlpha=ss(e,.12,.3);m.translate(sg[0],sg[1]);var fs=VH*.075*sg[2];m.scale(Math.max(.05,sa),1);m.font="900 "+fs+"px 'Big Shoulders Display',sans-serif";m.textAlign="center";m.textBaseline="middle";m.fillStyle=DEEP;m.fillText("NAŠA PRIČA",0,0);m.restore()}}
 coach(b,clock);squad(b,clock);
 /* klupska prostorija */
 if(cam.z>z1){doorWall(z1,DH,RW,TP,"#efe5d0",DEEP);leaves(z1,DH,ss(s,1.55,2.5));var st=VH*.085;front(z1,-DH*.95,DH*.95,DT-VH*.155,DT-VH*.05,RED);text(z1,0,DT-VH*.1,st,"SVLAČIONICA","#fff",DH*1.7);
  box(z2,z1,"#efe5d0","#3a7fc1");
  /* slike i pehari na zidovima */
  [.16,.5].forEach(function(q,k){var a=lerp(z2,z1,q),c=P*.36;[-1,1].forEach(function(d){var x=d*(RW-3);sideW(x,-VH*.27,VH*.13,a,a-c,NIGHT);sideW(x-d,-VH*.25,VH*.11,a-c*.05,a-c*.95,IVORY);sideW(x-d*2,-VH*.225,VH*.085,a-c*.12,a-c*.88,(k+(d>0?1:0))%2?"#5b9bd8":"#ff8a94");sideW(x-d*3,-VH*.0,VH*.085,a-c*.12,a-c*.88,DEEP)})});
  badge(z1,-DH-VH*.2>-RW?-(DH+RW)/2:-RW,-VH*.06,Math.min(VH*.26,(RW-DH)*.7));badge(z1,(DH+RW)/2,-VH*.06,Math.min(VH*.26,(RW-DH)*.7))}
 /* pročelje */
 if(cam.z>z2){var X=VW*2.4,rf=-VH*.62;front(z2,-X,-DH,rf,FL,"#f1e7d2");front(z2,DH,X,rf,FL,"#f1e7d2");front(z2,-DH,DH,rf,DT,"#f1e7d2");front(z2,-X,X,rf-VH*.05,rf,NIGHT);front(z2,-X,X,rf,rf+VH*.014,RED);
  [[-X,-DH],[DH,X]].forEach(function(q){front(z2,q[0],q[1],FL-VH*.16,FL,DEEP)});
  for(i=0;i<5;i++)[-1,1].forEach(function(d){var x=d*(DH+VH*(.2+i*.44)),y0=DT+VH*.03,y1=VH*.24,r=VH*.15;front(z2,x-r-9,x+r+9,y0-9,y1+9,NIGHT);front(z2,x-r,x+r,y0,y1,"#a9d0f2");face([[x-r*.6,y0,z2],[x-r*.1,y0,z2],[x-r*.5,y1,z2],[x-r,y1,z2]],"rgba(255,255,255,.4)");front(z2,x-3,x+3,y0,y1,NIGHT);front(z2,x-r-14,x+r+14,y1+9,y1+VH*.03,IVORY)});
  var t2=VH*.03;front(z2,-DH-t2,DH+t2,DT-t2,DT,NIGHT);front(z2,-DH-t2,-DH,DT-t2,FL,NIGHT);front(z2,DH,DH+t2,DT-t2,FL,NIGHT);leaves(z2,DH,ss(s,.35,1.3),1);
  var ns=Math.min(VH*.15,VW*.245);text(z2,ns*.4,-VH*.46,ns,"NK OSNOVNO",DEEP);m.font="900 100px 'Big Shoulders Display',sans-serif";badge(z2,-m.measureText("NK OSNOVNO").width/200*ns-ns*.2,-VH*.465,ns*1.12);
  flat(FL,-VW*5,VW*5,z2+P*4,z2,"#7fb069");flat(FL,-DH*1.25,DH*1.25,z2+P*4,z2,"#e6d8ba");for(i=0;i<9;i++)flat(FL,-DH*1.25,DH*1.25,z2+P*.22*i+6,z2+P*.22*i,"rgba(120,90,40,.22)");
  [-1,1].forEach(function(d){for(var k=0;k<6;k++){var q=proj(d*(DH*1.25+VH*.16+k*VH*.25),FL-VH*.03,z2+P*.12);if(q[3]>NEAR){m.fillStyle=k%2?"#5f9550":"#6ba45b";m.beginPath();m.arc(q[0],q[1],VH*.1*q[2],Math.PI,0);m.fill()}}})}
 confetti(dt,clock)}

/* ---------- pokretanje ---------- */
var t=0,clock=0,last=0,raf=0,seen=true,shot=false,E=0,Eg=0,wrap=hero.parentNode,sheet=hero.querySelector(".tifo"),bookEl=document.querySelector("#prica .book"),turnEl=document.querySelector("#prica .turn");
var ARRIVE=ENTER+.75,END=ENTER+T.end;
function sign(on){hero.classList.toggle("signed",on);again.querySelector("span").textContent=on?"Pogledaj ponovno":"Preskoči"}
/* skrolanje kroz naslovnicu: 0 = pred pločom, 1 = izašli smo k knjizi */
function read(){var lead=wrap.classList.contains("enter")?wrap.offsetHeight-hero.offsetHeight:0;if(lead<40){Eg=0;return}
 var y=(parseFloat(getComputedStyle(hero).top)||0)-wrap.getBoundingClientRect().top;Eg=clamp(y/lead,0,1);if(y>lead+innerHeight*.25)E=1}
function dress(){var o=clamp(1-E*7,0,1);sheet.style.opacity=again.style.opacity=o;again.style.pointerEvents=o<.5?"none":"";hero.style.visibility=E>=.999?"hidden":"";if(bookEl)bookEl.style.scale=E>0&&E<1?lerp(.5,1,ss(E,.35,1)).toFixed(4):"";if(turnEl)turnEl.style.opacity=E<1&&!calm?ss(E,.85,1):""}
function loop(n){raf=0;if(!last)last=n;var dt=Math.min(.05,(n-last)/1000);last=n;clock+=dt;
 var hurry=Eg>.02&&t<ARRIVE?5:1; /* tko odmah skrola, brže uđe */
 t+=dt*hurry*(t-ENTER>T.head-.14&&t-ENTER<T.head+.08?.45:1); /* kratko usporenje na udarcu */
 if(t>=ARRIVE||E>0){var d=Eg-E,k=(1-Math.exp(-dt*7))*d,c=dt*1.5;E+=clamp(k,-c,c);if(Math.abs(Eg-E)<.0006)E=Eg}
 if(t>ENTER+T.sign&&!shot){shot=true;sign(true);if(E<.1)burst()}
 dress();if(E<1)scene(t,dt,clock,E);if(seen&&!document.hidden&&!(E===1&&Eg===1))raf=requestAnimationFrame(loop)}
function go(){if(!raf&&!calm){last=0;raf=requestAnimationFrame(loop)}}
function finish(){t=END;if(!shot){shot=true;burst()}sign(true);go()}
function replay(){t=0;shot=false;conf=[];sign(false);scrollTo({top:0,behavior:"smooth"});go()}
again.onclick=function(){if(shot)replay();else finish()};
/* klik na "O klubu" dok smo već ovdje: ulazak krene ispočetka, bez učitavanja stranice */
if(!calm)document.querySelector('.nav a[href="o-klubu.html"]').addEventListener("click",function(e){if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();if(bar.classList.contains("open"))document.getElementById("burger").click();replay()});
size();addEventListener("resize",function(){size();if(calm)scene(END+2,0,1);else{read();go()}});
if(calm){again.hidden=true;hero.classList.add("signed");var still=function(){size();scene(END+2,0,1)};still();if(document.fonts)document.fonts.ready.then(still);return}
sign(false);read();if(Eg>0||scrollY>innerHeight){t=END;shot=true;sign(true);E=Eg}
addEventListener("scroll",function(){if(seen||E!==Eg){read();go()}},{passive:true});
new IntersectionObserver(function(e){seen=e[e.length-1].isIntersecting;read();go()}).observe(hero);
document.addEventListener("visibilitychange",go);
if(document.fonts)document.fonts.ready.then(size);go();
/* za provjeru izgleda: NKuvod(sekunda, izlazak) zaustavi prizor */
window.NKuvod=function(s,e){cancelAnimationFrame(raf);raf=1;sign(s>ENTER+T.sign);E=e||0;dress();scene(s,0,s,E)};
window.NKuvodIdi=function(){raf=0;go()};
})();
