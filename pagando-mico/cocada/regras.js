if(typeof module!=='undefined')Object.assign(globalThis,require('../sala/base.js'));
// Cocada: macacos numa ilha jogando cocos que estouram. Mundo é a arena, igual em todos os celulares: como cada coco leva
// a hora certa de estourar, todo mundo calcula o mesmo estouro sozinho. Partida roda só em quem criou a sala e dá a palavra final.
const MAX=4,W=9,H=11,FUSO=2.4,CORRENTE=.13,AGUA=.45,VOO=.45,LARGADA=3.2,ANEIS=[62,76,88,100,112];
const DX=[0,0,1,0,-1],DY=[0,-1,0,1,0];// 1 cima, 2 direita, 3 baixo, 4 esquerda
const LIVRE=0,PEDRA=1,CAIXA=2,MAR=3,cel=(x,y)=>y*W+x,anel=n=>Math.min(n%W,W-1-n%W,Math.floor(n/W),H-1-Math.floor(n/W));
// um quarto de cada ilha, espelhado para os outros: # pedra, + pode ter caixa, . livre
const ILHAS={praia:['..+++','.++#+','+#+++','+++#+','+#++.','+++#.'],selva:['..++#','.#+++','+++#+','+#+++','++.+#','#+++.'],box:['..+++','.++#+','+#+++','+++++','+##+#','+++..']};
const LADOS=[[0,0],[W-1,H-1],[W-1,0],[0,H-1]];
const ITENS=[['coco',30],['forca',30],['tenis',18],['casco',11],['pimenta',11]];
class Mundo{
 constructor(d){Object.assign(this,{cel:[],den:{},itens:{},cocos:[],agua:[],pl:{},t0:0,anel:0,pim:null,ilha:'praia'},JSON.parse(JSON.stringify(d||{})))}
 toJSON(){const {ao,...d}=this;return d}
 em(p){return cel(Math.round(p.x),Math.round(p.y))}
 tranca(n,p,t){return this.cel[n]!==LIVRE||this.cocos.some(c=>c.c===n&&!(c.tv>t))&&this.em(p)!==n}
 // anda pelo corredor e ajeita sozinho nas esquinas
 anda(p,d,dist,t){if(!d)return;const hz=d===2||d===4,s=d===2||d===3?1:-1,A=hz?'x':'y',B=hz?'y':'x';
  const livre=(a,b)=>{const x=hz?a:b,y=hz?b:a;return x>=0&&y>=0&&x<W&&y<H&&!this.tranca(cel(x,y),p,t)};
  while(dist>1e-6){const k=Math.min(dist,.2);dist-=k;const a=Math.round(p[A]),b=Math.round(p[B]),fora=p[B]-b,passou=(p[A]-a)*s,vai=livre(a+s,b);
   if(Math.abs(fora)>.001){const g=Math.sign(fora);
    if(vai||passou<-.001){const m=Math.min(Math.abs(fora),k);p[B]-=g*m;p[A]+=s*(vai?k-m:Math.min(k-m,-passou))}
    else if(Math.abs(fora)>.1&&livre(a+s,b+g)&&livre(a,b+g))p[B]+=g*k;
    else return}
   else{p[B]=b;if(vai)p[A]+=s*k;else if(passou<0)p[A]+=s*Math.min(k,-passou);else return}}}
 // até onde a água vai; quebra(n) diz se para ali
 raio(c,r,f){f(c,0);for(let d=1;d<5;d++)for(let k=1;k<=r;k++){const x=c%W+DX[d]*k,y=Math.floor(c/W)+DY[d]*k,n=cel(x,y);if(x<0||y<0||x>=W||y>=H||this.cel[n]===PEDRA||this.cel[n]===MAR)break;const cx=this.cel[n]===CAIXA;f(n,d,k===r||cx);if(cx)break}}
 estoura(c){this.cocos=this.cocos.filter(x=>x!==c);const cs=[],quebra=[];
  this.raio(c.c,c.r,(n,d,fim)=>{cs.push([n,d,fim?1:0]);if(this.cel[n]===CAIXA)quebra.push(n);else if(this.itens[n]&&this.itens[n].t+AGUA<c.te)delete this.itens[n];
   for(const o of this.cocos)if(o.c===n&&!(o.tv>c.te))o.te=Math.min(o.te,c.te+CORRENTE)});
  for(const n of quebra){this.cel[n]=LIVRE;if(this.den[n]){this.itens[n]={k:this.den[n],t:c.te};delete this.den[n]}}
  this.agua.push({t:c.te,cs,q:c.q});this.ao?.('bum',{c,cs,quebra})}
 alaga(r){for(let n=0;n<W*H;n++)if(anel(n)===r){this.cel[n]=MAR;delete this.den[n];delete this.itens[n]}this.cocos=this.cocos.filter(c=>anel(c.c)!==r);this.ao?.('mare',{r})}
 // tudo que tem hora marcada acontece aqui, na ordem
 avanca(t){for(;;){const c=this.cocos.reduce((a,b)=>!a||b.te<a.te||b.te===a.te&&b.id<a.id?b:a,null),m=this.anel<ANEIS.length?this.t0+ANEIS[this.anel]:Infinity;if(Math.min(c?.te??Infinity,m)>t)break;m<=(c?.te??Infinity)?this.alaga(this.anel++):this.estoura(c)}
  this.agua=this.agua.filter(a=>a.t+AGUA>t-.3)}
 molhou(p,t){const n=this.em(p);return this.agua.find(a=>a.t<=t&&t<a.t+AGUA&&a.cs.some(x=>x[0]===n))}
 meus(i){return this.cocos.filter(c=>c.q===i).length}
 // onde cai o coco arremessado: três casas à frente, por cima de tudo; se não couber, mais perto
 mira(p,o,t){const x=Math.round(p.x),y=Math.round(p.y);for(const k of [3,2,4,1]){const a=x+DX[o]*k,b=y+DY[o]*k;if(a>=0&&b>=0&&a<W&&b<H&&this.cel[cel(a,b)]===LIVRE&&!this.cocos.some(c=>c.c===cel(a,b)))return cel(a,b)}return -1}
}
function novaIlha(ilha,quem,t0){const q=ILHAS[ilha],m=new Mundo({ilha,t0});for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=q[Math.min(y,H-1-y)][Math.min(x,W-1-x)];m.cel.push(c==='#'?PEDRA:c==='+'&&Math.random()<.8?CAIXA:LIVRE)}
 const tot=ITENS.reduce((a,x)=>a+x[1],0);m.cel.forEach((c,n)=>{if(c!==CAIXA||Math.random()>.45)return;let r=Math.random()*tot;m.den[n]=ITENS.find(x=>(r-=x[1])<0)[0]});
 const l=quem.length>2?mistura(LADOS):Math.random()<.5?[LADOS[0],LADOS[1]]:[LADOS[2],LADOS[3]];quem.forEach((i,k)=>m.pl[i]={x:l[k][0],y:l[k][1],d:0,o:l[k][1]?1:3,q:1,r:2,v:3.4,esc:0,vivo:true,k:0});return m}
