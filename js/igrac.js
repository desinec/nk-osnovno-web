/* LJUDI NA STRANICI O KLUBU: jedan crtež za sve igrače, suca, navijače i male likove u crtežima.
   NKman(ctx, x, y, visina, poza, dres, {dir, rot, up, skin, hair, plain: bez crta lica, long: duge hlače i rukavi, cap: kapa, head: veličina glave}) crta lik iz profila; (x, y) je tlo ispod njega.
   Poza: nagib, lijevo bedro, koljeno, desno bedro, koljeno, lijeva ruka, lakat, desna ruka, lakat (stupnjevi, + je naprijed).
   Mjere tijela su u udjelima visine. Oblik uda: [mjesto uzduž kosti, širina prema naprijed, širina prema natrag]. */
(function(){
"use strict";
var D=Math.PI/180,SH="rgba(9,20,44,";
var THIGH=[[-.12,.046,.052],[.15,.052,.056],[.45,.047,.047],[.8,.034,.034],[1,.032,.029],[1.08,.026,.022]],
 SHIN=[[-.08,.026,.024],[.06,.032,.027],[.28,.027,.041],[.52,.023,.034],[.8,.017,.019],[1,.018,.019]],
 SOCK=[[.13,.032,.036],[.3,.029,.043],[.52,.025,.036],[.8,.019,.021],[1.02,.02,.021]],
 SHORT=[[-.06,.05,.052],[.08,.06,.066],[.35,.062,.064],[.66,.066,.06]],
 UPPER=[[-.1,.022,.024],[.2,.027,.028],[.6,.024,.025],[1,.019,.02],[1.08,.016,.017]],
 FORE=[[-.1,.017,.018],[.12,.021,.022],[.35,.021,.02],[.75,.014,.014],[1,.0125,.0125]],
 SLEEVE=[[-.2,.022,.03],[.05,.037,.041],[.35,.037,.039],[.68,.036,.037]],
 HAND=[[-.1,.012,.012],[.25,.017,.013],[.6,.016,.012],[.9,.012,.01],[1.02,.007,.006]],
 TORSO=[[-.05,.03,.04],[.05,.05,.066],[.22,.073,.076],[.42,.073,.068],[.68,.06,.055],[.9,.058,.056],[1.09,.063,.062]];

/* zatvorena glatka krivulja kroz točke; ravni krajevi ostaju ravni (rub rukava, hlačica, dresa) */
function outline(c,A,B,hard){c.beginPath();c.moveTo(A[0][0],A[0][1]);curve(c,A);if(hard)c.lineTo(B[0][0],B[0][1]);else{var a=A[A.length-1],b=B[0],p=A[A.length-2],dx=(a[0]-p[0])*.5,dy=(a[1]-p[1])*.5;c.bezierCurveTo(a[0]+dx,a[1]+dy,b[0]+dx,b[1]+dy,b[0],b[1])}curve(c,B);c.closePath()}
function curve(c,P){for(var i=0;i<P.length-1;i++){var a=P[i-1]||P[i],b=P[i],d=P[i+1],e=P[i+2]||d;c.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1])}}
function man(c,x,y,h,p,kit,o){o=o||{};
 var skin=o.skin||"#dba783",hair=o.hair||"#33241c",th=.245*h,sh=.25*h,ua=.16*h,fa=.142*h,fine=h>95&&!o.plain,LEG=o.long?kit.shorts:skin,ARM=o.long?kit.shirt:skin;
 function leg(a,k){a*=D;k=a-k*D;var kx=Math.sin(a)*th,ky=Math.cos(a)*th;return{kx:kx,ky:ky,fx:kx+Math.sin(k)*sh,fy:ky+Math.cos(k)*sh,k:k}}
 var L=leg(p[1],p[2]),R=leg(p[3],p[4]),low=Math.max(L.fy,L.ky,R.fy,R.ky)+.03*h,le=p[0]*D,tl=.31*h,sx=Math.sin(le)*tl,sy=-Math.cos(le)*tl;
 c.save();c.translate(x,y-(o.up||0));c.scale(o.dir||1,1);if(o.rot){c.translate(0,-h*.45);c.rotate(o.rot*D);c.translate(0,h*.45)}c.translate(0,-low);c.lineCap="round";c.lineJoin="round";
 function pts(q,ax,ay,bx,by,side,k){var l=Math.hypot(bx-ax,by-ay)||1,dx=(bx-ax)/l,dy=(by-ay)/l;return q.map(function(v){var w=(side>0?v[1]:-v[2])*h*(k===undefined?1:k);return[ax+dx*l*v[0]+dy*w,ay+dy*l*v[0]-dx*w]})}
 /* ud: boja, meka sjena uz stražnju stranu, a dalji udovi su u cijelosti tamniji */
 function part(q,ax,ay,bx,by,col,far,hard,soft){var f=pts(q,ax,ay,bx,by,1),b=pts(q,ax,ay,bx,by,-1).reverse();c.fillStyle=col;outline(c,f,b,hard);c.fill();
  if(far){c.fillStyle=SH+".3)";c.fill()}else{c.fillStyle=SH+(soft||.13)+")";outline(c,pts(q,ax,ay,bx,by,-1,.22),b,hard);c.fill()}}
 function poly(col,a){c.fillStyle=col;c.beginPath();c.moveTo(a[0],a[1]);for(var i=2;i<a.length;i+=6)c.bezierCurveTo(a[i],a[i+1],a[i+2],a[i+3],a[i+4],a[i+5]);c.closePath();c.fill()}
 function band(q,t0,t1,ax,ay,bx,by,col){function at(t){for(var i=1;i<q.length-1&&q[i][0]<t;i++);var a=q[i-1],b=q[i],u=(t-a[0])/(b[0]-a[0]);return[t,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]}
  var z=[at(t0),at(t1)];c.fillStyle=col;outline(c,pts(z,ax,ay,bx,by,1),pts(z,ax,ay,bx,by,-1).reverse(),true);c.fill()}
 function dl(l,far){part(THIGH,0,0,l.kx,l.ky,LEG,far);part(SHIN,l.kx,l.ky,l.fx,l.fy,LEG,far);
  part(SOCK,l.kx,l.ky,l.fx,l.fy,kit.sock,far,true);if(fine)band(SOCK,.14,.2,l.kx,l.ky,l.fx,l.fy,kit.band||kit.shirt);
  /* kopačka: peta, narti, vrh, potplat */
  var ux=Math.cos(l.k)*h,uy=-Math.sin(l.k)*h,vx=Math.sin(l.k)*h,vy=Math.cos(l.k)*h;function F(a){var r=[];for(var i=0;i<a.length;i+=2)r.push(l.fx+ux*a[i]+vx*a[i+1],l.fy+uy*a[i]+vy*a[i+1]);return r}
  poly("#121b2b",F([-.024,-.022,-.008,-.028,.012,-.028,.022,-.02,.038,-.004,.062,.0,.084,.008,.098,.014,.098,.026,.088,.027,.05,.03,.0,.03,-.026,.028,-.038,.016,-.034,-.006,-.024,-.022]));
  if(fine&&!far)poly("rgba(255,255,255,.75)",F([-.03,.024,.0,.027,.05,.027,.09,.023,.092,.028,.05,.031,.0,.031,-.012,.031,-.024,.03,-.03,.024]))}
 function shorts(l,far){part(SHORT,0,0,l.kx,l.ky,kit.shorts,far,true,.2);if(fine&&!far){c.strokeStyle=kit.trim;c.lineWidth=.007*h;c.beginPath();c.moveTo(-.004*h,0);c.lineTo(l.kx*.64,l.ky*.64);c.stroke()}}
 function arm(a,e,far){var A=a*D+le*.4,E=A+e*D,ox=sx+(far?.018:-.012)*h*Math.cos(le),oy=sy+.035*h,ex=ox+Math.sin(A)*ua,ey=oy+Math.cos(A)*ua,wx=ex+Math.sin(E)*fa,wy=ey+Math.cos(E)*fa,W=E+.12;
  part(HAND,wx,wy,wx+Math.sin(W)*.062*h,wy+Math.cos(W)*.062*h,skin,far);part(UPPER,ox,oy,ex,ey,ARM,far);part(FORE,ex,ey,wx,wy,ARM,far);
  part(SLEEVE,ox,oy,ex,ey,kit.shirt,far,true);if(fine)band(SLEEVE,.6,.68,ox,oy,ex,ey,kit.trim)}
 arm(p[5],p[6],true);dl(L,true);shorts(L,true);dl(R,false);shorts(R,false);
 /* vrat i glava idu ispod ovratnika */
 var hl=le*.6,qx=sx+Math.sin(hl)*.112*h,qy=sy-Math.cos(hl)*.112*h;
 var NE=[[-.1,.03,.034],[.35,.026,.029],[.75,.025,.031],[1,.026,.03]];part(NE,sx-.004*h,sy+.02*h,qx-.012*h,qy+.012*h,skin,false,true,.2);
 /* trup */
 part(TORSO,sx,sy,0,0,kit.shirt,false,true,.12);band(TORSO,1.055,1.09,sx,sy,0,0,kit.trim);
 if(fine){c.strokeStyle=SH+".16)";c.lineWidth=.006*h;c.beginPath();c.moveTo(sx*.42+.045*h,sy*.42);c.quadraticCurveTo(sx*.3,sy*.3+.02*h,sx*.16-.03*h,sy*.16);c.moveTo(sx*.24+.045*h,sy*.24);c.quadraticCurveTo(sx*.14+.01*h,sy*.12,-.018*h,-.01*h);c.stroke()}
 /* glava u profilu; jedinica je polovica visine glave */
 var r=.062*h*(o.head||1),co=Math.cos(hl)*r,si=Math.sin(hl)*r;function H(a){var q=[];for(var i=0;i<a.length;i+=2)q.push(qx+co*a[i]-si*a[i+1],qy+si*a[i]+co*a[i+1]);return q}
 poly(skin,H([-.6,.62,-.92,.3,-.95,-.3,-.74,-.66,-.45,-1.05,.3,-1.08,.6,-.7,.7,-.54,.72,-.34,.7,-.2,.74,-.06,.84,.08,.88,.17,.88,.25,.8,.27,.74,.28,.75,.36,.77,.4,.75,.46,.7,.52,.72,.58,.7,.64,.72,.82,.58,.95,.4,.94,.18,.9,.0,.76,-.14,.56,-.3,.6,-.46,.62,-.6,.62]));
 c.fillStyle=SH+".12)";poly(SH+".12)",H([-.14,.2,-.1,.5,.0,.76,.4,.94,.18,.93,-.02,.82,-.16,.58,-.3,.62,-.46,.62,-.6,.62,-.6,.5,-.4,.3,-.14,.2]));
 poly(hair,H([.62,-.62,.66,-.9,.42,-1.16,.02,-1.17,-.5,-1.18,-.94,-.84,-.98,-.3,-1.0,.0,-.9,.3,-.68,.52,-.56,.42,-.46,.2,-.36,.02,-.3,-.1,-.2,-.12,-.12,-.02,-.08,.06,-.02,.1,.04,.08,.06,-.1,.06,-.26,.14,-.44,.28,-.58,.46,-.6,.62,-.62]));
 if(o.cap)poly(o.capCol||"#2c333d",H([1.12,-.52,1.05,-.72,.8,-.8,.66,-.86,.5,-1.36,-.7,-1.42,-1.04,-.72,-1.02,-.5,-.5,-.56,.4,-.6,1.12,-.52]));
 if(fine){poly(skin,H([-.3,-.02,-.3,-.18,-.12,-.18,-.12,-.02,-.12,.1,-.18,.22,-.24,.2,-.3,.16,-.3,.06,-.3,-.02]));poly(SH+".22)",H([-.25,-.0,-.25,-.1,-.17,-.1,-.17,.0,-.17,.08,-.2,.14,-.23,.13,-.25,.1,-.25,.04,-.25,.0]));
  poly(hair,H([.4,-.27,.48,-.34,.6,-.34,.68,-.28,.6,-.28,.5,-.26,.4,-.27]));poly("#1a1d29",H([.5,-.11,.52,-.18,.6,-.17,.62,-.11,.6,-.05,.52,-.05,.5,-.11]));
  c.strokeStyle=SH+".35)";c.lineWidth=.0035*h;var m=H([.54,.5,.62,.5,.73,.47]);c.beginPath();c.moveTo(m[0],m[1]);c.quadraticCurveTo(m[2],m[3],m[4],m[5]);c.stroke()}
 arm(p[7],p[8],false);
 /* ovratnik */
 var nx=Math.cos(hl)*h,ny=Math.sin(hl)*h;c.strokeStyle=kit.trim;c.lineWidth=.011*h;c.beginPath();c.moveTo(sx-.036*nx+.02*ny,sy-.036*ny-.02*h);c.quadraticCurveTo(sx+.002*nx,sy+.002*ny+.006*h,sx+.03*nx+.008*ny,sy+.03*ny-.008*h);c.stroke();c.restore()}
