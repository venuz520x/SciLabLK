(()=>{
const box=document.createElement('canvas');
box.style.cssText='display:block;width:100%;height:320px;margin:12px 0;border-radius:18px;background:radial-gradient(circle at 50% 30%,#26367f,#0b1445);touch-action:pan-y;cursor:grab';
box.setAttribute('aria-label','කරකවිය හැකි 3D ආකෘතිය');
document.getElementById('s').after(box);
const c=box.getContext('2d');let yaw=.5,drag=null,Q=[],W,H,sy,cy;
box.onpointerdown=e=>{drag=e.clientX;box.setPointerCapture(e.pointerId)};
box.onpointermove=e=>{if(drag!==null){yaw+=(e.clientX-drag)/100;drag=e.clientX}};
box.onpointerup=box.onpointercancel=()=>drag=null;
const pr=(x,y,z)=>{const X=x*cy+z*sy,Z=z*cy-x*sy,Y=y*.94-Z*.34,D=Z*.94+y*.34,f=500/(500+D);return[W/2+X*f*H/320,H/2-Y*f*H/320,D,f*H/320]};
const ball=(x,y,z,r,col)=>{const p=pr(x,y,z);Q.push([p[2],()=>{const R=Math.max(.5,r*p[3]),g=c.createRadialGradient(p[0]-R/3,p[1]-R/3,R/9,p[0],p[1],R);g.addColorStop(0,'#fff');g.addColorStop(.35,col);g.addColorStop(1,'#0006');c.fillStyle=col;c.beginPath();c.arc(p[0],p[1],R,0,7);c.fill();c.fillStyle=g;c.fill()}])};
const line=(a,b,col,w=2)=>{const p=pr(...a),q=pr(...b);Q.push([(p[2]+q[2])/2,()=>{c.strokeStyle=col;c.lineWidth=w*p[3];c.lineCap='round';c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke()}])};
const poly=(pts,col)=>{const p=pts.map(v=>pr(...v));Q.push([p.reduce((s,v)=>s+v[2],0)/p.length+1,()=>{c.fillStyle=col;c.beginPath();p.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.fill()}])};
const circ=(x,y,z,r,n=24)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*6.283/n),y,z+r*Math.sin(i*6.283/n)]);
const ring=(x,y,z,r,col,w)=>circ(x,y,z,r).forEach((p,i,a)=>line(p,a[(i+1)%a.length],col,w));
const jar=(x,y,r,h,liq,level=.6)=>{ring(x,y,0,r,'#cdefff');ring(x,y+h,0,r,'#cdefff');for(let i=0;i<8;i++){const u=i*.785;line([x+r*Math.cos(u),y,r*Math.sin(u)],[x+r*Math.cos(u),y+h,r*Math.sin(u)],'#cdefff55',1)}if(liq){poly(circ(x,y+h*level,0,r),liq);poly(circ(x,y+2,0,r),liq)}};
const fr=v=>v-Math.floor(v),S=Math.sin,C=Math.cos;
const many=(n,f)=>{for(let i=0;i<n;i++)f(i,fr(i*.618),fr(i*.377))};
const leaf=(x,y,s,col)=>{const p=circ(0,0,0,1).map(v=>[x+v[0]*s*1.5,y+v[0]*s*.3,v[2]*s*.8]);poly(p,col);line(p[12],p[0],'#d9ffb0',2)};
const sun=t=>{ball(-150,105,0,24,'#ffd34d');many(9,(i,u,v)=>{const q=fr(t*.4+u);ball(-150+150*q,105-105*q,(v-.5)*60,3,'#fff2a0')})};
const flame=(x,y,t)=>many(12,(i,u,v)=>{const q=fr(t+u);ball(x+(v-.5)*26*(1-q),y+q*36,0,9*(1-q),q<.4?'#ffb020':'#ff5a1f')});
const scenes=[
['ශාක පටක',(t)=>many(75,(i)=>{const x=(i%5-2)*42,y=(Math.floor(i/5)%5-2)*38,z=(Math.floor(i/25)-1)*48;ball(x,y,z,19+S(t*2+i),['#7bd389','#4fb6a0','#b5d96a'][Math.floor(i/25)]);ball(x,y,z-19,5,'#6b3fa0')})],
['විභාජක',(t)=>{const q=fr(t/4)*34;[-1,1].forEach(d=>{ball(d*q,0,0,52-q/3,'#69c98a');ball(d*q*1.3,0,-48,15,'#8a4fc4');many(6,i=>ball(d*(8+q*2),(i-2.5)*13,-55,4,'#ff8ac0'))})}],
['කඳ',(t)=>{[-90,-30,30,90].forEach(y=>{ring(0,y,0,100,'#8fd16a',5);ring(0,y,0,62,'#e0b45c',3)});many(8,i=>{const u=i*.785,x=80*C(u),z=80*S(u);line([x,-90,z],[x,90,z],'#d9774a',7);ball(x,-90+180*fr(t/3+i/8),z,8,'#5ec8ff')})}],
['හරිතලව',(t)=>{ring(0,0,0,120,'#9be27a',4);many(22,(i,u,v)=>{const g=i*.29+t*.5,r=45+55*v;ball(r*C(g),(u-.5)*70,r*S(g),11,'#39b54a')});ball(0,0,0,30,'#a56fd0')}],
['පිෂ්ට',(t,k)=>{leaf(0,-40,70,k>2?'#3b2a6b':k?'#d8d2a0':'#3fae55');const q=fr(t);line([80,130,0],[30,50,0],'#eee',10);ball(30,45-75*q,0,8,'#c9781e')}],
['ආලෝකය',(t)=>{sun(t);leaf(10,0,75,'#3fae55');poly([[-5,30,-62],[35,38,-62],[35,-30,-62],[-5,-38,-62]],'#111')}],
['CO',(t)=>{[-85,85].forEach((x,j)=>{jar(x,-90,65,170,null);leaf(x,0,32,j?'#3fae55':'#b9c46a');many(16,(i,u,v)=>{if(j)ball(x+45*S(t+i),-70+140*u,45*C(t*.7+i*2),5,'#cfd8e8')})});ball(-85,-75,0,18,'#eee')}],
['හරිතප්‍රද',(t)=>{sun(t);const p=(r,col,z)=>poly(circ(0,0,0,r).map(v=>[v[0]*1.5,v[2]*.8,z+S(t)*3]),col);p(80,'#e8efb0',0);p(48,'#2f9e44',-2);line([-150,0,0],[-70,0,0],'#2f9e44',6)}],
['O₂',(t)=>{jar(0,-110,100,210,'#3aa7d955',.9);many(6,i=>{const x=(i-2.5)*22;line([0,-105,0],[x+8*S(t+i),-20,0],'#3fae55',5);leaf(x,-30,14,'#4cc764')});many(30,(i,u,v)=>ball((u-.5)*70+5*S(t*3+i),-30+110*fr(t*.3+v),(v-.5)*60,4,'#e8fbff'))}],
['පෙරීම',(t)=>{many(12,i=>{const u=i*.524;line([85*C(u),110,85*S(u)],[7*C(u),20,7*S(u)],'#e9f6ff66')});ring(0,110,0,85,'#cdefff',3);many(20,(i,u,v)=>ball((u-.5)*80,65+25*v,(v-.5)*50,7,'#8a6039'));jar(0,-120,60,90,'#9fd8ff88',.2+.6*fr(t/10));ball(0,20-100*fr(t),0,5,'#9fd8ff')}],
['ද්‍රාවක',(t)=>{jar(0,-100,75,200,null);many(45,(i,u,v)=>{const top=i%2,y=top?15+60*u:-90+75*u;ball(100*(v-.5),y+4*S(t*2+i),70*(fr(i*.73)-.5),top?9:11,top?'#ffcf4d':'#4aa8ff')});ball(0,-90+150*fr(t/2),0,8,'#ff6fae')}],
['සරල',(t)=>{jar(-110,-60,48,90,'#4aa8ff99');flame(-110,-112,t);line([-110,30,0],[-110,80,0],'#cdefff',8);line([-110,80,0],[95,-5,0],'#cdefff',12);line([-60,57,0],[50,14,0],'#4aa8ff77',28);jar(110,-110,38,70,'#bfe9ff99',.15+.6*fr(t/10));many(7,i=>{const q=fr(t*.3+i/7);ball(-110+205*q,80-85*q,0,5,'#fff')})}],
['වර්ණලේඛ',(t)=>{poly([[-55,-100,0],[55,-100,0],[55,115,0],[-55,115,0]],'#f4f1e4');jar(0,-125,80,50,'#4aa8ff55');const q=Math.min(1,fr(t/9)*1.3);['#e0455e','#f2b632','#3a6fe0'].forEach((col,j)=>many(9,(i,u,v)=>ball((u-.5)*22,-70+q*(60+55*j)+(v-.5)*10,-3,6,col)));line([-55,-70+q*185,-4],[55,-70+q*185,-4],'#6bbde8')}],
['හුමාල',(t)=>{jar(-130,-60,40,80,'#4aa8ff99');flame(-130,-112,t);jar(0,-60,48,90,'#9fd8ff55');many(9,(i,u,v)=>leaf((u-.5)*50,-45+40*v,9,'#4cc764'));jar(130,-105,36,80,'#9fd8ff88');line([-130,20,0],[0,70,0],'#cdefff',7);line([0,70,0],[130,-5,0],'#cdefff',7);many(12,i=>{const q=fr(t*.25+i/12)*2;ball(q<1?-130+130*q:130*(q-1),q<1?20+50*q:70-75*(q-1),0,5,i%3?'#fff':'#ffe066')})}],
['භාගික',(t)=>{jar(0,-110,55,60,'#c98bff88');flame(0,-155,t);jar(0,-50,28,170,null);many(9,i=>ring(0,-40+i*18,0,26,'#9ab',2));many(36,(i,u)=>{const fast=i%3,q=fr(t*(fast?.3:.14)+u);ball(20*C(i+t),-50+(fast?170:80)*q,20*S(i+t),5,fast?'#ffd34d':'#c98bff')});line([0,120,0],[120,60,0],'#cdefff',9)}],
['පුනස්ඵටිකී',(t)=>{jar(0,-100,100,170,'#4aa8ff44',.85);const g=Math.min(1,fr(t/10)*1.3);many(64,(i)=>{const x=(i%4-1.5),y=(Math.floor(i/4)%4-1.5),z=(Math.floor(i/16)-1.5),s=1+(1-g)*(2+S(i));ball(x*24*s,y*24*s-30,z*24*s,10,i%2?'#f5fbff':'#a8d8ff')})}],
['යාන්ත්‍රික',(t)=>many(130,i=>{const x=-180+i*2.8,u=i*.8,d=18*S(t*5-i*.09);ball(x+d*.6,30*C(u)+d,30*S(u),4,'#ffc857')})],
['තීර්යක්',(t)=>many(60,i=>{const x=-177+i*6,y=60*S(t*4-i*.22);line([x,0,0],[x,y,0],'#ffffff33',1);ball(x,y,0,i==30?11:6,i==30?'#ff5a7a':'#55d6ff')})],
['අන්වායාම',(t)=>many(33,i=>{const x=-176+i*11+14*S(t*4-i*.5);ring(x,0,0,1,'#000');many(10,j=>ball(x,48*C(j*.628),48*S(j*.628),4,i==16?'#ff5a7a':'#8ef0b0'))})],
['තාරතාව',(t,k)=>{const f=4+k*4;poly([[-180,-20,-60],[20,-20,-60],[20,-20,60],[-180,-20,60]],'#9a6b3f');const tip=35*S(t*f);for(let i=0;i<20;i++){const x=20+i*8;line([x,-14+tip*(i/20)**2,0],[x+8,-14+tip*((i+1)/20)**2,0],'#dfe8ef',9)}many(5,i=>ring(175,-14,0,20+100*fr(t*f/12+i/5),'#7fd8ff',1))}]
];
const clean=s=>s.replace(/\u200d/g,'');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function frame(ms){
  const d=devicePixelRatio||1;W=box.clientWidth;H=box.clientHeight;
  if(box.width!==W*d|0){box.width=W*d;box.height=H*d}
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);
  const found=scenes.find(s=>clean(P[a].n).includes(clean(s[0])));
  box.hidden=!found;Q=[];
  if(found){const t=calm?2:ms/1000,an=yaw+(calm?0:S(t*.3)*.35);sy=S(an);cy=C(an);
    c.save();if(W<420){c.translate(W/2,H/2);c.scale(W/420,W/420);c.translate(-W/2,-H/2)}
    found[1](t,k);Q.sort((m,n)=>n[0]-m[0]).forEach(q=>q[1]());c.restore()}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
