// Regras da partida e bots. Roda só no celular de quem criou a sala; os outros mandam pedidos e recebem o estado.
const CORES=['#ff8a3c','#35c9c1','#ff6f9f','#9a7bff','#7fce4a','#ff5a4f','#4fa8ff','#e9b200','#c98a5b','#b9c2d0'];
const BOTS=['Burpilson','Kettlebete','Zé Magnésio','Dona Barra','Wallberto','Snatchara','Boxelino','Remilda','Thrusterson'];
const MAX=10,VEL=215,VE_GALERA=330,VE_FURA=430,VE_ESCURO=130;
const MICOS=['Faça 5 burpees agradecendo ao público em cada um.','Faça 10 agachamentos gemendo como quem levanta do sofá.','Prancha de 20 segundos contando uma fofoca.','Pule uma corda imaginária e erre três vezes, com muita raiva.','Comemore um recorde pessoal por ter levantado o chinelo.','Ande como quem fez treino de perna ontem até a porta e volte.','Imite o coach contando repetição errada por 15 segundos.','Faça 5 polichinelos pedindo desculpas a cada um.','Passe magnésio imaginário no corpo inteiro, inclusive no cabelo.','Dê uma volta olímpica na sala com volta da vitória e tudo.','Faça pose de fisiculturista e segure até alguém rir.','Grite "no rep!" para a próxima pessoa que se mexer.','Narre alguém bebendo água como final de campeonato.','Dance 15 segundos sem música, com cara séria.','Faça 3 wall balls imaginárias e leve a última na cara.','Dê a sua melhor risada de vilão, três vezes.','Imite uma galinha fazendo levantamento de peso.','Chore como quem descobriu que hoje tem 100 burpees.','Sirva água para a galera toda como garçom chique.','Cante parabéns com voz de ópera durante 5 agachamentos.'];
const sorteia=a=>a[Math.floor(Math.random()*a.length)];
const mistura=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
class Partida{
 constructor(envia){this.envia=envia;this.ps=[];this.fase='lobby';this.t=0;this.e=0;this.prox=0;this.corpos=[];this.sab=null;this.tp=0;this.tia=0}
 // ---------- gente ----------
 entra(nome,tok,bot){
  const v=tok&&this.ps.find(p=>p.tok===tok);if(v){v.off=0;v.sumiu=false;this.eu(v);this.pub();if(this.fase!=='lobby')this.manda(v,{t:'tp',x:v.x,y:v.y,e:this.e});return v}
  if(this.fase!=='lobby')return 'A partida já começou. Espera acabar e tenta de novo.';if(this.ps.length>=MAX)return 'A sala está cheia.';
  const c=CORES.findIndex((_,i)=>!this.ps.some(p=>p.c===i));nome=String(nome||'').trim().slice(0,12)||'Atleta '+(this.prox+1);let n=nome,k=2;while(this.ps.some(p=>p.n===n))n=nome.slice(0,10)+' '+k++;
  const p={i:this.prox++,n,c,tok,bot:!!bot,vivo:true,off:0,x:SINO.cx,y:SINO.cy+100,d:1,m:0,fura:false,tar:[],feitas:[],usouSino:false,pronto:0,ai:{}};
  this.ps.push(p);this.eu(p);this.pub();return p}
 sai(p){if(this.fase==='lobby'){this.ps=this.ps.filter(q=>q!==p);this.pub()}else if(!p.off){p.off=this.t||.01;this.pub()}}
 remove(p){p.sumiu=true;p.vivo=false;this.avisa(p.n+' saiu da partida.');this.pub();this.confere();if(this.fase==='reu')this.fechaSePuder()}
 addBot(){const n=BOTS.find(n=>!this.ps.some(p=>p.n===n));if(n)this.entra(n,null,true)}
 tiraBot(){const b=this.ps.filter(p=>p.bot).pop();if(b)this.sai(b)}
 manda(p,m){if(!p.bot&&!p.off)this.envia(p.i,m)}
 todos(m){this.ps.forEach(p=>this.manda(p,m))}
 avisa(m){this.todos({t:'av',m})}
 eu(p){this.manda(p,{t:'eu',i:p.i,fura:p.fura,tar:p.tar,feitas:p.feitas,vivo:p.vivo,sino:!p.usouSino,furas:p.fura?this.ps.filter(q=>q.fura).map(q=>q.i):[],espera:Math.max(0,p.pronto-this.t),sabEspera:Math.max(0,(this.sabPronto||0)-this.t)})}
 prog(){let a=0,b=0;for(const p of this.ps)if(!p.fura&&!p.sumiu){a+=p.feitas.length;b+=p.tar.length}return b?a/b:0}
 pub(){const r=this.reu;this.todos({t:'s',f:this.fase,ps:this.ps.map(p=>({i:p.i,n:p.n,c:p.c,v:p.vivo,bot:p.bot,off:!!p.off})),corpos:this.corpos,sab:this.sab&&{k:this.sab.k,r:this.sab.fim?this.sab.fim-this.t:0},prog:this.prog(),
  reu:r&&{por:r.por,corpo:r.corpo,sala:r.sala,r:r.fim-this.t,ja:Object.keys(r.votos).map(Number),chat:r.chat},fora:this.fora,fim:this.fim})}
 // ---------- fluxo ----------
 comeca(){if(this.fase!=='lobby'||this.ps.length<4)return;const n=this.ps.length>8?2:1;this.descanso=n>1?42:this.ps.length<5?32:25;const f=mistura(this.ps).slice(0,n);this.fim=this.fora=null;
  for(const p of this.ps){p.fura=f.includes(p);p.vivo=true;p.sumiu=false;p.usouSino=false;p.tar=mistura(Object.keys(EST)).slice(0,this.ps.length<5?5:7);p.feitas=[];p.ai={}}
  this.sabPronto=this.t+25;this.sinoPronto=this.t+15;this.rodada(18)}
 rodada(espera){this.fase='jogo';this.reu=null;this.corpos=[];this.sab=null;this.e++;const v=this.ps;
  v.forEach((p,k)=>{Object.assign(p,nasce(k,v.length));p.m=0;p.pronto=this.t+espera;p.ai={sus:{},visto:{},ousado:Math.random()<.4};this.manda(p,{t:'tp',x:p.x,y:p.y,e:this.e})});v.forEach(p=>this.eu(p));this.pub()}
 confere(){if(this.fase!=='jogo'&&this.fase!=='fora')return false;const f=this.ps.filter(p=>p.vivo&&p.fura).length,g=this.ps.filter(p=>p.vivo&&!p.fura).length;
  if(!f)return this.acaba('galera','O Fura-WOD foi embora da box.');if(f>=g)return this.acaba('fura','Não sobrou galera para fechar o treino.');if(this.prog()>=1)return this.acaba('galera','Todas as missões do WOD foram feitas.');return false}
 acaba(v,porque){this.fase='fim';this.sab=null;const ms=mistura(MICOS);this.fim={v,porque,furas:this.ps.filter(p=>p.fura).map(p=>p.i),micos:this.ps.filter(p=>!p.bot&&(v==='fura')!==p.fura).map((p,i)=>[p.i,ms[i%ms.length]])};this.pub();return true}
 lobby(){this.fase='lobby';this.ps=this.ps.filter(p=>!p.off&&!p.sumiu);this.corpos=[];this.sab=this.reu=this.fora=this.fim=null;this.ps.forEach(p=>{p.fura=false;p.vivo=true;p.tar=[];p.feitas=[];this.eu(p)});this.pub()}
 reuniao(p,corpo){this.fase='reu';this.sab=null;this.e++;const vit=corpo&&this.ps.find(q=>q.i===corpo.i);this.reu={por:p.i,corpo:vit?vit.i:null,sala:corpo?salaDe(corpo):null,fim:this.t+90,votos:{},chat:[]};this.falas(p,vit,corpo);this.pub()}
 fechaSePuder(){const r=this.reu;if(r&&this.ps.every(p=>!p.vivo||p.off||p.i in r.votos))r.fim=Math.min(r.fim,this.t+1.2)}
 apura(){const r=this.reu,c={};for(const v of Object.values(r.votos))c[v]=(c[v]||0)+1;const o=Object.entries(c).sort((a,b)=>b[1]-a[1]);let id=null;if(o[0]&&o[0][0]!=='-1'&&(!o[1]||o[0][1]>o[1][1]))id=+o[0][0];
  const p=this.ps.find(q=>q.i===id);if(p){p.vivo=false;this.eu(p)}this.fase='fora';this.reu=null;this.fora={id,era:!!p?.fura,empate:!p&&!!o[1]&&o[0][1]===o[1][1],votos:Object.entries(r.votos).map(([a,b])=>[+a,b]),restam:this.ps.filter(q=>q.fura&&q.vivo).length};this.foraFim=this.t+7;this.pub()}
 // ---------- pedidos dos jogadores ----------
 msg(p,m){if(!p||!m)return;p.off=0;
  if(m.t==='p'){if(this.fase==='jogo'&&m.e===this.e&&isFinite(m.x)&&isFinite(m.y)){p.x=+m.x;p.y=+m.y;p.d=m.d<0?-1:1;p.m=m.m?1:0}return}
  if(m.t!=='do')return;const J=this.fase==='jogo';
  if(m.a==='voto'&&this.fase==='reu'&&p.vivo&&!(p.i in this.reu.votos)){const v=this.ps.find(q=>q.i===m.v&&q.vivo);this.reu.votos[p.i]=v?v.i:-1;this.fechaSePuder();return this.pub()}
  if(m.a==='chat'&&this.fase==='reu'&&p.vivo)return this.fala(p,m.m);
  if(!J)return;
  if(m.a==='tar'&&!p.fura&&p.tar.includes(m.k)&&!p.feitas.includes(m.k)&&perto(p,EST[m.k])<USO+40){p.feitas.push(m.k);this.eu(p);this.pub();return void this.confere()}
  if(m.a==='conserta'&&this.sab&&this.sab.k===m.k&&perto(p,CONS[m.k])<USO+40)return this.conserta(p);
  if(!p.vivo)return;
  if(m.a==='acusa'){const c=this.corpos.find(c=>dist(c,p)<ALCANCE+60);if(c)this.reuniao(p,c);return}
  if(m.a==='sino'&&!p.usouSino&&this.t>=this.sinoPronto&&this.sab?.k!=='crono'&&perto(p,SINO)<USO+40){p.usouSino=true;this.eu(p);return this.reuniao(p,null)}
  if(!p.fura)return;
  if(m.a==='quebra'){const v=this.ps.find(q=>q.i===m.v);if(v&&v.vivo&&!v.fura&&this.t>=p.pronto&&dist(p,v)<ALCANCE+45)this.quebra(p,v);return}
  if(m.a==='sab'&&!this.sab&&this.t>=this.sabPronto&&CONS[m.k])this.sabota(m.k)}
 quebra(p,v){v.vivo=false;p.pronto=this.t+this.descanso;this.corpos.push({i:v.i,x:v.x,y:v.y});
  for(const b of this.ps)if(b.bot&&b.vivo&&!b.fura&&ve(b,v,this.visao(b)))b.ai.viu=p.i;
  this.manda(v,{t:'quebrou',por:p.i});p.x=v.x;p.y=v.y;this.manda(p,{t:'tp',x:v.x,y:v.y,e:this.e});this.eu(v);this.eu(p);this.pub();this.confere()}
 sabota(k){this.sab={k,fim:k==='crono'?this.t+45:0};this.ps.filter(p=>p.bot).forEach(p=>{if(!p.fura)p.ai.alvo=null});this.pub()}
 conserta(p){this.sab=null;this.sabPronto=this.t+35;this.ps.filter(q=>q.fura).forEach(q=>this.eu(q));this.avisa(p.n+' resolveu a sabotagem.');this.pub()}
 fala(p,m){m=String(m||'').trim().slice(0,90);if(!m||!this.reu)return;this.reu.chat.push([p.i,m]);if(this.reu.chat.length>40)this.reu.chat.shift();
  // os bots prestam atenção em quem é citado
  if(!p.bot)for(const q of this.ps)if(q!==p&&q.vivo&&m.toLowerCase().includes(q.n.toLowerCase()))for(const b of this.ps)if(b.bot&&b!==q)b.ai.sus[q.i]=(b.ai.sus[q.i]||0)+.7;this.pub()}
 visao(p){return p.fura?VE_FURA:this.sab?.k==='luz'?VE_ESCURO:VE_GALERA}
 // ---------- relógio ----------
 tick(dt){this.t+=dt;
  for(const p of this.ps)if(p.off&&!p.sumiu&&this.fase!=='lobby'&&this.t-p.off>40)this.remove(p);
  if(this.fase==='jogo'){for(const p of this.ps)if(p.bot&&this.fase==='jogo')this.bot(p,dt);
   if(this.fase==='jogo'&&this.sab?.fim&&this.t>this.sab.fim)this.acaba('fura','O cronômetro zerou e ninguém começou o WOD.')}
  else if(this.fase==='reu'){for(const a of this.reu.agenda)if(!a.ok&&this.t>=a.t){a.ok=1;a.f();if(this.fase!=='reu')return}if(this.t>=this.reu.fim)this.apura()}
  else if(this.fase==='fora'&&this.t>=this.foraFim){if(!this.confere()){this.sabPronto=this.t+20;this.sinoPronto=this.t+15;this.fora=null;this.rodada(18)}}
  this.tp+=dt;if(this.tp>.075&&this.fase!=='lobby'){this.tp=0;this.todos({t:'p',e:this.e,l:this.ps.map(p=>[p.i,Math.round(p.x),Math.round(p.y),p.d,p.m])})}
  else if(this.tp>1){this.tp=0;this.todos({t:'oi'})}}
 // ---------- bots ----------
 vai(b,alvo,dt){const a=b.ai;if(!a.cam||a.para!==alvo){a.cam=caminho(b,alvo);a.para=alvo;a.preso=0}
  let resta=VEL*.86*Math.min(dt,.5);b.m=0;while(a.cam.length&&resta>0){const n=a.cam[0],d=dist(b,n);if(Math.abs(n.x-b.x)>2)b.d=n.x>b.x?1:-1;if(d<=resta){b.x=n.x;b.y=n.y;a.cam.shift();resta-=d}else{b.x+=(n.x-b.x)/d*resta;b.y+=(n.y-b.y)/d*resta;resta=0}b.m=1}return !a.cam.length}
 passeia(b,dt){const a=b.ai;if(!a.alvo){const o=EST[sorteia(Object.keys(EST))];a.alvo={x:o.cx,y:o.cy};a.fica=2+Math.random()*4}if(this.vai(b,a.alvo,dt)&&(a.fica-=dt)<0)a.alvo=null}
 bot(b,dt){const a=b.ai,vivos=this.ps.filter(p=>p.vivo&&p!==b);
  if(b.vivo&&!b.fura){
   for(const p of vivos)if(ve(b,p,this.visao(b)))a.visto[p.i]={t:this.t,s:salaDe(p)};
   const c=this.corpos.find(c=>ve(b,c,this.visao(b)));if(c){a.susto=(a.susto||0)+dt;if(a.susto>.7&&this.vai(b,(a.ac??={x:c.x,y:c.y}),dt)||dist(b,c)<ALCANCE&&a.susto>.7)return this.reuniao(b,c);return}
   if(this.sab){const f=CONS[this.sab.k],perto2=this.ps.filter(p=>p.bot&&p.vivo&&!p.fura).sort((p,q)=>Math.hypot(p.x-f.cx,p.y-f.cy)-Math.hypot(q.x-f.cx,q.y-f.cy)).slice(0,2);
    if(perto2.includes(b)||a.cons===this.sab){a.cons=this.sab;if(a.consAlvo?.k!==this.sab.k)a.consAlvo={k:this.sab.k,x:f.cx,y:f.cy,r:4+Math.random()*3};if(this.vai(b,a.consAlvo,dt)&&(a.consAlvo.r-=dt)<0){a.consAlvo=null;this.conserta(b)}return}}
  }
  if(b.fura&&b.vivo){
   if(this.t>=b.pronto){const pres=vivos.filter(v=>!v.fura&&ve(b,v,VE_FURA)).filter(v=>a.ousado||!vivos.some(o=>o!==v&&!o.fura&&ve(o,v,VE_GALERA*1.05))).sort((p,q)=>dist(p,b)-dist(q,b))[0];
    if(pres){if(dist(b,pres)<60){this.quebra(b,pres);a.ousado=Math.random()<.4;if(this.fase!=='jogo')return;const o=sorteia(Object.values(EST).filter(o=>Math.hypot(o.cx-b.x,o.cy-b.y)>700));a.alvo={x:o.cx,y:o.cy};a.fica=3;return}
     if(!a.cace||dist(a.cace,pres)>60)a.cace={x:pres.x,y:pres.y};this.vai(b,a.cace,dt);return}}
   if(!this.sab&&this.t>=this.sabPronto&&Math.random()<dt/14)this.sabota(Math.random()<.55?'luz':'crono');
   return this.passeia(b,dt)}
  // galera faz as missões, mesmo depois de quebrada
  const falta=b.tar.filter(k=>!b.feitas.includes(k));if(!falta.length)return this.passeia(b,dt);
  if(!a.alvo||!falta.includes(a.alvo.k)){const k=Math.random()<.6?falta.sort((p,q)=>Math.hypot(EST[p].cx-b.x,EST[p].cy-b.y)-Math.hypot(EST[q].cx-b.x,EST[q].cy-b.y))[0]:sorteia(falta);a.alvo={k,x:EST[k].cx,y:EST[k].cy};a.fica=6+Math.random()*5}
  if(this.vai(b,a.alvo,dt)&&(a.fica-=dt)<0){b.feitas.push(a.alvo.k);a.alvo=null;this.pub();this.confere()}}
 falas(por,vit,corpo){const ag=this.reu.agenda=[],N=i=>this.ps.find(p=>p.i===i)?.n;const quando=(t,f)=>ag.push({t:this.t+t,f});
  for(const b of this.ps)if(b.bot&&b.vivo){const a=b.ai,outros=this.ps.filter(p=>p.vivo&&p!==b);a.sus??={};a.visto??={};
   const recentes=Object.entries(a.visto).filter(([i,v])=>this.t-v.t<14&&outros.some(p=>p.i===+i));let f;
   if(!b.fura){if(a.viu!=null&&outros.some(p=>p.i===a.viu)){a.sus[a.viu]=9;f=sorteia(['EU VI! Foi {x}!','Foi {x}, vi com esses olhos cheios de suor!','No rep pra {x}! Vi tudo!']).replace('{x}',N(a.viu));const al=a.viu;f=[f,()=>this.ps.forEach(q=>{if(q.bot&&!q.fura&&q.i!==al&&Math.random()<.75)q.ai.sus[al]=(q.ai.sus[al]||0)+2})]}
    else{if(corpo)for(const [i,v] of recentes)if(v.s===salaDe(corpo))a.sus[i]=(a.sus[i]||0)+.8;const r=recentes[0];
     f=b===por&&corpo?`Achei ${vit.n} no chão: ${salaDe(corpo)}.`:r&&Math.random()<.6?`Vi ${N(+r[0])} agora há pouco: ${r[1].s}.`:sorteia([`Eu tava fazendo missão: ${salaDe(b)}.`,'Tava contando repetição, não vi nada.','Alguém viu alguma coisa?','Meu joelho não me deixa correr atrás de ninguém.','Quem tava sozinho aí?'])}}
   else{const x=sorteia(outros.filter(p=>!p.fura));if(x&&Math.random()<.4){f=[`Achei ${x.n} meio estranho hoje.`,()=>this.ps.forEach(q=>{if(q.bot&&q!==x&&Math.random()<.4)q.ai.sus[x.i]=(q.ai.sus[x.i]||0)+.6})]}else f=sorteia([`Eu tava treinando: ${sorteia(SALAS).n}.`,'Eu? Tava no aquecimento.','Tô suando de tanto fazer missão.'])}
   quando(2+Math.random()*10,()=>{const [m,ef]=Array.isArray(f)?f:[f];ef?.();this.fala(b,m)});
   quando(17+Math.random()*14,()=>{if(!b.vivo||b.i in this.reu.votos)return;const o=this.ps.filter(p=>p.vivo&&p!==b&&!(b.fura&&p.fura)).map(p=>[p.i,(a.sus[p.i]||0)+Math.random()*.5]).sort((p,q)=>q[1]-p[1])[0];this.reu.votos[b.i]=o&&o[1]>=.75?o[0]:-1;this.fechaSePuder();this.pub()})}}
}
if(typeof module!=='undefined')module.exports={Partida,EST,CONS,SALAS,DUTOS,caminho,livre,perto,SINO,cel,ve,T};