window.NKman=man;

/* navijač s prednje strane, do struka: x je sredina, y visina ramena, s širina; up 0..1 = ruke u zraku, w = njihanje */
window.NKfan=function(c,f,x,y,s,up,w,scarf){
 function B(col,a){c.fillStyle=col;c.beginPath();c.moveTo(x+a[0]*s,y+a[1]*s);for(var i=2;i<a.length;i+=6)c.bezierCurveTo(x+a[i]*s,y+a[i+1]*s,x+a[i+2]*s,y+a[i+3]*s,x+a[i+4]*s,y+a[i+5]*s);c.closePath();c.fill()}
 function limb(ax,ay,bx,by,wa,wb,col){var dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;c.fillStyle=col;c.beginPath();c.moveTo(ax+nx*wa,ay+ny*wa);c.lineTo(bx+nx*wb,by+ny*wb);c.arc(bx,by,wb,Math.atan2(ny,nx),Math.atan2(-ny,-nx),true);c.lineTo(ax-nx*wa,ay-ny*wa);c.arc(ax,ay,wa,Math.atan2(-ny,-nx),Math.atan2(ny,nx),true);c.fill()}
 var T=[-.3,1.1,-.33,.7,-.4,.4,-.43,.2,-.42,.08,-.26,.04,-.1,-.02,-.04,.03,.04,.03,.1,-.02,.26,.04,.42,.08,.43,.2,.4,.4,.33,.7,.3,1.1];
 B(f.c,T);B(SH+".16)",[.02,.03,.1,-.02,.26,.04,.42,.08,.43,.2,.4,.4,.33,.7,.3,1.1,.1,1.1,.1,.5,.14,.2,.02,.03]);
 limb(x,y+s*.03,x,y-s*.14,s*.085,s*.075,f.sk);c.fillStyle=SH+".2)";c.beginPath();c.ellipse(x,y-s*.06,s*.08,s*.05,0,0,7);c.fill();
 if(up>.15)[-1,1].forEach(function(d){var A=(2.75+(.3-2.75)*up)*d+w,ax=x+d*s*.35,ay=y+s*.15,E=A*.55+w*.5,ex=ax+Math.sin(A)*s*.36,ey=ay-Math.cos(A)*s*.36,hx=ex+Math.sin(E)*s*.36,hy=ey-Math.cos(E)*s*.36;
  limb(ex,ey,hx,hy,s*.056,s*.036,f.sk);limb(hx,hy,hx+Math.sin(E)*s*.07,hy-Math.cos(E)*s*.07,s*.042,s*.03,f.sk);limb(ax,ay,ex,ey,s*.09,s*.062,f.c)});
 /* glava: ovalna, s bradom i kratkom kosom */
 B(f.sk,[-.135,-.28,-.14,-.5,.14,-.5,.135,-.28,.13,-.17,.07,-.09,0,-.09,-.07,-.09,-.13,-.17,-.135,-.28]);
 B(SH+".14)",[.02,-.44,.16,-.44,.14,-.32,.135,-.28,.13,-.17,.07,-.09,0,-.09,.07,-.16,.08,-.3,.02,-.44]);
 B(f.hr,[-.145,-.25,-.19,-.42,-.12,-.52,.0,-.52,.12,-.52,.19,-.42,.145,-.25,.135,-.34,.11,-.4,.05,-.41,-.02,-.42,-.12,-.4,-.145,-.25]);
 if(scarf){c.strokeStyle="#d8404e";c.lineWidth=s*.17;c.lineCap="butt";c.beginPath();c.moveTo(x-s*.5,y-s*.5);c.quadraticCurveTo(x,y-s*.36+w*s*.3,x+s*.5,y-s*.5);c.stroke();c.strokeStyle="#fbf4e6";c.lineWidth=s*.045;c.stroke()}};

