/* LJUDI U KLUBU: trener, predsjednik i igrači s leđa. Jednostavni, plošni likovi bez dresova s imenima.
   NKsuit(ctx, x, y, visina, {...}): lik u odijelu sprijeda, (x, y) je tlo; lh i rh su mjesta šaka na platnu (lijeva i desna, gledano od nas).
   Držanje: lean = nagib trupa iz kukova (radijani), hip = prijenos težine, br = udah, nod = nagib glave, dip = pogled dolje, blink, smile.
   NKback(ctx, x, y, s, {...}): igrač s leđa do struka; y je visina ramena, s širina, up 0..1 ruke u zraku, w njihanje. */
(function(){
"use strict";
function P(d){return new Path2D(d)}
var S={
 legL:P("M-9.8 -46L-8.6 -4H-2.4L-.2 -40L-.2 -46Z"),legR:P("M9.8 -46L8.6 -4H2.4L.2 -40L.2 -46Z"),shoe:P("M-9.4 0C-9.8 -3 -7.6 -4.6 -5.4 -4.6C-3 -4.6 -1.6 -3 -1.8 0Z"),
 jac:P("M-4 -84C-8 -82.6 -12.6 -82 -13.2 -76.5C-13.4 -70 -10.8 -62 -10.4 -56C-10.6 -50 -11.6 -45 -11.8 -41.5C-6 -39.6 6 -39.6 11.8 -41.5C11.600 -45 10.6 -50 10.4 -56C10.8 -62 13.4 -70 13.2 -76.5C12.6 -82 8 -82.6 4 -84Z"),
 shade:P("M4 -84C8 -82.6 12.6 -82 13.2 -76.5C13.4 -70 10.8 -62 10.4 -56C10.6 -50 11.6 -45 11.8 -41.5C9.500 -40.6 7 -40.2 4.6 -40C6 -50 6 -66 4 -84Z"),
 shirt:P("M-4.2 -84.5L0 -60.5L4.2 -84.5Z"),tie:P("M-1.3 -82.4H1.3L.8 -79.600L2 -66.5L0 -63L-2 -66.5L-.8 -79.6Z"),
 lap:P("M-4 -85L-8 -75.8L-5.200 -74.9L-6 -72.4L-.1 -59L-.1 -61.5Z"),col:P("M-3.200 -86.200L-4.6 -83.4L-1.8 -79.800L0 -83.200Z"),
 neck:P("M-2.8 -89L-3 -83.5C-1.500 -81.8 1.5 -81.8 3 -83.5L2.8 -89Z"),nsh:P("M-2.8 -87.2C-1 -84.6 1.4 -84.6 2.8 -87.2V-85C1 -83 -1.4 -83 -2.8 -85Z"),
 head:P("M-5.5 -93.500C-5.6 -100 5.6 -100 5.5 -93.5C5.4 -88.6 2.9 -85.300 0 -85.3C-2.9 -85.3 -5.4 -88.6 -5.5 -93.5Z"),hsh:P("M2.8 -98C5.4 -97 5.6 -94.6 5.5 -93.5C5.4 -88.6 2.900 -85.3 0 -85.3C3 -87.500 4 -93 2.8 -98Z"),
 hair:P("M-5.900 -92.6C-7 -98.6 -4.4 -101.4 .2 -101.400C4.8 -101.4 7 -98.4 5.900 -92.6L5.1 -93.200C5.3 -96 4.4 -97.4 2.6 -98C0 -98.6 -3 -98 -4.3 -96.8C-5 -96 -5.1 -94.6 -5.1 -93.200Z"),
 beard:P("M-5.4 -92C-5.2 -88 -2.8 -84.700 0 -84.7C2.8 -84.7 5.2 -88 5.4 -92C4.6 -90 3.6 -89.600 2.2 -89.700C1 -90.3 -1 -90.3 -2.2 -89.7C-3.6 -89.6 -4.6 -90 -5.4 -92Z")};
function limb(c,ax,ay,bx,by,wa,wb,col){var dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;c.fillStyle=col;c.beginPath();c.moveTo(ax+nx*wa,ay+ny*wa);c.lineTo(bx+nx*wb,by+ny*wb);c.arc(bx,by,wb,Math.atan2(ny,nx),Math.atan2(-ny,-nx),true);c.lineTo(ax-nx*wa,ay-ny*wa);c.arc(ax,ay,wa,Math.atan2(-ny,-nx),Math.atan2(ny,nx),true);c.fill()}
window.NKsuit=function(c,x,y,h,o){var k=h/100,suit=o.suit||"#1d3f6b",dark=o.dark||"#143764",skin=o.skin||"#dba783",t=o.turn||0,grip=[],lean=o.lean||0,hip=o.hip||0,br=o.br||0,cl=Math.cos(lean),sl=Math.sin(lean),dip=o.dip||0,sm=o.smile||0;
 function F(p,col){c.fillStyle=col;c.fill(p)}
 function flip(p,col){c.save();c.scale(-1,1);F(p,col);c.restore()}
 function arm(s,to){if(!to)return;var ax=s*10.6,ay=-78.5,qx=(to[0]-x)/k-hip,qy=(to[1]-y)/k+44+br,hx=qx*cl+qy*sl,hy=qy*cl-qx*sl-44,dx=hx-ax,dy=hy-ay,d=Math.hypot(dx,dy)||1,U=16.5,L=15.5,m=Math.min(d,U+L-.3);dx*=m/d;dy*=m/d;hx=ax+dx;hy=ay+dy;d=Math.max(m,2);
  var a=Math.acos(Math.max(-1,Math.min(1,(U*U+d*d-L*L)/(2*U*d)))),b=Math.atan2(dy,dx)+a*(o.bend&&o.bend[s>0?1:0]||(s>0?-1:1)),ex=ax+Math.cos(b)*U,ey=ay+Math.sin(b)*U,vx=(hx-ex)/L,vy=(hy-ey)/L;
  limb(c,ax,ay,ex,ey,3.5,2.8,suit);limb(c,ex,ey,hx-vx*1.6,hy-vy*1.6,2.8,2.15,suit);c.strokeStyle="rgba(8,26,50,.28)";c.lineWidth=.5;c.lineCap="round";c.beginPath();c.moveTo(ax-s*2.6,ay+6);c.lineTo(ex-s*1.6,ey);c.stroke();
  limb(c,hx-vx*1.7,hy-vy*1.7,hx-vx*.7,hy-vy*.7,1.95,1.95,"#fff");limb(c,hx-vx*.5,hy-vy*.5,hx+vx*2.4,hy+vy*2.4,1.75,1.5,skin);grip[s>0?1:0]=[x+(hx+vx*2)*k,y+(hy+vy*2)*k]}
 c.save();c.translate(x,y);c.scale(k,k);
 F(S.shoe,"#101a2a");flip(S.shoe,"#101a2a");c.save();c.transform(1,0,-hip/44,1,0,0);F(S.legL,dark);F(S.legR,dark);c.restore();c.save();c.translate(hip,-44-br);c.rotate(lean);c.translate(0,44);
 F(S.neck,skin);F(S.nsh,"rgba(60,20,10,.22)");F(S.jac,suit);F(S.shade,"rgba(8,26,50,.16)");F(S.shirt,"#fdfaf2");F(S.tie,o.tie||"#d42e40");F(S.col,"#fff");flip(S.col,"#fff");F(S.lap,dark);flip(S.lap,dark);
 c.fillStyle="#0c1e38";[-56,-50].forEach(function(b){c.beginPath();c.arc(.7,b,.7,0,7);c.fill()});c.strokeStyle="rgba(8,26,50,.35)";c.lineWidth=.45;c.beginPath();c.moveTo(-.1,-59.5);c.quadraticCurveTo(.6,-50,1.6,-40);c.stroke();
 if(o.pin){c.fillStyle="#ff4f5e";c.beginPath();c.arc(6.2,-74.6,1.15,0,7);c.fill();c.fillStyle="#fff";c.beginPath();c.arc(6.2,-74.6,.5,0,7);c.fill()}
 c.save();c.translate(0,-85);c.rotate(o.nod||0);c.translate(0,85);
 c.fillStyle=skin;[-1,1].forEach(function(s){c.beginPath();c.ellipse(s*5.5-t*.5,-92.200,1,1.7,0,0,7);c.fill()});
 F(S.head,skin);F(S.hsh,"rgba(60,20,10,.12)");if(o.beard)F(S.beard,o.beard);
 /* crte lica: male i mirne; okret glave ih pomakne */
 c.save();c.translate(t*1.7,dip*1.3);c.strokeStyle=o.brow||o.hair;c.lineWidth=.62;c.lineCap="round";c.beginPath();c.moveTo(-3.200,-94.700);c.quadraticCurveTo(-2.2,-95.300,-1.200,-94.8);c.moveTo(1.2,-94.8);c.quadraticCurveTo(2.200,-95.3,3.2,-94.7);c.stroke();
 c.fillStyle="#1a2233";[-2.1,2.1].forEach(function(e){c.beginPath();c.ellipse(e+t*.3,-93.2+dip*.25,.5,.58*(1-.88*(o.blink||0)),0,0,7);c.fill()});
 c.strokeStyle="rgba(90,40,20,.42)";c.lineWidth=.5;c.beginPath();c.moveTo(.1+t*.3,-92.600);c.quadraticCurveTo(.9+t*.8,-90.800,-.2+t*.2,-90.6);c.stroke();
 if(o.open){c.fillStyle="#7a2b2b";c.beginPath();c.ellipse(0,-88.2,1.300,.95,0,0,7);c.fill()}else{c.strokeStyle="rgba(120,45,35,.85)";c.lineWidth=.55;c.beginPath();c.moveTo(-1.7-sm*.4,-88.6-sm*.2);c.quadraticCurveTo(0,-87.3+sm*.5,1.7+sm*.4,-88.6-sm*.2);c.stroke()}c.restore();
 F(S.hair,o.hair||"#33241c");c.restore();arm(-1,o.lh);arm(1,o.rh);c.restore();c.restore();return grip};

var B={tor:P("M-30 118C-33 78 -39 44 -43 22C-43 8 -27 4 -10 -2C-4 3 4 3 10 -2C27 4 43 8 43 22C39 44 33 78 30 118Z"),sh:P("M3 4C6 1 9 0 10 -2C27 4 43 8 43 22C39 44 33 78 30 118H12C14 70 18 28 3 4Z"),
 head:P("M-14 -28C-15 -52 15 -52 14 -28C14 -16 8 -8 0 -8C-8 -8 -14 -16 -14 -28Z"),hair:P("M-14.500 -26C-18 -44 -11 -54 0 -54C11 -54 18 -44 14.5 -26C14 -17 9 -13 0 -13C-9 -13 -14 -17 -14.5 -26Z"),col:P("M-11 -3C-5 4 5 4 11 -3L9 -6C4 0 -4 0 -9 -6Z")};
window.NKback=function(c,x,y,s,o){var k=s/100,up=o.up||0,w=o.w||0;c.save();c.translate(x,y);c.scale(k,k);c.rotate(w*.25);
 function arm(d){var a=(2.8+(.28-2.8)*up)*d+w,ax=d*36,ay=15,e=up<.1?a+d*.25:a*.5+w*.5,ex=ax+Math.sin(a)*36,ey=ay-Math.cos(a)*36,hx=ex+Math.sin(e)*36,hy=ey-Math.cos(e)*36;limb(c,ex,ey,hx,hy,5.6,3.8,o.skin);limb(c,hx,hy,hx+Math.sin(e)*7,hy-Math.cos(e)*7,4.4,3.2,o.skin);limb(c,ax,ay,ex,ey,9.5,7,o.shirt);c.fillStyle="rgba(8,26,50,.12)";c.beginPath();c.arc(ax,ay,8,0,7);c.fill()}
 if(up<.1){arm(-1);arm(1)}
 c.fillStyle=o.shirt;c.fill(B.tor);c.fillStyle="rgba(8,26,50,.12)";c.fill(B.sh);limb(c,0,4,0,-14,8,7.4,o.skin);c.fillStyle=o.trim;c.fill(B.col);
 c.fillStyle=o.ink;c.font="900 50px 'Big Shoulders Display',sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText(o.n,0,58);
 c.save();c.translate((o.turn||0)*2.5,0);c.rotate((o.turn||0)*.09);c.fillStyle=o.skin;c.beginPath();c.ellipse(-14.5,-28,2.6,4.4,0,0,7);c.ellipse(14.5,-28,2.6,4.4,0,0,7);c.fill();c.fill(B.head);c.fillStyle=o.hair;c.fill(B.hair);c.fillStyle="rgba(255,255,255,.08)";c.beginPath();c.ellipse(-4,-40,6,8,.3,0,7);c.fill();c.restore();
 if(up>=.1){arm(-1);arm(1)}c.restore()};
})();
