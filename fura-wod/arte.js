// Desenhos em canvas: macacos, equipamentos e o mapa da box.
const INK='#2f0f45',SOL='#ffcf1a',ROSA='#ff4b86',AGUA='#2fd0c8',PAPEL='#fffaf0';
const rr=(c,x,y,w,h,r,f)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}};
const bola=(c,x,y,r,f,ry=r)=>{c.beginPath();c.ellipse(x,y,r,ry,0,0,7);c.fillStyle=f;c.fill()};
const risco=(c,p,cor,l)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=cor;c.lineWidth=l;c.lineCap=c.lineJoin='round';c.stroke()};
const escuro=(h,k=.8)=>{const n=parseInt(h.slice(1),16);return `rgb(${(n>>16)*k|0},${(n>>8&255)*k|0},${(n&255)*k|0})`};
// macaco: pé em (0,0), uns 62 de altura. o: {dir,anda,t,morto,fantasma,cara}
function macaco(c,x,y,cor,o={}){c.save();c.translate(x,y);if(o.esc)c.scale(o.esc,o.esc);if(o.fantasma)c.globalAlpha*=.5;const s=escuro(cor);
 if(o.morto){bola(c,0,4,34,'#0004',9);c.translate(30,-14);c.rotate(-Math.PI/2)}else if(!o.fantasma&&!o.semSombra)bola(c,0,0,19,'#0004',6);
 c.scale(o.dir<0?-1:1,1);const b=o.anda?Math.sin(o.t*16):0,pulo=o.anda?-Math.abs(b)*4:Math.sin((o.t||0)*2.5)*.8;
 risco(c,[[-13,-14],[-24,-12+b*3],[-27,-24+b*3]],s,4);// rabo
 if(!o.fantasma){risco(c,[[-6,-12],[-6+b*6,-2]],s,8);risco(c,[[6,-12],[6-b*6,-2]],s,8)}
 c.translate(0,pulo);rr(c,-13,-28,26,20,8,INK);rr(c,-13,-17,26,4,0,cor);risco(c,[[-12,-23],[-17,-14-b*4]],cor,7);risco(c,[[12,-23],[17,-14+b*4]],cor,7);
 bola(c,-20,-42,8,cor);bola(c,20,-42,8,cor);bola(c,-20,-42,4.5,'#ffe2c2');bola(c,20,-42,4.5,'#ffe2c2');bola(c,0,-43,21,cor,19);
 bola(c,-5.5,-43,9.5,'#ffe2c2');bola(c,8.5,-43,9.5,'#ffe2c2');bola(c,2,-34,14,'#ffe2c2',8.5);
 c.save();c.beginPath();c.ellipse(0,-43,21,19,0,0,7);c.clip();c.fillStyle=PAPEL;c.fillRect(-22,-57,44,6.5);c.fillStyle=ROSA;c.fillRect(-22,-55,44,2.5);c.restore();
 if(o.morto){for(const k of [-4,9]){risco(c,[[k-3,-46],[k+3,-40]],INK,2.5);risco(c,[[k+3,-46],[k-3,-40]],INK,2.5)}bola(c,3,-31,4,INK,3);rr(c,-11,-66,22,11,4,'#bfe9ff')}
 else if(o.cara==='mau'){bola(c,-4,-43,5.5,'#fff');bola(c,9,-43,5.5,'#fff');bola(c,-1,-42,2.6,INK);bola(c,12,-42,2.6,INK);risco(c,[[-10,-50],[0,-46]],INK,3);risco(c,[[15,-50],[6,-46]],INK,3);risco(c,[[-3,-32],[4,-30],[11,-34]],INK,2.6)}
 else{bola(c,-3,-43,3,INK,3.8);bola(c,9.5,-43,3,INK,3.8);bola(c,-2,-44.5,1,'#fff');bola(c,10.5,-44.5,1,'#fff');c.beginPath();c.arc(3,-35,5,.2,Math.PI-.2);c.strokeStyle=INK;c.lineWidth=2.4;c.lineCap='round';c.stroke()}
 if(o.fantasma){c.beginPath();c.ellipse(0,-68,12,4,0,0,7);c.strokeStyle=SOL;c.lineWidth=3;c.stroke()}
 c.restore()}