/* mali likovi u SVG crtežima (povijest, knjiga): isti crtež, zapisan kao SVG simbol #p-… */
function Rec(){this.out="";this.n=0;this.d=""}
Rec.prototype={save:function(){},restore:function(){while(this.n--)this.out+="</g>"},g:function(t){this.out+='<g transform="'+t+'">';this.n++},
 translate:function(x,y){this.g("translate("+x.toFixed(2)+" "+y.toFixed(2)+")")},scale:function(x,y){if(x!==1||y!==1)this.g("scale("+x+" "+y+")")},rotate:function(a){this.g("rotate("+a/D+")")},
 beginPath:function(){this.d=""},add:function(k,a){this.d+=k+[].map.call(a,function(v){return v.toFixed(2)}).join(" ")},moveTo:function(){this.add("M",arguments)},lineTo:function(){this.add("L",arguments)},quadraticCurveTo:function(){this.add("Q",arguments)},bezierCurveTo:function(){this.add("C",arguments)},closePath:function(){this.d+="Z"},
 fill:function(){this.out+='<path d="'+this.d+'" fill="'+this.fillStyle+'"/>'},stroke:function(){this.out+='<path d="'+this.d+'" fill="none" stroke="'+this.strokeStyle+'" stroke-width="'+this.lineWidth.toFixed(2)+'" stroke-linecap="round"/>'}};
var SMALL={"p-stand":[[1,6,4,-8,5,-14,16,10,16],"#dba783","#33241c",40],"p-cheer":[[-4,8,6,-9,6,158,12,-162,-12],"#c98d67","#1f2330",40],"p-run":[[13,-38,72,46,20,48,82,-46,80],"#e3b48f","#6d4a2f",38],"p-kick":[[-8,-12,10,62,14,64,24,-46,24],"#dba783","#33241c",30]};
for(var id in SMALL){var el=document.getElementById(id),s=SMALL[id];if(!el)continue;var rec=new Rec();
 man(rec,s[3],118,id==="p-cheer"?100:112,s[0],{shirt:"currentColor",shorts:"#1d3f6b",sock:"#f6efe0",trim:"#f6efe0",band:"#1d3f6b"},{skin:s[1],hair:s[2]});el.innerHTML=rec.out;el.style.overflow="visible"}
})();
