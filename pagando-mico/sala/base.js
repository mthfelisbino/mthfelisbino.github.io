// Base das partidas online. Roda só no celular de quem criou a sala; os outros mandam pedidos e recebem o estado.
// Cada jogo estende Sala com: novo() campos de cada pessoa, estado() o que todos veem, deles(p) o que todos veem de cada um,
// secreto(p) o que só p vê, meu(p) o que vai junto da identidade, segue() depois que alguém sai.
const MICOS=['Faça 5 burpees agradecendo ao público em cada um.','Faça 10 agachamentos gemendo como quem levanta do sofá.','Prancha de 20 segundos contando uma fofoca.','Pule uma corda imaginária e erre três vezes, com muita raiva.','Ande como quem fez treino de perna ontem até a porta e volte.','Imite o coach contando repetição errada por 15 segundos.','Dê uma volta olímpica na sala, com aceno para a torcida.','Faça pose de fisiculturista e segure até alguém rir.','Narre alguém bebendo água como final de campeonato.','Dance 15 segundos sem música, com cara séria.','Dê a sua melhor risada de vilão, três vezes.','Imite uma galinha fazendo levantamento de peso.','Sirva água para a galera toda como garçom chique.','Cante parabéns com voz de ópera.','Declare o seu amor ao seu chinelo.','Ande como caranguejo até a porta e volte.','Peça desculpas à letra que te derrubou, de joelhos.','Fale o alfabeto de trás para a frente até errar feio.'];
const mistura=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const sorteia=a=>a[Math.floor(Math.random()*a.length)];
class Sala{
 constructor(envia,ini,d){this.envia=envia;Object.assign(this,{ps:[],fase:'lobby',t:0,fim_:0,prox:0,tp:0,n:0},ini,d);if(d)this.calma=this.t+10}// sala restaurada: espera a galera voltar antes de andar sozinha
 guarda(){const {envia,...d}=this;return d}
 novo(){return{}}estado(){return{}}deles(){return{}}secreto(){return null}meu(){return{}}conf(){return{}}ajusta(){}segue(){}
 ativos(){return this.ps.filter(p=>!p.off)}
 quem(i){return this.ps.find(p=>p.i===i)}
 nomeLivre(nome,i,fora){nome=String(nome||'').trim().slice(0,12)||'Mico '+(i+1);let n=nome,k=2;while(this.ps.some(p=>p!==fora&&p.n===n))n=nome.slice(0,10)+' '+k++;return n}
 entra(nome,tok){
  const v=tok&&this.ps.find(p=>p.tok===tok);if(v){v.off=false;this.eu(v);this.pub();return v}
  if(this.ps.length>=this.max){const f=this.ps.find(p=>p.off);if(!f)return 'A sala já tem '+this.max+' pessoas.';this.ps=this.ps.filter(p=>p!==f)}
  const i=this.prox++;let c=0;while(this.ps.some(p=>p.c===c))c++;
  const p={i,n:this.nomeLivre(nome,i),c,tok,off:false,...this.novo()};this.ps.push(p);this.eu(p);this.pub();return p}
 sai(p){if(this.fase==='lobby')this.ps=this.ps.filter(q=>q!==p);else p.off=true;this.pub();this.segue()}
 manda(p,m){if(!p.off)this.envia(p.i,m)}
 todos(m){this.ps.forEach(p=>this.manda(p,m))}
 eu(p){this.manda(p,{t:'eu',i:p.i,...this.meu(p)})}
 pub(){this.n++;this.sujo=false;const e={t:'s',n:this.n,f:this.fase,r:Math.max(0,this.fim_-this.t),...this.estado(),ps:this.ps.map(p=>({i:p.i,n:p.n,c:p.c,off:p.off,...this.deles(p)}))};
  this.ps.forEach(p=>this.manda(p,{...e,meu:this.secreto(p)}))}
 vai(f,s){this.fase=f;this.fim_=this.t+s;this.pub()}
 // pedidos comuns; devolve true quando já resolveu
 pede(p,m){if(!p||!m||m.t!=='do')return true;if(m.a==='estado'){this.eu(p);this.pub();return true}return false}
 tick(dt){this.t+=dt;if(this.calma&&this.t>=this.calma){this.calma=0;this.segue()}if(this.sujo&&(this.ts=(this.ts||0)+dt)>.5){this.ts=0;this.pub()}
  this.tp+=dt;if(this.tp>2){this.tp=0;this.todos({t:'oi',n:this.n})}}
}
if(typeof module!=='undefined')module.exports={Sala,MICOS,mistura,sorteia};