const ANILHA=['#e5484d','#3b82f6','#f2b705','#2faa5b','#e8e8ee'];
const halter=(c,x,y,k=1,f='#33323f')=>{rr(c,x-14*k,y-2*k,28*k,4*k,1,'#c9ccd6');for(const s of [-1,1]){rr(c,x+s*13*k-5*k,y-9*k,10*k,18*k,3*k,f)}};
const kettle=(c,x,y,k=1,f=ROSA)=>{c.beginPath();c.arc(x,y-10*k,7*k,Math.PI,0);c.strokeStyle=INK;c.lineWidth=4*k;c.stroke();bola(c,x,y,11*k,f);bola(c,x-4*k,y-3*k,3*k,'#fff6')};
const pneu=(c,x,y,rx,ry)=>{bola(c,x,y+5,rx,'#0004',ry);bola(c,x,y,rx,'#23222b',ry);bola(c,x,y,rx*.72,'#3b3a47',ry*.72);bola(c,x,y,rx*.45,'#6b7a45',ry*.45);for(let i=0;i<14;i++){const a=i/14*6.283;risco(c,[[x+Math.cos(a)*rx*.84,y+Math.sin(a)*ry*.84],[x+Math.cos(a)*rx*.97,y+Math.sin(a)*ry*.97]],'#4c4b5a',4)}};
// equipamentos no mapa, desenhados dentro do retângulo do móvel
const EQP={
 checkin(c,w,h){rr(c,2,14,w-4,h-14,6,'#a8703a');rr(c,2,14,w-4,9,4,'#c98a4c');rr(c,34,-6,32,24,4,INK);rr(c,37,-3,26,17,2,AGUA);risco(c,[[43,6],[48,10],[57,1]],'#fff',3)},
 suor(c,w,h){bola(c,25,34,21,'#5bc0eb',11);bola(c,20,31,8,'#a9e2fa',3);risco(c,[[36,-8],[27,30]],'#c98a4c',4);rr(c,14,26,26,8,3,ROSA)},
 remo(c,w,h){rr(c,20,20,10,h-28,3,'#9aa0b0');rr(c,12,8,26,26,13,'#33323f');bola(c,25,21,8,'#6c7080');rr(c,14,h-62,22,18,6,INK);rr(c,10,46,30,6,3,ROSA);rr(c,16,-8,18,12,3,'#222');rr(c,19,-5,12,6,1,AGUA)},
 corda(c){c.beginPath();c.ellipse(25,22,18,14,0,0,7);c.strokeStyle=ROSA;c.lineWidth=4;c.stroke();c.beginPath();c.ellipse(25,24,10,7,0,0,7);c.stroke();rr(c,4,28,7,18,3,INK);rr(c,38,28,7,18,3,INK)},
 magnesio(c){rr(c,17,18,16,30,3,'#6c7080');bola(c,25,16,21,'#454355',11);bola(c,25,13,17,'#fff',7);bola(c,40,40,6,'#fff9',3)},
 parada(c,w,h){rr(c,0,8,w,36,4,'#3b82f6');rr(c,6,12,w-12,28,3,'#6ba4ff');risco(c,[[25,18],[25,34]],'#fff',4);risco(c,[[18,27],[25,34],[32,27]],'#fff',4)},
 wallball(c){rr(c,2,-8,18,34,3,'#e9e4d8');bola(c,11,6,6,ROSA);bola(c,30,32,15,'#23222b');bola(c,26,27,5,'#5a5868');risco(c,[[17,34],[43,30]],SOL,3)},
 quadro(c,w,h){rr(c,0,-4,w,46,4,'#c98a4c');rr(c,5,1,w-10,36,2,'#26443c');c.fillStyle='#fff';c.font='800 15px Nunito,sans-serif';c.fillText('WOD DO DIA',14,17);risco(c,[[14,25],[80,25]],'#fff9',3);risco(c,[[14,32],[60,32]],'#fff9',3);risco(c,[[118,30],[127,18],[136,30]],SOL,3)},
 barra(c,w,h){rr(c,8,22,w-16,5,2,'#d7dae3');[[22,20,0],[34,17,1],[45,13,2]].forEach(([x,r,k])=>{rr(c,x-4,24-r,9,r*2,3,ANILHA[k]);rr(c,w-x-5,24-r,9,r*2,3,ANILHA[k])})},
 halteres(c,w,h){rr(c,2,8,w-4,h-10,5,'#454355');rr(c,2,24,w-4,4,0,'#6c7080');for(let i=0;i<4;i++)halter(c,22+i*35,16,.8,ANILHA[i]);for(let i=0;i<4;i++)halter(c,22+i*35,37,.8)},
 shake(c,w,h){rr(c,0,16,w,h-16,5,'#e9e4d8');rr(c,0,16,w,7,3,'#fff');rr(c,16,-6,18,28,4,ROSA);rr(c,14,-10,22,7,2,INK);rr(c,56,-10,28,32,5,INK);rr(c,60,-2,20,13,2,SOL)},
 fisio(c,w,h){rr(c,4,2,w-8,h-6,8,'#fff');rr(c,8,6,w-16,h-14,6,AGUA);rr(c,10,8,w-20,18,6,'#fff')},
 pneu(c,w,h){pneu(c,w/2,h/2,46,42)},
 luz(c){rr(c,6,0,38,44,4,'#9aa0b0');rr(c,10,4,30,36,2,'#c9ccd6');c.beginPath();c.moveTo(28,7);c.lineTo(16,24);c.lineTo(24,24);c.lineTo(21,37);c.lineTo(34,19);c.lineTo(26,19);c.fillStyle=SOL;c.fill()},
 crono(c){rr(c,-4,2,58,34,5,'#1b1a22');c.fillStyle='#ff4040';c.font='800 21px monospace';c.fillText('00:45',-3+1,26,56)},
 sino(c){bola(c,25,30,31,'#0003',22);bola(c,25,25,29,SOL,22);bola(c,25,24,22,INK,16);c.beginPath();c.moveTo(11,28);c.quadraticCurveTo(15,24,15,14);c.arc(25,11,10,Math.PI,0);c.quadraticCurveTo(35,24,39,28);c.closePath();c.fillStyle=SOL;c.fill();bola(c,25,30,4,ROSA)},
 banco(c,w){rr(c,3,16,w-6,20,5,'#a8703a');rr(c,3,16,w-6,11,5,'#c98a4c')},
 armario(c,w,h){for(let i=0;i<w/25;i++){rr(c,i*25+1,-6,23,h,3,i%3?'#4b88b8':'#e9b200');risco(c,[[i*25+7,4],[i*25+17,4]],'#0004',2);bola(c,i*25+18,20,2,'#fff')}},
 balcao(c,w,h){rr(c,0,8,w,h-10,8,'#a8703a');rr(c,0,8,w,18,8,'#e0a35f')},
 sofa(c,w,h){rr(c,0,4,w,h-6,10,'#c43c6c');rr(c,8,18,w-16,20,6,ROSA)},
 mesa(c,w,h){bola(c,w/2,h/2+5,46,'#0003',40);bola(c,w/2,h/2,44,'#fff',38);bola(c,w/2-12,h/2-4,10,ROSA,8);bola(c,w/2+14,h/2+8,10,AGUA,8)},
 geladeira(c,w,h){rr(c,3,-18,w-6,h+14,5,'#dfe6ee');risco(c,[[4,2],[46,2]],'#9aa0b0',2);risco(c,[[38,-10],[38,-3]],'#6c7080',3)},
 caixa(c,w,h){rr(c,3,2,w-6,h-6,3,'#a8703a');rr(c,3,2,w-6,26,3,'#d9a066');c.fillStyle=INK;c.font='800 15px Nunito,sans-serif';c.fillText('60',16,21)},
 bike(c,w,h){bola(c,25,24,20,'#33323f');bola(c,25,24,13,'#9aa0b0');for(let i=0;i<6;i++)risco(c,[[25,24],[25+Math.cos(i)*13,24+Math.sin(i)*13]],'#33323f',2);rr(c,20,40,10,34,3,ROSA);rr(c,13,72,24,16,7,INK)},
 rig(c,w,h){const f=(x,y)=>{rr(c,x-5,y-5,10,10,2,ROSA)};if(w>h){risco(c,[[8,14],[w-8,14]],'#e8e8ee',5);risco(c,[[8,36],[w-8,36]],'#e8e8ee',5);for(const x of [8,w/2,w-8]){f(x,14);f(x,36)}}else{risco(c,[[14,8],[14,h-8]],'#e8e8ee',5);risco(c,[[36,8],[36,h-8]],'#e8e8ee',5);for(const y of [8,h/2,h-8]){f(14,y);f(36,y)}}},
 anilhas(c){[0,1,2,3].forEach(i=>{bola(c,25,40-i*8,21,escuro(ANILHA[i],.7),10);bola(c,25,37-i*8,21,ANILHA[i],10)});bola(c,25,13,5,'#222',2.5)},
 plataforma(c,w,h){rr(c,2,2,w-4,h-4,4,'#33323f');rr(c,52,4,w-104,h-8,2,'#d9a066');rr(c,14,22,w-28,5,2,'#d7dae3');rr(c,24,8,9,34,3,ANILHA[0]);rr(c,w-33,8,9,34,3,ANILHA[0])},
 arvore(c){rr(c,20,20,10,26,3,'#8a5a33');bola(c,25,6,28,'#3f8f4f',25);bola(c,18,-1,14,'#5fb367',12)},
 maca(c,w,h){rr(c,2,8,w-4,h-14,8,'#fff');rr(c,30,12,w-36,h-22,5,'#7cc4ff');rr(c,7,13,20,h-24,5,'#dfe6ee')},
 gelo(c){rr(c,2,4,46,40,6,'#4b88b8');rr(c,6,8,38,30,4,'#d9f3ff');for(const [x,y] of [[12,14],[26,12],[18,25],[31,25]])rr(c,x,y,9,9,2,'#8fd3f4')}};
