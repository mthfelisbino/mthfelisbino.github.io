if(typeof module!=='undefined')Object.assign(globalThis,require('../sala/base.js'),require('./palavras.js'));
// Regras do Impostor online. A palavra só vai para quem pode ver (secreto); o que todos veem está em estado().
const MAX=10,MIN=3,T_CARTA=60,T_DICA=50,T_VOTO=120,T_CHUTE=40;
const semAcento=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
class Partida extends Sala{
 constructor(envia,d){super(envia,{max:MAX,modo:'fala',voltas:2,rod:0,jog:[],par:null,bad:null,usadas:[],pos:0,dd:[],ops:null,res:null},d)}
 novo(){return{m:0,ok:false,voto:null}}
 conf(){return{modo:this.modo,voltas:this.voltas}}
 ajusta(m){if(this.fase!=='lobby')return;if(['fala','escreve'].includes(m.modo))this.modo=m.modo;if([1,2,3].includes(m.voltas))this.voltas=m.voltas;this.pub()}
 joga(p){return this.jog.includes(p.i)}
 // quem está na rodada e com o celular ligado
 vivos(){return this.ativos().filter(p=>this.joga(p))}
 vez(){return this.fase==='dicas'?this.jog[this.pos%this.jog.length]:null}
 deles(p){return{m:p.m,ok:p.ok,votou:this.fase==='voto'&&p.voto!=null}}
 estado(){const fim=this.fase==='fim';return{modo:this.modo,voltas:this.voltas,rod:this.rod,jog:this.jog,pos:this.pos,vez:this.vez(),volta:Math.min(this.voltas,Math.floor(this.pos/Math.max(1,this.jog.length))+1),dd:this.dd,
  pego:this.fase==='chute'?this.bad:null,res:fim?{...this.res,bad:this.bad,pal:this.par[1],cat:this.par[0],votos:this.ps.filter(p=>p.voto!=null).map(p=>[p.i,p.voto])}:null}}
 secreto(p){if(this.fase==='lobby'||!this.par||!this.joga(p))return null;const imp=p.i===this.bad;
  return{imp,cat:this.par[0],pal:imp?null:this.par[1],voto:p.voto,ops:imp&&this.fase==='chute'?this.ops:null}}
 // ---------- fluxo ----------
 comeca(){if(this.fase!=='lobby'||this.ativos().length<MIN)return;this.ps.forEach(p=>p.m=0);this.rod=0;this.rodada()}
 rodada(){const a=this.ativos();if(a.length<MIN){this.todos({t:'av',m:'Precisa de pelo menos '+MIN+' pessoas.'});return this.lobby()}
  if(this.usadas.length>=PALAVRAS.length)this.usadas=[];const livres=PALAVRAS.map((_,k)=>k).filter(k=>!this.usadas.includes(k)),k=sorteia(livres);this.usadas.push(k);
  this.rod++;this.par=PALAVRAS[k];this.jog=mistura(a.map(p=>p.i));this.bad=sorteia(this.jog);this.pos=0;this.dd=[];this.ops=this.res=null;this.ps.forEach(p=>{p.ok=false;p.voto=null});this.vai('carta',T_CARTA)}
 dicas(){this.pos=-1;this.fase='dicas';this.passa()}
 // próxima pessoa ligada; acabou as voltas, vai para o voto
 passa(){do this.pos++;while(this.pos<this.jog.length*this.voltas&&this.quem(this.jog[this.pos%this.jog.length])?.off!==false);
  this.pos<this.jog.length*this.voltas?this.vai('dicas',T_DICA):this.vai('voto',T_VOTO)}
 apura(){const c={};for(const p of this.ps)if(p.voto!=null)c[p.voto]=(c[p.voto]||0)+1;const o=Object.entries(c).sort((a,b)=>b[1]-a[1]),emp=!o[0]||o[1]&&o[0][1]===o[1][1],alvo=emp?null:+o[0][0];
  this.alvo=alvo;if(alvo!==this.bad)return this.fecha('escapou');
  this.ops=mistura(PALAVRAS.filter(x=>x[0]===this.par[0]).map(x=>x[1]));this.vai('chute',T_CHUTE)}
 fecha(tipo,chute=null){const perde=tipo==='escapou'?this.jog.filter(i=>i!==this.bad):tipo==='pego'?[this.bad]:[];perde.forEach(i=>{const p=this.quem(i);if(p)p.m++});
  this.res={tipo,alvo:this.alvo??null,chute,perde,mico:perde.length?sorteia(MICOS):null};this.vai('fim',0)}
 lobby(){this.ps=this.ativos();this.par=null;this.jog=[];this.ps.forEach(p=>{p.voto=null;p.ok=false});this.vai('lobby',0)}
 // anda sozinho quando todo mundo já fez a sua parte
 segue(){const v=this.vivos();if(!v.length||this.calma)return;
  if(this.fase==='carta'&&v.every(p=>p.ok))this.dicas();
  else if(this.fase==='voto'&&v.every(p=>p.voto!=null))this.apura()
  else if(this.fase==='dicas'&&this.quem(this.vez())?.off!==false&&this.fim_>this.t+10)this.vai('dicas',10)}
 // ---------- pedidos ----------
 msg(p,m){if(this.pede(p,m))return;const f=this.fase,J=this.joga(p);
  if(m.a==='prox'&&f==='fim')return this.rodada();
  if(!J)return;
  if(m.a==='ok'&&f==='carta'&&!p.ok){p.ok=true;this.pub();this.segue()}
  else if(m.a==='dica'&&this.vez()===p.i&&m.pos===this.pos){let t='';
   if(this.modo==='escreve'){t=String(m.m??'').trim().slice(0,24);if(!semAcento(t))return;
    if(p.i!==this.bad&&semAcento(t).includes(semAcento(this.par[1])))return this.manda(p,{t:'av',m:'Assim você entrega a palavra! Tenta outra.'});
    if(this.dd.some(d=>semAcento(d[1])===semAcento(t)))return this.manda(p,{t:'av',m:'Essa já foi. Tenta outra.'})}
   this.dd.push([p.i,t]);this.passa()}
  else if(m.a==='voto'&&f==='voto'&&m.v!==p.i&&this.jog.includes(m.v)){p.voto=m.v;this.pub();this.segue()}
  else if(m.a==='chute'&&f==='chute'&&p.i===this.bad&&this.ops[m.k]!==undefined)this.fecha(this.ops[m.k]===this.par[1]?'chutou':'pego',this.ops[m.k])}
 tick(dt){super.tick(dt);if(this.t<this.fim_)return;const f=this.fase;
  if(f==='carta')this.dicas();
  else if(f==='dicas'){this.dd.push([this.vez(),null]);this.passa()}
  else if(f==='voto')this.apura();
  else if(f==='chute')this.fecha('pego')}
}
if(typeof module!=='undefined')module.exports={Partida};