const NOMES=['Pipoca','Paçoca','Farofa'];
class Partida extends Sala{
 constructor(envia,d){super(envia,{max:MAX,tot:3,robos:0,arena:'sorteio',rod:0,m:null,vit:{},bots:[],seq:0,res:null,base:Math.floor(Date.now()/1e3)-10},d);this.mem={};
  if(d?.m){this.m=new Mundo(d.m);if(d.fase==='jogo'){this.fase='placar';this.res={v:null,volta:true};this.fim_=this.t+25}}}
 guarda(){const {mem,...d}=super.guarda();return d}
 agora(){return (globalThis.RELOGIO?globalThis.RELOGIO():Date.now()/1e3)-this.base}
 conf(){return{tot:this.tot,robos:this.robos,arena:this.arena}}
 ajusta(m){if(this.fase!=='lobby')return;if([2,3,5].includes(m.tot))this.tot=m.tot;if([0,1,2,3].includes(m.robos))this.robos=m.robos;if(m.arena==='sorteio'||ILHAS[m.arena])this.arena=m.arena;this.pub()}
 estado(){const s={tot:this.tot,robos:this.robos,arena:this.arena,rod:this.rod,vit:this.vit,bots:this.bots,T:this.agora(),q:this.seq,res:this.res};if(this.m&&this.fase!=='lobby')s.m=this.m;return s}
 ev(e){this.seq++;this.todos({t:'ev',q:this.seq,e})}
 // ---------- fluxo ----------
 poeBots(){const usados=this.ativos().map(p=>p.c);this.bots=Array.from({length:Math.min(this.robos,MAX-this.ativos().length)},(_,k)=>{let c=4;while(usados.includes(c))c++;usados.push(c);return{i:101+k,n:NOMES[k],c}});return this.ativos().length+this.bots.length}
 comeca(){if(!['lobby','fim'].includes(this.fase)||this.poeBots()<2)return;this.rod=0;this.vit={};this.res=null;this.rodada()}
 rodada(){if(this.poeBots()<2){this.todos({t:'av',m:'Precisa de pelo menos 2 macacos.'});return this.lobby()}
  this.rod++;const ks=Object.keys(ILHAS),quem=[...this.ativos(),...this.bots].map(p=>p.i);quem.forEach(i=>this.vit[i]??=0);
  this.m=novaIlha(this.arena==='sorteio'?ks[(this.rod-1+(this.ini??=Math.floor(Math.random()*3)))%3]:this.arena,quem,this.agora()+LARGADA);this.fimR=0;this.res=null;this.mem={};this.vai('jogo',0)}
 lobby(){this.ps=this.ativos();this.m=this.res=null;this.bots=[];this.vai('lobby',0)}
 fecha(v){if(v!=null)this.vit[v]++;this.res={v};this.vai('placar',v!=null&&this.vit[v]>=this.tot?3:4)}
 acaba(g){const h=this.ativos().filter(p=>this.vit[p.i]!=null).map(p=>p.i),mi=Math.min(...h.map(i=>this.vit[i])),perde=h.filter(i=>i!==g&&this.vit[i]===mi);this.res={g,perde,mico:perde.length?sorteia(MICOS):null};this.vai('fim',0)}
 sai(p){p.saiu=this.agora();super.sai(p)}
 derruba(i,por){const j=this.m.pl[i];if(!j?.vivo)return;j.vivo=false;this.ev({k:'caiu',i,por:por??null})}
 solta(i,m){const w=this.m,j=w.pl[i],t=this.agora(),nega=()=>this.ps.forEach(p=>p.i===i&&this.manda(p,{t:'ev',e:{k:'nega',id:m.id}}));
  if(!Number.isInteger(m.c)||w.cel[m.c]!==LIVRE||w.cocos.some(c=>c.c===m.c)||w.meus(i)>=j.q||t<w.t0-.3)return nega();
  const c={id:String(m.id).slice(0,16),c:m.c,te:Math.max(t+.8,Math.min(+m.te||0,t+FUSO+.05)),r:j.r,q:i};if(m.de!=null){c.de=m.de;c.tv=Math.min(+m.tv||0,t+VOO)}w.cocos.push(c);this.ev({k:'coco',c})}
 pega(i,n){const w=this.m,j=w.pl[i],it=w.itens[n];if(!it||!j.vivo)return;delete w.itens[n];const e={k:'pegou',i,c:n,it:it.k};
  if(it.k==='coco')j.q=Math.min(5,j.q+1);else if(it.k==='forca')j.r=Math.min(7,j.r+1);else if(it.k==='tenis')j.v=Math.min(5.2,j.v+.45);else if(it.k==='casco')j.esc=1;else{w.pim={i,ate:this.agora()+4.5};e.pim=w.pim}
  e.st={q:j.q,r:j.r,v:j.v,esc:j.esc};this.ev(e)}
 // ---------- pedidos ----------
 msg(p,m){if(m?.t==='do'&&m.a==='ping'&&p)return this.manda(p,{t:'pong',c:m.c,h:this.agora()});if(this.pede(p,m))return;
  if(m.a==='prox'&&this.fase==='fim')return this.comeca();
  if(this.fase!=='jogo')return;const w=this.m,j=w.pl[p.i];if(!j?.vivo)return;w.avanca(this.agora());
  if(m.a==='m'){if(!(m.x>=0&&m.y>=0&&m.x<W&&m.y<H&&m.d>=0&&m.d<5))return;Object.assign(j,{x:m.x,y:m.y,d:m.d,o:m.o,k:m.k});j.ouvi=this.agora();const x={t:'m',i:p.i,x:m.x,y:m.y,d:m.d,o:m.o,k:m.k};this.ps.forEach(q=>q!==p&&this.manda(q,x))}
  else if(m.a==='coco')this.solta(p.i,m);
  else if(m.a==='pega')this.pega(p.i,m.c);
  else if(m.a==='esc'&&j.esc){j.esc=0;this.ev({k:'esc',i:p.i})}
  else if(m.a==='caiu')this.derruba(p.i,m.por)}
 tick(dt){super.tick(dt);
  if(this.res?.volta&&this.ps.length>1&&this.ps.every(p=>!p.off))this.fim_=Math.min(this.fim_,this.t+1.5);// todo mundo voltou
  if(this.fase==='placar'&&this.t>=this.fim_){const g=Object.keys(this.vit).find(i=>this.vit[i]>=this.tot);return g!=null?this.acaba(+g):this.rodada()}
  if(this.fase!=='jogo')return;const w=this.m,t=this.agora();w.avanca(t);
  for(const b of this.bots){const j=w.pl[b.i];if(j?.vivo&&t>=w.t0)this.robo(b.i,j,dt,t)}
  // quem caiu da sala ou está com a tela apagada não avisa que perdeu
  for(const p of this.ps){const j=w.pl[p.i];if(!j?.vivo)continue;if(p.off&&t-(p.saiu||0)>5)this.derruba(p.i);else if(t-Math.max(w.t0,j.ouvi||0)>2.5){const a=w.molhou(j,t);if(a||w.cel[w.em(j)]===MAR)this.derruba(p.i,a?.q)}}
  const vivos=Object.keys(w.pl).map(Number).filter(i=>w.pl[i].vivo),gente=vivos.filter(i=>i<100);
  if(vivos.length<=1||!gente.length){if(!this.fimR)this.fimR=t+1.2;else if(t>=this.fimR)this.fecha(vivos.length?sorteia(vivos):null)}}
 robo(i,j,dt,t){const w=this.m,me=this.mem[i]??={n:0,ult:0},a=pensa(w,i,t,me),d0=j.d;
  if(a.coco){const c=a.coco===2?w.mira(j,j.o,t):w.em(j);if(c>=0)this.solta(i,{id:'r'+i+'_'+this.rod+'_'+me.n++,c,te:t+FUSO,...(a.coco===2?{de:w.em(j),tv:t+VOO}:{})})}
  j.d=a.d;if(a.d)j.o=a.d;w.anda(j,j.d,j.v*.92*dt,t);if(j.d!==d0||t-me.ult>.3){me.ult=t;this.todos({t:'m',i,x:j.x,y:j.y,d:j.d,o:j.o,k:t})}
  const n=w.em(j);if(w.itens[n]&&t>w.itens[n].t+.2)this.pega(i,n);
  const h=w.molhou(j,t);if(w.cel[n]===MAR)this.derruba(i);else if(h&&!(j.inv>t)){if(j.esc){j.esc=0;j.inv=t+1.5;this.ev({k:'esc',i})}else this.derruba(i,h.q)}}
}
// ---------- robôs ----------
// horas em que cada casa vai estar molhada, contando a corrente de estouros
function perigo(w,t,mais){const D={},poe=(n,a,b)=>(D[n]??=[]).push([a,b]),cs=[...w.cocos,...(mais?[mais]:[])].map(c=>({...c}));
 for(const a of w.agua)a.cs.forEach(x=>poe(x[0],a.t,a.t+AGUA));
 while(cs.length){cs.sort((a,b)=>a.te-b.te);const c=cs.shift();w.raio(c.c,c.r,n=>{poe(n,c.te,c.te+AGUA);for(const o of cs)if(o.c===n)o.te=Math.min(o.te,c.te+CORRENTE)})}
 for(let r=w.anel;r<ANEIS.length&&w.t0+ANEIS[r]<t+5;r++)for(let n=0;n<W*H;n++)if(anel(n)===r)poe(n,w.t0+ANEIS[r]-.3,1e9);return D}
