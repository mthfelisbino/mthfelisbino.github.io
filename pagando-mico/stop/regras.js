if(typeof module!=='undefined')Object.assign(globalThis,require('../sala/base.js'));
// Regras do Stop. Rodam só no celular de quem criou a sala; os outros mandam pedidos e recebem o estado.
const MAX=8,MIN_TOP=3,MAX_TOP=10,GRACA=3,T_LETRA=3.4,T_CONFERE=30;
const LETRAS='ABCDEFGIJLMNOPRSTV';
const TOPICOS={
'Clássicos':['Nome','Animal','Comida','Fruta','Cor','Lugar','Objeto','Profissão','Marca','Filme ou série','Cantor ou banda','Time ou esporte','Parte do corpo','Carro ou moto','Bebida','Roupa','Famoso','Personagem'],
'Zoeira':['Minha sogra é','Desculpa para se atrasar','Nome de cachorro','Apelido de ex','Presente ruim','Motivo para terminar','O que tem na geladeira','Coisa que dá vergonha','Coisa que se faz no banheiro','Nome de barco'],
'Treino':['Exercício','Coisa que tem na box','Desculpa para faltar no treino','Coisa que dói depois do treino','O que o coach grita']};
const PADRAO=['Nome','Animal','Comida','Lugar','Minha sogra é','Desculpa para faltar no treino'];
const limpa=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const semArtigo=s=>s.replace(/^(o|a|os|as|um|uma) (?=.)/,'');
// vale "O Clone" com a letra C, mas palavra de uma letra só não vale
const comeca=(s,l)=>{const a=limpa(s),b=l.toLowerCase();return a.replace(/ /g,'').length>1&&(a.startsWith(b)||semArtigo(a).startsWith(b))};
const chave=s=>semArtigo(limpa(s)).replace(/ /g,'');
class Partida extends Sala{
 constructor(envia,d){super(envia,{max:MAX,tops:[...PADRAO],tot:5,seg:90,tec:'jogo',rod:0,letra:'',usadas:[]},d)}
 novo(){return{pts:0,rd:0,resp:[],ok:false}}
 meu(p){return{rod:this.rod,resp:p.resp}}
 conf(){return{tops:this.tops,tot:this.tot,seg:this.seg,tec:this.tec}}
 cheios(p){return this.tops.filter((_,k)=>comeca(p.resp[k],this.letra)).length}
 deles(p){return{pts:p.pts,rd:p.rd,ok:p.ok,ch:['jogo','parou'].includes(this.fase)?this.cheios(p):0}}
 estado(){return{tops:this.tops,tot:this.tot,seg:this.seg,tec:this.tec,rod:this.rod,letra:this.letra,parou:this.parou,micos:this.micos,
  cf:this.fase==='confere'?{k:this.k,gs:this.julga(this.k),vazios:this.ps.filter(p=>!limpa(p.resp[this.k])).map(p=>p.i)}:null}}
 // ---------- fluxo ----------
 ajusta(m){if(this.fase!=='lobby')return;
  if(Array.isArray(m.tops)){const t=[...new Set(m.tops.map(x=>String(x).trim().slice(0,32)).filter(Boolean))].slice(0,MAX_TOP);if(t.length)this.tops=t}
  if([3,5,8].includes(m.tot))this.tot=m.tot;if([60,90,120].includes(m.seg))this.seg=m.seg;if(['jogo','cel'].includes(m.tec))this.tec=m.tec;this.pub()}
 comeca(){if(this.fase!=='lobby'||this.ativos().length<2||this.tops.length<MIN_TOP)return;this.rod=0;this.usadas=[];this.micos=null;this.ps.forEach(p=>p.pts=0);this.rodada()}
 rodada(){this.rod++;this.letra=mistura([...LETRAS].filter(l=>!this.usadas.includes(l)))[0];this.usadas.push(this.letra);this.parou=null;this.votos={};this.k=0;
  this.ps.forEach(p=>{p.resp=[];p.rd=0;p.ok=false;this.eu(p)});this.vai('letra',T_LETRA)}
 abreConf(k){this.k=k;this.ps.forEach(p=>p.ok=false);this.vai('confere',T_CONFERE)}
 // respostas iguais viram um cartão só; metade mais um dos outros derruba
 julga(k){const g=Object.create(null);for(const p of this.ps){const s=String(p.resp[k]??'').trim();if(!limpa(s))continue;(g[chave(s)]??={txt:s,is:[]}).is.push(p.i)}
  const gs=Object.entries(g).map(([c,x])=>{const contra=(this.votos[k+':'+c]||[]).filter(i=>this.ps.some(p=>p.i===i)),outros=this.ps.filter(p=>(!p.off||contra.includes(p.i))&&!x.is.includes(p.i)).length,precisa=Math.floor(outros/2)+1;
   return{c,...x,contra,precisa,letra:!comeca(x.txt,this.letra),fora:outros>0&&contra.length>=precisa}});
  const boas=gs.filter(x=>!x.letra&&!x.fora);for(const x of gs)x.pts=!boas.includes(x)?0:x.is.length>1?5:boas.length===1&&this.ps.length>1?15:10;return gs}
 segue(){const a=this.ativos();if(this.calma||this.fase!=='confere'||!a.length||!a.every(p=>p.ok))return;this.fechaTopico()}
 fechaTopico(){for(const g of this.julga(this.k))for(const p of this.ps)if(g.is.includes(p.i)){p.rd+=g.pts;p.pts+=g.pts}
  if(this.k+1<this.tops.length)return this.abreConf(this.k+1);
  if(this.rod<this.tot)return this.vai('placar',0);
  const v=this.ps.filter(p=>!p.off),mi=Math.min(...v.map(p=>p.pts)),ma=Math.max(...v.map(p=>p.pts)),ms=mistura(MICOS);this.micos=mi===ma?[]:v.filter(p=>p.pts===mi).map((p,i)=>[p.i,ms[i]]);this.vai('fim',0)}
 lobby(){this.ps=this.ativos();this.rod=0;this.micos=null;this.ps.forEach(p=>{p.pts=p.rd=0;p.resp=[]});this.vai('lobby',0)}
 // ---------- pedidos ----------
 msg(p,m){if(this.pede(p,m))return;const f=this.fase;
  if(m.a==='resp'&&(f==='jogo'||f==='parou')&&m.rod===this.rod&&Array.isArray(m.v)){const a=this.cheios(p);p.resp=this.tops.map((_,k)=>String(m.v[k]??'').slice(0,40));if(f==='jogo'&&this.cheios(p)!==a)this.sujo=true}
  else if(m.a==='stop'&&f==='jogo'&&this.cheios(p)===this.tops.length){this.parou=p.i;this.vai('parou',GRACA)}
  else if(m.a==='contra'&&f==='confere'&&m.k===this.k){const g=this.julga(m.k).find(g=>g.c===m.c);if(!g||g.letra||g.is.includes(p.i))return;const v=this.votos[m.k+':'+g.c]??=[],j=v.indexOf(p.i);j<0?v.push(p.i):v.splice(j,1);this.pub()}
  else if(m.a==='ok'&&f==='confere'&&m.k===this.k&&!p.ok){p.ok=true;this.pub();this.segue()}
  else if(m.a==='prox'&&f==='placar')this.rodada()}
 tick(dt){super.tick(dt);const z=this.t>=this.fim_;
  if(this.fase==='letra'&&z)this.vai('jogo',this.seg);
  else if(this.fase==='jogo'&&z)this.vai('parou',1);// tempo acabou: só espera as últimas respostas chegarem
  else if(this.fase==='parou'&&this.t>=this.fim_+.7)this.abreConf(0);
  else if(this.fase==='confere'&&z)this.fechaTopico();}
}
if(typeof module!=='undefined')module.exports={Partida,comeca,chave,LETRAS,TOPICOS,PADRAO};
