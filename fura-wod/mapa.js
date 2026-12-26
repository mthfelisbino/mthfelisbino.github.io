// Mapa da box: salas, portas, estações de missão, colisão, visão e caminho.
const T=50,MW=46,MH=31;
const SALAS=[
 {n:'Vestiário',x:1,y:1,w:10,h:8,c:'#8fc9d6'},{n:'Recepção',x:12,y:1,w:12,h:8,c:'#f0c987'},{n:'Cantina',x:25,y:1,w:9,h:8,c:'#f3a98c'},{n:'Depósito',x:35,y:1,w:10,h:8,c:'#b7a9c9'},
 {n:'Cardio',x:1,y:10,w:11,h:10,c:'#7f9fd1'},{n:'Salão do WOD',x:13,y:10,w:19,h:11,c:'#6f6a86'},{n:'Área de LPO',x:33,y:10,w:12,h:10,c:'#c98f8f'},
 {n:'Gaiola',x:1,y:21,w:13,h:9,c:'#8f86b8'},{n:'Pátio',x:15,y:22,w:15,h:8,c:'#9cc27a'},{n:'Fisio',x:31,y:21,w:14,h:9,c:'#8fd0b8'}];
const PORTAS=[[11,4,1,2],[24,4,1,2],[34,3,1,2],[4,9,2,1],[17,9,3,1],[27,9,2,1],[39,9,2,1],[12,14,1,3],[32,14,1,3],[5,20,2,1],[21,21,3,1],[37,20,2,1],[14,25,1,2],[30,25,1,2]];
// estações: x,y,w,h em quadrados
const EST={
 checkin:{n:'Fazer check-in',x:14,y:2,w:2,h:1},suor:{n:'Secar o suor do chão',x:2,y:6,w:1,h:1},remo:{n:'Remar 150 metros',x:2,y:12,w:1,h:3},
 corda:{n:'Pular corda',x:9,y:18,w:1,h:1},magnesio:{n:'Passar magnésio',x:3,y:23,w:1,h:1},parada:{n:'Segurar a parada de mão',x:11,y:28,w:1,h:1},
 wallball:{n:'Fazer wall ball',x:14,y:18,w:1,h:1},quadro:{n:'Decorar o WOD do quadro',x:24,y:10,w:3,h:1},barra:{n:'Montar a barra',x:38,y:12,w:4,h:1},
 halteres:{n:'Guardar os halteres',x:41,y:1,w:3,h:1},shake:{n:'Preparar o shake',x:31,y:1,w:2,h:1},fisio:{n:'Soltar os nós das costas',x:41,y:24,w:1,h:2},pneu:{n:'Virar o pneu',x:17,y:26,w:2,h:2}};
const CONS={luz:{n:'Religar a luz',x:36,y:1,w:1,h:1},crono:{n:'Parar o cronômetro',x:21,y:1,w:1,h:1}};
const SINO={x:22,y:15,w:1,h:1};
const DUTOS=[{x:9.5,y:1.5,p:1},{x:12.5,y:28.5,p:0},{x:44.5,y:7.5,p:3},{x:32.5,y:28.5,p:2},{x:25.5,y:7.5,p:5},{x:28.5,y:28.5,p:4}].map(d=>({x:d.x*T,y:d.y*T,p:d.p}));
const MOVEIS=[{k:'banco',x:5,y:3,w:3,h:1},{k:'armario',x:2,y:1,w:5,h:1},{k:'balcao',x:14,y:4,w:4,h:1},{k:'sofa',x:21,y:7,w:2,h:1},{k:'mesa',x:28,y:5,w:2,h:2},{k:'geladeira',x:26,y:1,w:1,h:1},
 {k:'caixa',x:37,y:5,w:1,h:1},{k:'caixa',x:38,y:5,w:1,h:1},{k:'caixa',x:42,y:6,w:1,h:1},{k:'bike',x:5,y:12,w:1,h:2},{k:'bike',x:7,y:12,w:1,h:2},{k:'rig',x:16,y:12,w:1,h:3},{k:'rig',x:28,y:12,w:1,h:3},{k:'caixa',x:27,y:19,w:1,h:1},{k:'caixa',x:18,y:18,w:1,h:1},
 {k:'anilhas',x:34,y:18,w:1,h:1},{k:'plataforma',x:36,y:16,w:4,h:1},{k:'rig',x:6,y:24,w:3,h:1},{k:'arvore',x:26,y:24,w:1,h:1},{k:'arvore',x:16,y:23,w:1,h:1},{k:'maca',x:34,y:25,w:2,h:1},{k:'gelo',x:43,y:21,w:1,h:1}];
