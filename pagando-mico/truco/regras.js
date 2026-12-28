if(typeof module!=='undefined')Object.assign(globalThis,require('../sala/base.js'),require('./cartas.js'));
// Mesa do truco online. As regras puras estão em cartas.js; aqui ficam os lugares, o que cada um pode ver e o ritmo.
const MAX=4,NN=[2,4];
class Partida extends Sala{
 constructor(envia,d){super(envia,{max:MAX,g:null,mo:false,pz:0,res:null,gan:null},d)}
 novo(){return{v:0}}
 lugar(p){return this.g?this.g.seats.indexOf(p.i):-1}
 nomeS(s){return this.quem(this.g.seats[s])?.n||'?'}
 // lugar de quem a mesa está esperando
 age(){const g=this.g;return g.handEnd?(g.dealer+1)%g.seats.length:g.ph==='cut'?g.cutter:g.ph==='peek'?g.pk:['mix','deal','vira'].includes(g.ph)?g.dealer:quemAge(g)}
 deles(p){return{v:p.v}}
 estado(){const g=this.g;if(!g)return{};const tb=t=>t.map(x=>({s:x.s,c:x.h?null:x.c}));
  return{ph:g.ph,seats:g.seats,score:g.score,dealer:g.dealer,cutter:g.cutter,vez:this.age(),lvl:g.lvl,tp:g.tp,vira:g.vira,cor:g.cor,table:tb(g.table),prev:g.prev&&{cards:tb(g.prev.cards),win:g.prev.win},
   tricks:g.tricks,log:g.log.slice(-3),nl:g.log.length,qt:g.hands.map(h=>h.length),he:g.handEnd,gan:this.gan,over:g.over,mo:this.mo,blind:g.blind,onze:g.ph==='onze'?g.onze:null,res:this.res}}
 // só a mão de cada um; no onze a onze nem o dono vê
 secreto(p){const g=this.g,s=this.lugar(p);if(s<0)return{s:-1,mao:[],op:[]};const T=s%2,q=g.ph==='play'||g.ph==='onze'?quemAge(g):-1,junto=g.tp||g.ph==='onze';
  return{s,mao:g.score[0]===11&&g.score[1]===11?g.hands[s].map(()=>null):g.hands[s],peek:g.ph==='peek'&&g.pk===s?g.peek:null,amigo:g.ph==='onze'&&g.seats.length===4&&g.onze===T?g.hands[(s+2)%4]:null,
   op:q>=0&&!g.handEnd&&!this.mo&&!this.pz&&(q===s||junto&&q%2===T)?opcoes(g):[]}}
 // ---------- fluxo ----------
 duplas(){if(this.fase!=='lobby')return;const [a,...r]=this.ps;if(r.length>1)r.push(r.shift());this.ps=[a,...r];this.pub()}
 comeca(){const a=this.ativos();if(!['lobby','fim'].includes(this.fase)||!NN.includes(a.length))return;this.g=novoTruco(a.map(p=>p.i));this.g.dealer=Math.floor(Math.random()*a.length);maoNova(this.g);this.mo=false;this.pz=0;this.res=null;this.vai('mesa',0)}
 outraMao(){this.g.dealer=(this.g.dealer+1)%this.g.seats.length;maoNova(this.g);this.mo=false;this.pz=0;this.vai('mesa',0)}
 acaba(){const g=this.g,time=t=>g.seats.filter((_,s)=>s%2===t);time(g.over).forEach(i=>{const p=this.quem(i);if(p)p.v++});this.res={ganha:time(g.over),perde:time(1-g.over),score:g.score,mico:sorteia(MICOS)};this.vai('fim',0)}
 lobby(){this.ps=this.ativos();this.g=this.res=null;this.vai('lobby',0)}
 sai(p){p.saiu=this.t;super.sai(p)}
 // quem chega no meio da partida assume o lugar de quem foi embora
 entra(nome,tok){const novo=!this.ps.some(p=>p.tok===tok),r=super.entra(nome,tok);
  if(novo&&this.fase==='mesa'&&typeof r!=='string'){const se=this.g.seats,k=se.findIndex(i=>{const q=this.quem(i);return !q||q.off&&this.t-(q.saiu||0)>20});if(k>=0){this.ps=this.ps.filter(p=>p.i!==se[k]);se[k]=r.i;this.pub()}}return r}
 // ---------- pedidos ----------
 msg(p,m){if(this.pede(p,m))return;if(m.a==='prox'&&this.fase==='fim'){if(NN.includes(this.ativos().length))return this.comeca();this.todos({t:'av',m:'Truco é com 2 ou 4 pessoas.'});return this.lobby()}
  if(this.fase!=='mesa')return;const g=this.g,s=this.lugar(p);if(s<0)return;
  if(g.handEnd){if(m.a==='mao'&&s===this.age()&&g.over===null)this.outraMao();return}
  if(m.a==='mix'&&g.ph==='mix'&&s===g.dealer)g.deck=mistura(g.deck);
  else if(m.a==='pronto'&&g.ph==='mix'&&s===g.dealer){g.ph='cut';this.pub()}
  else if(m.a==='corta'&&g.ph==='cut'&&s===g.cutter){corta(g,6+Math.floor(Math.random()*28));this.pub()}
  else if(m.a==='da'&&g.ph==='peek'&&s===g.pk&&(m.k===0||m.k===1)&&m.pk===s){carta2(g,m.k);this.pub()}
  else if(m.a==='dist'&&g.ph==='deal'&&s===g.dealer){distribui(g);this.vai('mesa',1.8)}
  else if(m.a==='j'&&this.secreto(p).op.includes(m.k)){if(g.tp)g.tp.to=s;const n=g.tricks.length,pl=[...g.score];joga(g,m.k,x=>this.nomeS(x));
   if(g.handEnd){const k=[0,1].find(t=>g.score[t]>pl[t]);this.gan=k===undefined?null:[k,g.score[k]-pl[k]]}
   if(g.handEnd)return this.vai('mesa',g.over===null?10:4.5);if(g.tricks.length>n)this.pz=this.t+1.3;this.pub()}}
 tick(dt){super.tick(dt);if(this.fase!=='mesa')return;const g=this.g,z=this.t>=this.fim_;
  if(g.handEnd){if(z)g.over===null?this.outraMao():this.acaba()}
  else if(g.ph==='vira'){if(z){vira(g);this.mo=true;this.vai('mesa',3.4)}}
  else if(this.mo){if(z){this.mo=false;this.pub()}}
  else if(this.pz&&this.t>=this.pz){this.pz=0;this.pub()}}
}
if(typeof module!=='undefined')module.exports={Partida};