function pintaMapa(k){const m=document.createElement('canvas');m.width=MW*T*k;m.height=MH*T*k;const c=m.getContext('2d');c.scale(k,k);c.fillStyle='#1d0a2c';c.fillRect(0,0,MW*T,MH*T);
 for(const s of SALAS){const x=s.x*T,y=s.y*T,w=s.w*T,h=s.h*T;c.fillStyle=s.c;c.fillRect(x,y,w,h);c.fillStyle='#ffffff14';for(let j=0;j<s.h;j++)for(let i=j%2;i<s.w;i+=2)c.fillRect(x+i*T,y+j*T,T,T);
  if(s.n==='Pátio')for(let i=0;i<90;i++){const u=x+(i*97)%w,v=y+(i*61)%h;risco(c,[[u,v],[u+3,v-7]],'#6fa04f',2)}
  if(s.n==='Salão do WOD'){c.strokeStyle='#ffcf1a99';c.lineWidth=6;c.strokeRect(x+130,y+60,w-260,h-150);c.beginPath();c.arc(SINO.cx,SINO.cy,140,0,7);c.stroke()}
  c.save();c.globalAlpha=.3;c.fillStyle=INK;c.font='400 44px "Lilita One",sans-serif';c.textAlign='center';c.fillText(s.n,x+w/2,y+h*(s.n==='Salão do WOD'||s.n==='Cantina'?.9:s.n==='Área de LPO'?.5:.68));c.restore()}
 for(const [x,y,w,h] of PORTAS){c.fillStyle='#b9a9c9';c.fillRect(x*T,y*T,w*T,h*T);c.fillStyle='#ffcf1a88';if(w<h){c.fillRect(x*T,y*T,5,h*T);c.fillRect(x*T+T-5,y*T,5,h*T)}else{c.fillRect(x*T,y*T,w*T,5);c.fillRect(x*T,y*T+T-5,w*T,5)}}
 for(let j=0;j<MH;j++)for(let i=0;i<MW;i++)if(cel(i,j)===1){const X=i*T,Y=j*T;c.fillStyle='#4a2a63';c.fillRect(X,Y,T+.5,T+.5);if(cel(i,j+1)!==1&&j<MH-1){c.fillStyle='#d9cfe6';c.fillRect(X,Y+16,T+.5,34);c.fillStyle='#ff4b86';c.fillRect(X,Y+32,T+.5,6);c.fillStyle='#0003';c.fillRect(X,Y+T,T+.5,8)}}
 for(const d of DUTOS){rr(c,d.x-21,d.y-15,42,30,6,'#1b1a22');for(let i=0;i<4;i++)rr(c,d.x-16,d.y-10+i*6,32,3,1,'#6c7080')}
 for(const [k2,o] of [...Object.entries(EST),...Object.entries(CONS),['sino',SINO],...MOVEIS.map(o=>[o.k,o])]){c.save();c.translate(o.x*T,o.y*T);if(!['suor','corda','sino','parada'].includes(k2)){c.fillStyle='#0003';c.beginPath();c.roundRect(3,8,o.w*T-2,o.h*T-4,8);c.fill()}EQP[k2](c,o.w*T,o.h*T);c.restore()}
 return m}