const G=new Uint8Array(MW*MH).fill(1);
const enche=(x,y,w,h,v)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)G[j*MW+i]=v};
SALAS.forEach(s=>enche(s.x,s.y,s.w,s.h,0));PORTAS.forEach(p=>enche(...p,0));
for(const o of [...Object.values(EST),...Object.values(CONS),SINO,...MOVEIS]){enche(o.x,o.y,o.w,o.h,2);o.cx=(o.x+o.w/2)*T;o.cy=(o.y+o.h/2)*T}
const cel=(i,j)=>i<0||j<0||i>=MW||j>=MH?1:G[j*MW+i];
const solido=(x,y)=>cel(Math.floor(x/T),Math.floor(y/T))>0;
const livre=(x,y,r=15)=>!solido(x-r,y-r)&&!solido(x+r,y-r)&&!solido(x-r,y+r)&&!solido(x+r,y+r);
function anda(o,dx,dy){if(livre(o.x+dx,o.y))o.x+=dx;if(livre(o.x,o.y+dy))o.y+=dy}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// distância até a borda de um móvel, para saber se dá para usar
const perto=(p,o)=>Math.hypot(Math.max(o.x*T-p.x,0,p.x-(o.x+o.w)*T),Math.max(o.y*T-p.y,0,p.y-(o.y+o.h)*T));
const USO=62,ALCANCE=85;
// até onde a vista vai numa direção antes de bater na parede
function raio(x,y,a,max){const dx=Math.cos(a)||1e-9,dy=Math.sin(a)||1e-9;let i=Math.floor(x/T),j=Math.floor(y/T);const si=dx>0?1:-1,sj=dy>0?1:-1,tx=Math.abs(T/dx),ty=Math.abs(T/dy);
 let mx=((dx>0?(i+1)*T:i*T)-x)/dx,my=((dy>0?(j+1)*T:j*T)-y)/dy,d=0;while(d<max){if(mx<my){d=mx;mx+=tx;i+=si}else{d=my;my+=ty;j+=sj}if(cel(i,j)===1)return Math.min(d,max)}return max}
const ve=(a,b,max)=>{const d=dist(a,b);return d<max&&(d<1||raio(a.x,a.y,Math.atan2(b.y-a.y,b.x-a.x),d)>=d-1)};
const salaDe=p=>{const x=p.x/T,y=p.y/T;return SALAS.find(s=>x>=s.x&&x<s.x+s.w&&y>=s.y&&y<s.y+s.h)?.n||'corredor'};
// caminho em largura até o quadrado livre mais perto do destino
function caminho(a,b){const ini=Math.floor(a.y/T)*MW+Math.floor(a.x/T),de=new Int32Array(MW*MH).fill(-1),f=[ini];de[ini]=ini;let melhor=ini,md=1e9;
 for(let q=0;q<f.length;q++){const c=f[q],i=c%MW,j=(c-i)/MW,d=Math.hypot((i+.5)*T-b.x,(j+.5)*T-b.y);if(d<md){md=d;melhor=c}if(d<T*.75)break;
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const n=(j+v)*MW+i+u;if(cel(i+u,j+v)||de[n]>=0||(u&&v&&(cel(i+u,j)||cel(i,j+v))))continue;de[n]=c;f.push(n)}}
 const r=[];for(let c=melhor;c!==ini;c=de[c])r.push({x:(c%MW+.5)*T,y:(Math.floor(c/MW)+.5)*T});return r.reverse()}
const nasce=(k,n)=>{const a=k/n*Math.PI*2;return{x:SINO.cx+Math.cos(a)*105,y:SINO.cy+Math.sin(a)*105}};