// caminho mais curto até uma casa que serve, sem passar por água; devolve as casas
function rota(w,p,t,D,serve,lim=30){const ini=w.em(p),de={[ini]:-1},fila=[[ini,0]],ok=(n,a,b)=>!(D[n]||[]).some(([x,y])=>a<y+.08&&b>x-.12);
 for(let k=0;k<fila.length;k++){const [n,g]=fila[k],ch=t+g/p.v;if(serve(n,ch)){const r=[];for(let x=n;x!==ini;x=de[x])r.unshift(x);return r}if(g>=lim)continue;
  for(const d of mistura([1,2,3,4])){const x=n%W+DX[d],y=Math.floor(n/W)+DY[d],q=cel(x,y);if(x<0||y<0||x>=W||y>=H||q in de||w.cel[q]!==LIVRE||w.cocos.some(c=>c.c===q))continue;if(!ok(q,ch+.3/p.v,ch+1.5/p.v))continue;de[q]=n;fila.push([q,g+1])}}return null}
const rumo=(p,n)=>{const dx=n%W-p.x,dy=Math.floor(n/W)-p.y;return Math.abs(dx)>Math.abs(dy)?(dx>0?2:4):dy>0?3:1};
function pensa(w,i,t,me){const p=w.pl[i],aqui=w.em(p),centro=Math.abs(p.x-Math.round(p.x))<.17&&Math.abs(p.y-Math.round(p.y))<.17;
 if(me.vai!=null&&me.vai!==aqui&&!centro&&t<me.ate&&!w.tranca(me.vai,p,t))return{d:rumo(p,me.vai)};
 if(me.vai===aqui&&!centro&&t<me.ate)return{d:rumo(p,aqui)};
 const D=perigo(w,t),vai=r=>{if(!r?.length){me.vai=null;return{d:0}}me.vai=r[0];me.ate=t+.6;return{d:rumo(p,r[0])}},seguro=X=>(n,ch)=>!(X[n]||[]).some(([,b])=>b>ch);
 if((D[aqui]||[]).some(([,b])=>b>t))return vai(rota(w,p,t,D,seguro(D)));
 if(t<(me.pausa||0))return{d:0};if(Math.random()<.06)me.pausa=t+.35;
 const alvos=Object.keys(w.pl).filter(k=>+k!==i&&w.pl[k].vivo).map(k=>w.em(w.pl[k])),cedo=t-w.t0<1;
 if(!cedo&&w.meus(i)<p.q){let cx=0,gt=0;w.raio(aqui,p.r,n=>{if(w.cel[n]===CAIXA)cx++;if(alvos.includes(n))gt++});
  if(cx&&Math.random()<.75||gt&&Math.random()<.55){const X=perigo(w,t,{c:aqui,te:t+FUSO,r:p.r,q:i}),r=rota(w,p,t,X,(n,ch)=>n!==aqui&&seguro(X)(n,ch));if(r&&r.length/p.v<FUSO-.6){const s=vai(r);s.coco=1;return s}}
  const m=w.mira(p,p.o,t);if(m>=0&&alvos.includes(m)&&Math.random()<.2)return{d:0,coco:2}}
 const fuga=w.anel<ANEIS.length&&t>w.t0+ANEIS[w.anel]-9,bom=seguro(D),perto=f=>rota(w,p,t,D,(n,ch)=>bom(n,ch)&&f(n));
 let r=fuga&&anel(aqui)<=w.anel?perto(n=>anel(n)>w.anel):null;
 r=r||rota(w,p,t,D,(n,ch)=>!!w.itens[n]&&bom(n,ch),7)||perto(n=>n!==aqui&&[1,2,3,4].some(d=>{const x=n%W+DX[d],y=Math.floor(n/W)+DY[d];return x>=0&&y>=0&&x<W&&y<H&&w.cel[cel(x,y)]===CAIXA}))||perto(n=>n!==aqui&&alvos.some(a=>(a%W===n%W||Math.floor(a/W)===Math.floor(n/W))&&Math.abs(a%W-n%W)+Math.abs(Math.floor(a/W)-Math.floor(n/W))<=p.r));
 return vai(r)}
if(typeof module!=='undefined')module.exports={Partida,Mundo,novaIlha,ILHAS,W,H,cel,anel,LIVRE,PEDRA,CAIXA,MAR,FUSO,VOO,AGUA,perigo,rota};
