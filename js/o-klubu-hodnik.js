/* KLUPSKI HODNIK: skrolanje je hodanje. Zidove, pod, strop i vrata crta <canvas>, a uokvirene slike su obični HTML
   postavljen u isti 3D prostor (iste mjere i ista kamera). Redom: Važni trenuci (desni zid), Naša svlačionica (lijevi),
   Naše vrijednosti (desni), pa vrata prema terenu. Nova slika = novi element s klasom "hi" u o-klubu.html.
   Mjere hodnika: x lijevo-desno, y gore-dolje (0 = visina očiju), z u dubinu (negativno = dalje). */
(function(){
"use strict";
var hall=document.getElementById("hodnik");if(!hall||!document.body.classList.contains("live"))return;
var $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var stage=hall.querySelector(".hall-stage"),world=hall.querySelector(".hall-world"),cv=hall.querySelector(".hall-cv"),g=cv.getContext("2d",{alpha:false}),
 rail=hall.querySelector(".rail"),fill=rail.querySelector("i"),roll=rail.querySelector(".roll"),rollIn=roll.querySelector("svg"),offer=hall.querySelector(".offer"),frame=offer.parentNode,grip=offer.querySelector(".grip"),cuff=grip.querySelector("g"),track=hall.querySelector(".track"),kids=$$(".hs,.hi",world),exit=hall.querySelector(".hx");
function clamp(v,a,z){return v<a?a:v>z?z:v}
/* LAGANI NAČIN za mobitele, tablete i sporija računala: isti hodnik, ali se u hodu ništa na slikama ne crta iznova.
   Uključi se na dodirnim ekranima, a na ostalima sam čim primijeti da sličice kasne. */
var lite=matchMedia("(pointer:coarse)").matches||innerWidth<700,cut=0;
function goLite(){lite=true;document.body.classList.add("lite")}
if(lite)goLite();
$$(".gls",world).forEach(function(e){var b=document.createElement("b");e.appendChild(b);e.closest(".hi")._sh=b});
function lerp(a,b,p){return a+(b-a)*p}
function ss(v,a,b){var p=clamp((v-a)/(b-a),0,1);return p*p*(3-2*p)}
var TOP=-350,FLOOR=430,RAIL=292; /* strop, pod i vrh plave obloge */
var iE=0,zP=0,dP=1;
var W,H,CY,P,DPR,CW,DW,zE,small,stops=[],decor=[],lampN=0,S=0,goal=0,raf=0,last=0,seen=false,mx=0,mxT=0,cam={x:0,z:0,a:0};

/* ---------- raspored ---------- */
function put(el,x,y,z,r){el._z=z;el._t="translate3d("+x.toFixed(1)+"px,"+y+"px,"+z.toFixed(1)+"px) rotateY("+r+"deg) translate(-50%,-50%)";el.style.transform=el._t}
function size(){
 W=stage.clientWidth;H=stage.clientHeight;small=W<700;DPR=Math.max(1,Math.min(lite?1.5:1.75,devicePixelRatio||1)-cut);still.ok=false;cv.width=W*DPR;cv.height=H*DPR;CY=(H-54)/2;
 P=small?H*.88:Math.max(W*.7,H*.95);
 var iw=small?336:690,ih=small?530:680,D=P*Math.max(small?1:.96,ih/(H-84),iw/(W*.95)),th=(small?72:65)*Math.PI/180,DS=P*Math.max(1.02,(small?330:350)/CY,(small?350:760)/(W*.95));
 var side=D*Math.sin(th),fwd=D*Math.cos(th),step=small?600:930,z,qf=-1e9,i,sec=0;
 CW=side+Math.max(small?170:300,side*.36);DW=small?185:270;stops=[];decor=[];
 var s=1,zs=[],prev=null;
 kids.forEach(function(el){
  if(el.classList.contains("hs")){sec++;s=sec===2?-1:1;
   z=prev===null?-DS:prev.z-DS-(small?260:420);put(el,0,small?-236:-248,z,0);stops.push({x:0,z:z+DS,a:0,el:[el]});zs.push(z);prev={z:z+DS,w:z,sign:1};return}
  /* natpis na zidu: prvi prije hodanja, drugi (izjava) nakon vrijednosti, na suprotnom zidu */
  if(el.classList.contains("hw")){var ws=Number(el.dataset.side)||1,wf=prev===null?-fwd:prev.f-(small?760:1150);put(el,ws*(CW/2-3),-20,wf,-90*ws);stops.push({x:ws*(CW/2-side),z:wf+fwd,a:ws*th,el:[el]});if(prev===null)prev={z:wf+fwd};else{qf=wf;prev={z:wf+fwd,f:wf}}return}
  var pair=!small&&el.classList.contains("kit")&&prev.kit===1;
  if(pair){put(el,s*(CW/2-3),-8,prev.f-370,-90*s);var c=prev.f-185,st=stops[stops.length-1];st.z=c+fwd;st.el.push(el);prev={z:c+fwd,f:prev.f-370,kit:2};return}
  var f=prev.sign?Math.min(prev.w-(small?120:260),prev.z-fwd-420):prev.f-(el.classList.contains("kit")?(small?step:640):step);
  put(el,s*(CW/2-3),-8,f,-90*s);stops.push({x:s*(CW/2-side),z:f+fwd,a:s*th,el:[el]});prev={z:f+fwd,f:f,kit:el.classList.contains("kit")?1:0}});
 zE=prev.z-P*1.9-(small?300:400);stops.push({x:0,z:zE+P*(small?1.06:1.04),a:0,el:[exit]});put(exit,0,-262,zE+4,0);iE=stops.length-1;
 /* na terenu: predsjednik čeka s papirom; zadnja stanica podigne papir pred nas */
 zP=zE-(small?1500:1900);dP=P*800/(H*(small?.74:.86));stops.push({x:0,z:zP+dP,a:0,el:[]},{x:0,z:zP+dP*.94,a:0,el:[]});
 stops.forEach(function(st,i){st.el.forEach(function(e){e._s=i})});
 /* ukrasi na zidu nasuprot slikama */
 [-60,-560].forEach(function(o,i){decor.push({t:i?"door":"pen",s:-1,z:zs[0]+o})});
 for(i=1;i<9;i++)decor.push({t:i===5?"door":"pen",s:-1,z:zs[0]-560-i*330,c:i});
 var nl=Math.max(2,Math.min(14,Math.floor((zs[1]-zs[2]-620)/134)));for(i=0;i<nl;i++)decor.push({t:"lock",s:1,z:zs[1]-120-i*134,c:i});
 decor.push({t:"bench",s:1,z:zs[1]-120+67,l:nl*134});
 for(i=0;i<12;i++)decor.push({t:"scarf",s:-1,z:zs[2]-120-i*210,c:i});
 decor=decor.filter(function(d){return d.s>0||d.z>zs[1]+120||(d.z<zs[2]&&d.z>qf+(small?300:520))});
 decor.sort(function(a,b){return a.z-b.z});
 hall.style.setProperty("--n",stops.length-1);stage.style.perspective=P+"px";stage.style.perspectiveOrigin="50% "+CY+"px";
 marks();curB=-1;railW=rail.clientWidth;top1=null;read();S=goal;G=want()?GE:0;draw()}

/* ---------- kamera ---------- */
function look(s){var i=clamp(Math.floor(s),0,stops.length-2),u=clamp(s-i,0,1),a=stops[i],b=stops[i+1],e=i>=iE?u:lerp(u,u*u*u*(10-15*u+6*u*u),.82),same=a.a&&a.a===b.a;
 cam.x=lerp(a.x,b.x,e);cam.z=lerp(a.z,b.z,e);cam.a=lerp(a.a,b.a,e);
 if(same)cam.a*=1-.42*Math.pow(Math.sin(Math.PI*u),2); /* u hodu se pogleda naprijed, pred slikom se okrene prema njoj */
 cam.a+=mx*.035;cam.y=i>=iE?(i===iE?Math.sin(cam.z/52)*4.5*Math.sin(Math.PI*u):0):Math.sin(cam.z/95)*3*Math.sin(Math.PI*u)}

/* ---------- crtanje hodnika ---------- */
var ca,sa,NEAR=14;
function V(p){var x=p[0]-cam.x,z=p[2]-cam.z;return[x*ca+z*sa,p[1]-cam.y,x*sa-z*ca]}
var bat=false;
function path(pts){var q=pts.map(V),o=[],i,a,b,k,x,y,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(i=0;i<q.length;i++){a=q[i];b=q[(i+1)%q.length];if(a[2]>=NEAR)o.push(a);if((a[2]>=NEAR)!==(b[2]>=NEAR)){k=(NEAR-a[2])/(b[2]-a[2]);o.push([lerp(a[0],b[0],k),lerp(a[1],b[1],k),NEAR])}}
 if(o.length<3)return false;
 for(i=0;i<o.length;i++){a=o[i];x=W/2+a[0]*P/a[2];y=CY+a[1]*P/a[2];a[0]=x;a[1]=y;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 if(x1<0||x0>W||y1<0||y0>H)return false; /* izvan ekrana */
 if(!bat)g.beginPath();g.moveTo(o[0][0],o[0][1]);for(i=1;i<o.length;i++)g.lineTo(o[i][0],o[i][1]);g.closePath();return true}
function face(pts,c){if(path(pts)&&!bat){g.fillStyle=c;g.fill()}}
/* više ploha iste boje odjednom: jedno bojanje umjesto deset */
function many(c,fn){g.beginPath();bat=true;fn();bat=false;g.fillStyle=c;g.fill()}
function wall(s,y0,y1,z0,z1,c,o){var x=s*(CW/2-(o||0));face([[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]],c)}
function flat(y,x0,x1,z0,z1,c){face([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],c)}
function front(z,x0,x1,y0,y1,c){face([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],c)}
var DEC={
 pen:function(d){var x=d.s*(CW/2-4),z=d.z,c=(d.c||0)%2?"#3a7fc1":"#d42e40";function t(w,h,y,f){face([[x,y,z+w],[x,y,z-w],[x,y+h,z]],f)}
  wall(d.s,-206,-198,z+62,z-62,"#143764",5);t(56,190,-198,"#fcf6ea");t(47,160,-192,c);wall(d.s,-150,-138,z+34,z-34,"#fcf6ea",6)},
 door:function(d){var z=d.z,s=d.s;wall(s,-180,FLOOR,z+128,z-128,"#143764",3);wall(s,-164,FLOOR,z+112,z-112,"#2a669f",4);wall(s,-120,60,z+72,z-72,"#143764",5);wall(s,-112,52,z+64,z-64,"#cfe2f4",6);wall(s,-112,52,z+20,z-4,"rgba(255,255,255,.55)",6);wall(s,120,370,z+72,z-72,"#235587",5);wall(s,96,108,z-60,z-98,"#fcf6ea",8)},
 lock:function(d){var z=d.z,s=d.s,i;wall(s,-196,FLOOR-30,z+67,z-67,"#0f2c52",3);wall(s,-188,FLOOR-40,z+62,z-62,d.c%4===1?"#d42e40":d.c%2?"#3372ae":"#3a7fc1",5);
  many("rgba(8,26,50,.4)",function(){for(i=0;i<4;i++)wall(s,-160+i*16,-154+i*16,z+36,z-36,"",6)});wall(s,90,140,z-38,z-46,"#fcf6ea",7);wall(s,-70,-34,z+24,z-24,"#fcf6ea",6)},
 bench:function(d){var a=d.s*(CW/2-6),b=d.s*(CW/2-104),z=d.z,e=z-d.l,i;for(i=0;i<=d.l;i+=268)front(z-i,Math.min(a,b)+12,Math.max(a,b)-12,350,FLOOR,"#0f2c52");
  flat(336,a,b,z,e,"#f1e5ca");face([[b,336,z],[b,336,e],[b,356,e],[b,356,z]],"#cdb98f")},
 scarf:function(d){var z=d.z,s=d.s,r=d.c%2,i;wall(s,-176,-160,z+10,z-10,"#143764",6);wall(s,-160,112,z+27,z-27,r?"#3a7fc1":"#fcf6ea",7);many(r?"#fcf6ea":"#d42e40",function(){for(i=1;i<8;i+=2)wall(s,-160+i*34,-125+i*34,z+27,z-27,"",7)});wall(s,112,128,z+27,z-27,"#143764",7)}};
/* dok stojimo na terenu, teren se ne crta iznova nego se koristi gotova slika; miče se samo predsjednik */
var still={cv:document.createElement("canvas"),ok:false};
function field(){if(S!==goal||mx!==mxT){still.ok=false;pitch();return}
 if(!still.ok){pitch();still.cv.width=cv.width;still.cv.height=cv.height;still.cv.getContext("2d").drawImage(cv,0,0);still.ok=true}else g.drawImage(still.cv,0,0,W,H)}
/* teren: tribina s navijačima, reflektori, gol i zastavice */
function pitch(){var i,j,k,gr=g.createLinearGradient(0,0,0,CY);gr.addColorStop(0,"#5b9bd8");gr.addColorStop(1,"#dcebf8");g.fillStyle=gr;g.fillRect(0,0,W,H);
 var zs=zE-6200,X=5200;[-1,1].forEach(function(s){var x=s*(small?1500:2900);front(zs-50,x-26,x+26,-1750,FLOOR,"#e9eef4");front(zs-50,x-330,x+330,-2050,-1740,"#143764");many("#fffaf0",function(){for(i=0;i<4;i++)for(j=0;j<2;j++)front(zs-49,x-290+i*150,x-170+i*150,-2020+j*140,-1910+j*140)})});
 front(zs,-X,X,-560,FLOOR,"#275f99");front(zs,-X,X,-900,-840,"#143764");front(zs,-X,X,-840,-815,"#ff4f5e");front(zs+2,-X,X,-815,-560,"#1d487a");many("#e9eef4",function(){for(i=-6;i<7;i++)front(zs+4,i*800-14,i*800+14,-840,-420)});
 /* navijači: po redovima, svaka boja odjednom */
 var p,c=["#ff4f5e","#fcf6ea","#5b9bd8","#143764","#d42e40"],ix=[0,1,2,3,1,4],m,x,y;for(j=0;j<4;j++)for(m=0;m<5;m++){g.fillStyle=c[m];g.beginPath();for(i=-26;i<27;i++){if(ix[(i*i+j*3+60)%6]!==m)continue;p=V([i*190+(j%2)*95+Math.sin(i*7+j)*26,-560+j*175,zs+10+j*40]);if(p[2]<NEAR)continue;k=P/p[2];x=W/2+p[0]*k;y=CY+p[1]*k;if(x<-20||x>W+20)continue;g.moveTo(x+32*k,y-62*k);g.arc(x,y-62*k,32*k,0,7);g.moveTo(x+62*k,y+62*k);g.ellipse(x,y+62*k,62*k,84*k,0,0,7)}g.fill()}
 front(zs+220,-X,X,170,FLOOR,"#fcf6ea");front(zs+221,-X,X,170,190,"#ff4f5e");
 flat(FLOOR,-7000,7000,zE+(cam.z<zE?3000:0),zs+220,"#3a7fc1");for(i=-6;i<14;i+=2)flat(FLOOR,-7000,7000,Math.min(zE-i*450,cam.z<zE?1e9:zE),zE-(i+1)*450,"rgba(255,255,255,.09)");
 flat(FLOOR,-7000,7000,zE-700,zE-724,"#fff");k=zE-4600;flat(FLOOR,-7000,7000,k,k-26,"#fff");many("rgba(255,255,255,.5)",function(){for(i=1;i<13;i++)front(k-90,-760+i*117-2,-760+i*117+2,FLOOR-560,FLOOR);for(i=1;i<6;i++)front(k-90,-760,760,FLOOR-560+i*93-2,FLOOR-560+i*93+2)});
 [-760,760].forEach(function(x){front(k,x-16,x+16,FLOOR-580,FLOOR,"#fff")});front(k,-776,776,FLOOR-596,FLOOR-564,"#fff")}
/* PREDSJEDNIK PRUŽA PAPIR. Pokret teče u vremenu (G, u sekundama), a ne po skrolu, pa ima prirodan ritam:
   pogleda papir i malo ga privuče, prenese težinu i nagne se, rame povede ruku, lakat se ispruži, papir malo kasni za šakom
   i umiri se, a on podigne pogled prema nama i kimne. Na širokom ekranu drži papir za desni rub, na užem odozgo.
   hand: x, y = mjesto gdje šaka drži rub papira (od sredine pozornice), a = to mjesto na papiru, s = veličina papira, u = mjera šake,
   r = kut šake, w = kut podlaktice prema šaci, rot i tilt = okret i naklon papira. */
var hand={on:false},G=0,GE=2.3,clk=0,hold=null,sway=1;
function mj(t,a,b){var u=clamp((t-a)/(b-a),0,1);return u*u*u*(10-15*u+6*u*u)}
function left(s){var i=clamp(Math.floor(s),0,stops.length-2);return lerp(stops[i].z,stops[i+1].z,clamp(s-i,0,1))-stops[stops.length-1].z}
function want(){return pull&&S>iE+.2&&left(S)<560} /* papir krene kad smo mu na korak-dva */
function out(){return cam.z<=zE+NEAR&&hand.on}
/* rukav: gladak obris preko ramena, lakta i zapešća */
function sleeve(a,e,b,wa,we,wb,col){var L=[],R=[],i,u,q,x,y,dx,dy,l,w,m1=[lerp(a[0],e[0],.62),lerp(a[1],e[1],.62)],m2=[lerp(e[0],b[0],.38),lerp(e[1],b[1],.38)];
 function put(x,y,dx,dy,w){l=Math.hypot(dx,dy)||1;L.push([x-dy/l*w,y+dx/l*w]);R.push([x+dy/l*w,y-dx/l*w])}
 for(i=0;i<=5;i++){u=i/5;put(lerp(a[0],m1[0],u),lerp(a[1],m1[1],u),e[0]-a[0],e[1]-a[1],lerp(wa,we*1.02,u))}
 for(i=1;i<8;i++){u=i/8;q=1-u;x=q*q*m1[0]+2*q*u*e[0]+u*u*m2[0];y=q*q*m1[1]+2*q*u*e[1]+u*u*m2[1];dx=q*(e[0]-m1[0])+u*(m2[0]-e[0]);dy=q*(e[1]-m1[1])+u*(m2[1]-e[1]);put(x,y,dx,dy,we*(1.02+.05*Math.sin(Math.PI*u)))}
 for(i=0;i<=5;i++){u=i/5;put(lerp(m2[0],b[0],u),lerp(m2[1],b[1],u),b[0]-e[0],b[1]-e[1],lerp(we*1.02,wb,u))}
 function poly(A,B){g.beginPath();A.forEach(function(p){g.lineTo(p[0],p[1])});B.slice().reverse().forEach(function(p){g.lineTo(p[0],p[1])});g.closePath();g.fill()}
 g.fillStyle=col;g.beginPath();g.arc(a[0],a[1],wa,0,7);g.fill();poly(L,R);
 /* donja strana rukava je u sjeni */
 var low=L[9][1]>R[9][1]?L:R,mid=L.map(function(p,i){return[lerp(p[0],R[i][0],low===L?.3:.7),lerp(p[1],R[i][1],low===L?.3:.7)]});g.fillStyle="rgba(8,26,50,.2)";poly(low,mid);
 /* nabori na pregibu lakta */
 var up=low===L?R:L;g.strokeStyle="rgba(8,26,50,.3)";g.lineCap="round";g.lineWidth=we*.11;[8,10].forEach(function(j,n){g.beginPath();g.moveTo(up[j][0],up[j][1]);g.quadraticCurveTo(lerp(up[j][0],mid[j][0],.4)+we*.12,lerp(up[j][1],mid[j][1],.4),lerp(up[j][0],mid[j][0],.75-n*.2),lerp(up[j][1],mid[j][1],.75-n*.2));g.stroke()})}
function boss(){var side=W>=980,ow=offer.offsetWidth,oh=offer.offsetHeight,kE=P/(dP*.94),hE=780*kE,t=G,
 v=V([side?(W*.39+ow/2-W/2+hE*.4)/kE:small?70:120,FLOOR,zP]);hand.on=v[2]>P*.2;if(!hand.on)return;
 var k=P/v[2],h=780*k,x=W/2+v[0]*k,y=CY+v[1]*k,c1=h/100,bre=Math.sin(clk*1.7),
  back=mj(t,0,.38)*(1-mj(t,.38,.8)),go1=mj(t,.3,1.05),set=mj(t,1.05,1.9),
  lean=side?.012*back-.075*go1+.04*set:.008*back-.035*go1+.02*set,hip=(side?-1.5:-.8)*mj(t,.2,.95)+.5*set+Math.sin(clk*.6)*.12,br=.22*bre+.25,lead=mj(t,.25,.85)-.35*set;
 function at(px,py){var a=Math.cos(lean),b=Math.sin(lean),qy=py+44;return[x+(px*a-qy*b+hip)*c1,y+(px*b+qy*a-44-br)*c1]}
 var sh=at(-10.2-lead*1.3,-78+lead*.7),sx=x-h*.1,sy=y-h*.775,A,a0,a1,bend;
 if(side){A=[ow/2,-oh*.25];a0=[sx-h*.12,sy+h*.2];a1=[W*.39+ow/2,H/2+Math.min(8,H/2-oh/2-14)-oh*.25];bend=[a0[0]+h*.02,lerp(a0[1],a1[1],.35)+h*.05]}
 else{var top=Math.min(sy+h*.27,H-oh-(small?22:26));a1=[sx-h*.03,top];A=[clamp(a1[0]-W/2,-ow*.4,ow*.4),-oh/2];a1[0]=W/2+A[0];a0=[sx-h*.02,sy+h*.19];bend=[a0[0]-h*.05,a0[1]-h*.01]}
 /* šaka: malo k sebi, pa u luku naprijed s dugim usporavanjem */
 var u0=clamp((t-.32)/1.13,0,1),q=Math.pow(u0,.82);q=q*q*q*(10-15*q+6*q*q);
 var hx=(1-q)*(1-q)*a0[0]+2*q*(1-q)*bend[0]+q*q*a1[0]+back*h*(side?.022:0),hy=(1-q)*(1-q)*a0[1]+2*q*(1-q)*bend[1]+q*q*a1[1]-back*h*.012+(1-q)*bre*h*.0016;
 var pz=mj(t,.4,1.5),s=lerp(h*.27/ow,1,pz),u=h*.0021*lerp(1,1.3,pz),base=side?0:-Math.PI/2,r=base,wx,wy,ex,ey,ez,fa,n;
 /* ruka u prostoru: kosti su uvijek jednako duge, a dio pružanja ide prema nama */
 for(n=0;n<3;n++){wx=hx+Math.cos(r)*33*u;wy=hy+Math.sin(r)*33*u;
  var U=h*.158,Lb=h*.15,X=wx-sh[0],Y=wy-sh[1],flat2=X*X+Y*Y,want3=lerp(h*.2,h*.288,q),Z=Math.sqrt(Math.max(h*h*.0036,want3*want3-flat2)),D=Math.sqrt(flat2+Z*Z),sc=Math.max(1,D/(U+Lb-h*.002));U*=sc;Lb*=sc;
  var a=(U*U+D*D-Lb*Lb)/(2*D),ra=Math.sqrt(Math.max(0,U*U-a*a)),nx=X/D,ny=Y/D,nz=Z/D,px=side?.35:-.75,py=1,dot=px*nx+py*ny,qx=px-dot*nx,qy=py-dot*ny,qz=-dot*nz,ql=Math.hypot(qx,qy,qz)||1;
  ex=sh[0]+nx*a+qx/ql*ra;ey=sh[1]+ny*a+qy/ql*ra;ez=nz*a+qz/ql*ra;fa=Math.atan2(ey-wy,ex-wx);
  var df=fa-base;while(df>Math.PI)df-=2*Math.PI;while(df<-Math.PI)df+=2*Math.PI;r=base+clamp(df*.5,-.62,.62)}
 g.save();g.fillStyle="rgba(8,26,50,.28)";g.beginPath();g.ellipse(x+hip*c1*.5,y,h*.18,h*.02,0,0,7);g.fill();g.restore();
 var down=mj(t,0,.35)*(1-mj(t,.95,1.45)),nodd=Math.sin(Math.PI*clamp((t-1.55)/.6,0,1)),bl=clk%4.3,blink=Math.max(bl<.16?Math.sin(bl/.16*Math.PI):0,Math.sin(Math.PI*clamp((t-.98)/.2,0,1)));
 var rest=at(13.8+go1*.8-set*.3,-47-go1*1.2+set*.5);
 window.NKsuit(g,x,y,h,{suit:"#1d3f6b",dark:"#143764",hair:"#c9ccd1",brow:"#9a9da3",pin:true,turn:(side?-.35:-.1)-(side?.75:.3)*down,dip:.9*down+.55*nodd,nod:-lean*.55-(side?.05:.02)*down+.012*Math.sin(clk*.8),blink:blink,smile:mj(t,1.1,1.7),lean:lean,hip:hip,br:br,rh:rest});
 var f=function(z){return 1+z/h*.75};
 sleeve(sh,[ex,ey],[wx+Math.cos(fa)*8*u,wy+Math.sin(fa)*8*u],h*.037,h*.031*f(ez),12.5*u,"#214672");
 /* papir se zaljulja oko šake i smiri */
 var w=Math.max(0,t-.36),swing=sway*5.5*Math.sin(w*5.2)*Math.exp(-w*1.9)*(1-mj(t,1.6,GE));
 hand.x=hx-W/2;hand.y=hy-H/2;hand.a=A;hand.s=s;hand.u=u;hand.r=r;hand.w=fa-r;hand.rot=t>=GE?0:(side?-4:-2)*(1-mj(t,.5,1.6))+(side?swing:swing*.6)+(1-q)*bre*.35;hand.tilt=t>=GE?0:24*(1-mj(t,.55,1.7))}
function paper(o){var inside=cam.z>zE+NEAR,a=!hand.on||(inside&&o<=0)?0:1,end=G>=GE,clip="none";
 /* iz hodnika se papir vidi samo kroz otvor vrata, kao i predsjednik: krila vrata i zid ga zaklanjaju */
 if(inside&&a){var c=V([-DW,-170,zE]),e=V([DW,FLOOR,zE]),L=W/2+c[0]*P/c[2],R=W/2+e[0]*P/e[2],an=o*1.75,co=Math.cos(an);
  if(co>0){var f=V([-DW+DW*co,0,zE-DW*Math.sin(an)]),h=V([DW-DW*co,0,zE-DW*Math.sin(an)]);L=Math.max(L,W/2+f[0]*P/f[2]);R=Math.min(R,W/2+h[0]*P/h[2])}
  clip="inset("+Math.max(0,CY+c[1]*P/c[2]).toFixed(1)+"px "+Math.max(0,W-R).toFixed(1)+"px "+Math.max(0,H-CY-e[1]*P/e[2]).toFixed(1)+"px "+Math.max(0,L).toFixed(1)+"px)"}
 frame.style.clipPath=clip;offer.style.visibility=a>0?"visible":"hidden";offer.style.opacity=a;
 if(hand.on){var A=hand.a,x=hand.x-A[0]-offer.offsetWidth/2,y=hand.y-A[1]-offer.offsetHeight/2;offer.style.transformOrigin="calc(50% + "+A[0].toFixed(1)+"px) calc(50% + "+A[1].toFixed(1)+"px)";
  offer.style.transform="translate("+(end?Math.round(x):x.toFixed(1))+"px,"+(end?Math.round(y):y.toFixed(1))+"px)"+(end?"":" perspective(1400px) rotate("+hand.rot.toFixed(2)+"deg) rotateX("+hand.tilt.toFixed(2)+"deg) scale("+hand.s.toFixed(4)+")");
  grip.style.transform="translate("+A[0].toFixed(1)+"px,"+A[1].toFixed(1)+"px) rotate("+(hand.r*57.2958-hand.rot).toFixed(2)+"deg) scale("+(hand.u/hand.s).toFixed(4)+")";
  cuff.setAttribute("transform","rotate("+(hand.w*57.2958).toFixed(2)+" 32 0)")}
 offer.classList.toggle("read",G>1.4);offer.classList.toggle("still",end);var tr=1-ss(S,iE+.1,iE+.6);track.style.opacity=tr;track.style.visibility=tr>0?"":"hidden"}
function draw(){look(S);ca=Math.cos(cam.a);sa=Math.sin(cam.a);g.setTransform(DPR,0,0,DPR,0,0);
 var z0=cam.z+1500,h=CW/2,i,k,z,gr,o=ss(S,iE-1+.12,iE-1+.72);
 g.fillStyle="#e9dfc9";g.fillRect(0,0,W,H);
 /* strop i rasvjeta */
 gr=g.createLinearGradient(0,0,0,CY);gr.addColorStop(0,"#fbf5e8");gr.addColorStop(1,"#d3c5a6");if(path([[-h,TOP,z0],[h,TOP,z0],[h,TOP,zE],[-h,TOP,zE]])){g.fillStyle=gr;g.fill()}
 /* pod: uglačan, u prugama kao pokošeni travnjak */
 gr=g.createLinearGradient(0,CY,0,H);gr.addColorStop(0,"#5b94cc");gr.addColorStop(.35,"#2f6ba8");gr.addColorStop(1,"#1d487a");if(path([[-h,FLOOR,z0],[h,FLOOR,z0],[h,FLOOR,zE],[-h,FLOOR,zE]])){g.fillStyle=gr;g.fill()}
 var n0=Math.floor((-z0)/420),n1=Math.ceil(-zE/420);
 many("rgba(255,255,255,.055)",function(){for(i=n0;i<n1;i++){z=-i*420;if(z>z0||cam.z-z>9000)continue;if(i%2===0)flat(FLOOR,-h,h,Math.max(z,zE),Math.max(z-420,zE))}});
 function lamps(fn){return function(){for(i=n1;i>=n0;i--){z=-i*420-120;if(i%2||z-90<zE||cam.z-z>9000)continue;fn()}}}
 k=small?90:150;many("rgba(255,255,255,.3)",lamps(function(){flat(TOP+1,-k*1.5,k*1.5,z+80,z-170)}));many("#fff",lamps(function(){flat(TOP+2,-k,k,z,z-90)}));many("rgba(255,255,255,.2)",lamps(function(){flat(2*FLOOR-TOP,-k,k,z,z-90)}));
 k=h-(small?50:90);flat(FLOOR,-k,-k+9,z0,zE,"rgba(255,255,255,.75)");flat(FLOOR,k-9,k,z0,zE,"rgba(255,255,255,.75)");
 /* zidovi */
 [-1,1].forEach(function(s){wall(s,TOP,RAIL,z0,zE,"#efe5d0");wall(s,TOP,TOP+24,z0,zE,"#fcf6ea");wall(s,TOP+24,TOP+29,z0,zE,"rgba(90,66,24,.28)");for(i=1;i<4;i++)wall(s,TOP+29,TOP+29+i*22,z0,zE,"rgba(90,66,24,.045)");
  wall(s,RAIL,FLOOR,z0,zE,"#275f99");wall(s,RAIL-12,RAIL,z0,zE,"#fcf6ea");wall(s,RAIL,RAIL+9,z0,zE,"#ff4f5e");wall(s,FLOOR-20,FLOOR,z0,zE,"#143764");
  many("rgba(8,26,50,.35)",function(){for(i=Math.floor(-z0/210);i<-zE/210;i++){z=-i*210;if(z<=z0&&z-4>zE&&cam.z-z<(lite?2600:4200))wall(s,RAIL+9,FLOOR-20,z,z-4)}});
  /* dubina: zid prema kraju malo potamni; okomite crte na zidu ostaju okomite, pa je prijelaz vodoravan */
  var xs=[],T=[0,300,800,1600,3200,7000];T.forEach(function(t){var v=V([s*h,0,Math.max(cam.z-t,zE)]);if(v[2]>=NEAR)xs.push([W/2+v[0]*P/v[2],t])});
  if(xs.length>1){var A=clamp(xs[0][0],-W,2*W),B=xs[xs.length-1][0];if(Math.abs(A-B)>1){gr=g.createLinearGradient(A,0,B,0);xs.forEach(function(q){gr.addColorStop(clamp((q[0]-A)/(B-A),0,1),"rgba(70,48,14,"+(.3*Math.min(1,q[1]/3600)).toFixed(3)+")")});if(path([[s*h,TOP,z0],[s*h,TOP,zE],[s*h,FLOOR,zE],[s*h,FLOOR,z0]])){g.fillStyle=gr;g.fill()}}}});
 decor.forEach(function(d){var q=cam.z-d.z;if(q>-900&&q<(lite?3800:5200))DEC[d.t](d)});
 /* kraj hodnika: vrata prema terenu; kad prođemo kroz njih, teren je svuda oko nas */
 if(cam.z<=zE+NEAR){field();boss()}else{
  front(zE,-h,h,TOP,FLOOR,"#dccfb3");front(zE,-h,h,RAIL,FLOOR,"#235587");front(zE,-h,h,RAIL,RAIL+9,"#ff4f5e");front(zE,-DW-26,DW+26,-196,FLOOR,"#143764");
  g.save();if(path([[-DW,-170,zE],[DW,-170,zE],[DW,FLOOR,zE],[-DW,FLOOR,zE]])){g.clip();if(o>0){pitch();boss()}
   [-1,1].forEach(function(s){var a=o*1.75,x=s*DW,w=DW*Math.cos(a),e=zE-DW*Math.sin(a);function q(u0,u1,y0,y1,c){face([[x-s*w*u0,y0,lerp(zE,e,u0)],[x-s*w*u1,y0,lerp(zE,e,u1)],[x-s*w*u1,y1,lerp(zE,e,u1)],[x-s*w*u0,y1,lerp(zE,e,u0)]],c)}
    q(0,1,-170,FLOOR,"#2a669f");q(0,.995,-170,FLOOR,"#3372ae");q(.2,.8,-110,90,"#143764");q(.23,.77,-102,82,"#dcebf8");q(.1,.94,170,188,"#fcf6ea");q(.985,1,-170,FLOOR,"#143764")})}
  g.restore();
  if(o>0){flat(FLOOR,-DW,DW,zE+900,zE,"rgba(255,255,255,"+(.2*o).toFixed(3)+")");flat(FLOOR,-DW*.8,DW*.8,zE+420,zE,"rgba(255,255,255,"+(.2*o).toFixed(3)+")")}}
 paper(o);
 /* slike u istom prostoru */
 world.style.transform="translateZ("+P+"px) rotateY("+(cam.a*180/Math.PI).toFixed(3)+"deg) translate3d("+(-cam.x).toFixed(1)+"px,"+(-cam.y).toFixed(1)+"px,"+(-cam.z).toFixed(1)+"px)";
 var moving=S!==goal;if(moving!==walk){walk=moving;stage.classList.toggle("walk",walk)}
 all.forEach(function(e){var q=cam.z-e._z,sign=e._sign,d=Math.abs(S-e._s),v=q>(sign?40:-900)&&q<(sign?5200:4300)&&(!sign||e===exit||S>e._s-2.2),op;
  if(v!==e._v){e._v=v;e.style.visibility=v?"visible":"hidden"}
  if(sign){if(e!==exit&&v)fade(e,1-ss(S-e._s,.12,.5));return}
  if(lite&&v)fade(e,Math.max(.01,1-ss(q,2900,3700)));
  var near=d<1.3;if(near!==e._near){e._near=near;e.classList.toggle("vis",near)}
  /* u laganom načinu slika oživi tek kad gotovo stanemo pred nju */
  var on=d<.5&&(!lite||e._on||Math.abs(goal-S)<.25);if(on!==!!e._on){e._on=on;e.classList.toggle("on",on);if(on)enter(e);else leave(e)}
  if(!lite&&d<1.6&&e._sh)e._sh.style.transform="translateX("+clamp((S-e._s)*70,-110,110).toFixed(1)+"%) skewX(-18deg)"});
 var p=spot(S),w=railW;fill.style.transform="scaleX("+p.toFixed(4)+")";roll.style.transform="translate3d("+(p*w).toFixed(1)+"px,0,0)";rollIn.style.transform="rotate("+(p*w/18*57.3).toFixed(1)+"deg)";
 var cur=-1;btns.forEach(function(b,i){var d=S>=b._s-.5;if(d!==b._d){b._d=d;b.classList.toggle("done",d)}if(d)cur=i});if(cur!==curB){if(btns[curB])btns[curB].removeAttribute("aria-current");if(btns[cur])btns[cur].setAttribute("aria-current","step");curB=cur}}
var all=kids.concat(exit),walk=false,curB=-1,railW=0;all.forEach(function(e){e._sign=!e.classList.contains("hi")});
function fade(e,o){o=o.toFixed(3);if(o!==e._op){e._op=o;e.style.opacity=o}}

/* ---------- ono što oživi kad staneš pred sliku ---------- */
function half(c,v){var i=document.createElement("i"),u=document.createElement("u");i.className=c;u.textContent=v;i.appendChild(u);return i}
function flip(d,v,delay){var old=d._v2||"0";d._v2=v;d.textContent="";var bt=half("b",old),ft=half("t",old),fb=half("b",v);[half("t",v),bt,ft,fb].forEach(function(n){d.appendChild(n)});
 ft.animate([{transform:"rotateX(0)"},{transform:"rotateX(-90deg)"}],{duration:300,delay:delay,easing:"ease-in",fill:"both"});
 fb.animate([{transform:"rotateX(90deg)"},{transform:"rotateX(0)"}],{duration:380,delay:delay+300,easing:"cubic-bezier(.2,.8,.3,1)",fill:"both"})}
$$(".era",world).forEach(function(e,i,all){var l=e.querySelector(".era-y").textContent.trim(),b=document.createElement("div");e._y=/^\d{4}/.test(l)?l.slice(0,4):String(new Date().getFullYear());b.className="board";b.setAttribute("aria-hidden","true");
 e._d=e._y.split("").map(function(c,k){var d=document.createElement("span");d.className="dg";d._from=lite?c:i?all[i-1]._y[k]:"0";b.appendChild(d);return d});e.querySelector(".plq").insertBefore(b,e.querySelector(".plq").firstChild);reset(e)});
function reset(e){e._d.forEach(function(d){d._v2=d._from;d.textContent="";d.appendChild(half("t",d._from));d.appendChild(half("b",d._from))})}
function count(n){var to=Number(n.dataset.n),from=to>1900?1950:0,t0=0,tok=n._tok={};
 function step(t){if(n._tok!==tok)return;if(!t0)t0=t;var p=Math.min(1,(t-t0)/1500);n.textContent=Math.round(from+(to-from)*(1-Math.pow(1-p,4)));if(p<1)requestAnimationFrame(step)}requestAnimationFrame(step)}
function enter(e){if(e._d)e._d.forEach(function(d,k){flip(d,e._y[k],150+k*80)});
 if(e.classList.contains("kit")){$$(".num",e).forEach(count);e._vv+=2.6;wake()}
 if(e.classList.contains("stk"))e._tm=setTimeout(function(){e.classList.add("set")},1300)}
function leave(e){if(e._d){e._d.forEach(function(d,k){d._from=e._y[k]});reset(e)} /* viđena slika zadrži svoju godinu */
 clearTimeout(e._tm);e.classList.remove("set")}
/* dresovi vise na vješalici: hodanje i miš ih zanjišu */
var kits=$$(".kit",world),swinging=false;kits.forEach(function(k,i){k._sw=k.querySelector(".kit-sw");k._a=0;k._vv=0;k._k=.012+i*.0016;k.addEventListener("pointerenter",function(e){k._vv+=e.movementX<0?-1.2:1.2;wake()})});
function wake(){if(!swinging){swinging=true;requestAnimationFrame(swing)}}
function swing(){var on=false;kits.forEach(function(k){k._vv+=-k._k*k._a;k._vv*=.965;k._a=clamp(k._a+k._vv,-9,9);if(Math.abs(k._a)+Math.abs(k._vv)>.03)on=true;else k._a=k._vv=0;if(k._v)k._sw.style.transform="rotate("+k._a.toFixed(2)+"deg)"});swinging=on;if(on)requestAnimationFrame(swing)}
/* sličice vrijednosti: nagib i folija prate miš */
if(matchMedia("(pointer:fine)").matches){$$(".stk",world).forEach(function(s){
 s.addEventListener("pointermove",function(e){if(!s.classList.contains("set"))return;var r=s.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;s.style.setProperty("--ry",(x-.5)*14+"deg");s.style.setProperty("--rx",(.5-y)*10+"deg");s.style.setProperty("--mx",x*100+"%");s.style.setProperty("--my",y*100+"%");s.style.setProperty("--fx",(100-x*100).toFixed(0))});
 s.addEventListener("pointerleave",function(){s.style.setProperty("--ry","0deg");s.style.setProperty("--rx","0deg")})});
 stage.addEventListener("pointermove",function(e){mxT=e.clientX/W*2-1;go()});stage.addEventListener("pointerleave",function(){mxT=0;go()})}

/* ---------- crta na dnu: godine i dijelovi hodnika ---------- */
var btns=[];
function marks(){btns.forEach(function(b){b.remove()});btns=[];var sec=0;
 kids.forEach(function(e){var l="",c="";if(e.classList.contains("hs")){sec++;l=e.dataset.l;c="sec"}else if(e._y){l=e.querySelector(".era-y").textContent.trim().replace(".","");c="yr"}else return;
  if(c==="sec"&&sec===1)c="sec first";var b=document.createElement("button");b.type="button";b.className=c;var sp=document.createElement("span");sp.textContent=l;b.appendChild(sp);b._s=e._s;if(c==="yr")b.setAttribute("aria-label","Pogledaj "+l);b.onclick=function(){to(e._s)};rail.appendChild(b);btns.push(b)});
 /* oznake su razmaknute tako da se svaka godina vidi i može kliknuti; lopta između njih ide ravnomjerno */
 var at=small?[.03,.15,.27,.39,.51,.63,.82]:[.05,.15,.25,.35,.45,.6,.8],k=0;knots=[[0,0]];btns.forEach(function(b){if(b.classList.contains("first"))return;var x=k<at.length?at[k++]:b._s/(stops.length-1);knots.push([b._s,x]);b.style.left=x*100+"%"});knots.push([stops.length-1,1])}
var knots=[[0,0],[1,1]];
function spot(s){for(var i=1;i<knots.length-1&&s>knots[i][0];i++);var a=knots[i-1],b=knots[i];return a[1]+(b[1]-a[1])*clamp((s-a[0])/(b[0]-a[0]),0,1)}
var top1=null;
function top0(){if(top1===null)top1=parseFloat(getComputedStyle(stage).top)||0;return top1}
function room(){return hall.offsetHeight-stage.offsetHeight}
function to(s){scrollTo({top:hall.getBoundingClientRect().top+scrollY-top0()+room()*s/(stops.length-1)+1,behavior:"smooth"})}

/* za provjeru: NKpredaja(sekunda) zamrzne uručivanje, NKpredaja() ga pusti dalje */
window.NKpredaja=function(t){hold=t===undefined?null:t;go()};
/* ---------- hodanje ---------- */
/* čim zakoračimo kroz vrata, kamera sama dođe do predsjednika i on odmah pruži papir: dovoljan je jedan potez */
var pull=false;
function read(){var s=clamp((top0()-hall.getBoundingClientRect().top)/room(),0,1)*(stops.length-1);pull=s>iE+(pull?.12:.28);goal=pull?stops.length-1:s}
/* sličice kasne: smanji oštrinu platna, a po potrebi uključi lagani način */
var slow=0,seenF=0;
function pace(ms){if(ms>200)return;seenF++;slow+=ms>21?1:0;if(seenF<45)return;if(slow>18){if(!lite)goLite();else if(cut<.5&&DPR>1)cut+=.25;var a=W,b=H;DPR=Math.max(1,Math.min(lite?1.5:1.75,devicePixelRatio||1)-cut);cv.width=a*DPR;cv.height=b*DPR;still.ok=false}seenF=slow=0}
var STEP=600,vel=0; /* brzina hoda po terenu */
function loop(n){raf=0;if(last&&S!==goal)pace(n-last);var dt=last?Math.min(.05,(n-last)/1000):.016;last=n;var d=goal-S,m=(1-Math.exp(-dt*5.5))*d,cap=dt*(2.6+Math.abs(d)*.5);m=clamp(m,-cap,cap);
 /* od vrata do predsjednika se hoda: lagano krenemo, normalan korak, pa polako stanemo pred njim */
 if(S>=iE||(pull&&S+m>iE)){var sg=Math.min(Math.floor(Math.max(S,iE)),stops.length-2),len=stops[sg].z-stops[sg+1].z;
  if(pull&&d>0){if(S<iE)m=iE-S;else{vel=Math.min(vel+STEP*1.4*dt,STEP,Math.max(24,Math.sqrt(2*STEP*1.2*left(S))));m=Math.min(d,vel*dt/len)}}
  else{vel=0;m=Math.max(m,-1000*dt/len)}}else vel=STEP*.35;/* natrag: predsjednik prvo povuče papir k sebi, a mi tek onda krenemo od njega */
 var S1=S+m;if(goal<iE+1&&G>.3&&hold===null)S1=Math.max(S1,Math.min(S,iE+1));S=S1;mx+=(mxT-mx)*(1-Math.exp(-dt*4));
 if(Math.abs(m)>.0005&&kits[0]._v){kits.forEach(function(k){k._vv+=clamp(m*2.4,-.25,.25)});wake()}
 if(Math.abs(goal-S)<.0004)S=goal;if(Math.abs(mxT-mx)<.002)mx=mxT;clk+=dt;var w=want();sway=clamp(sway+(w?dt*2:-dt*6),0,1);G=hold!==null?hold:clamp(G+(w?dt*1.2:-dt*2.7),0,GE);draw();if(seen&&(S!==goal||mx!==mxT||out()||(hold===null&&G!==(want()?GE:0))))raf=requestAnimationFrame(loop);else last=0}
function go(){if(!raf&&seen){last=0;raf=requestAnimationFrame(loop)}}
new IntersectionObserver(function(e){seen=e[e.length-1].isIntersecting;read();if(seen)go();else{/* hodnik više nije na ekranu: sve odmah stane na svoje mjesto */S=goal;G=want()?GE:0;draw()}},{rootMargin:"60px"}).observe(hall);
addEventListener("scroll",function(){read();if(seen)go();else if(S!==goal){S=goal;G=want()?GE:0;draw()}},{passive:true});
var rw=0,rh=0;addEventListener("resize",function(){if(stage.clientWidth===rw&&stage.clientHeight===rh)return;rw=stage.clientWidth;rh=stage.clientHeight;size()});
rw=stage.clientWidth;rh=stage.clientHeight;size();
})();
