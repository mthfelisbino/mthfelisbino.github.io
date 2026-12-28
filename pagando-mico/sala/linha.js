// Caminho por servidor: quando os celulares não se enxergam, as mensagens da sala passam por servidores MQTT públicos e grátis.
// Tudo vai cifrado com uma chave tirada do código da sala, porque nesses servidores qualquer um pode escutar.
const SERVIDORES=['wss://broker.emqx.io:8084/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const hexa=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),acaso=()=>hexa(crypto.getRandomValues(new Uint8Array(8)));
async function segredo(cod){const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(JOGO.rede+'2:'+cod),'PBKDF2',false,['deriveBits']);
 const b=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:e.encode('pagando-mico-stop'),iterations:1e5,hash:'SHA-256'},k,384));
 return{sala:hexa(b.slice(32)),chave:await crypto.subtle.importKey('raw',b.slice(0,32),'AES-GCM',false,['encrypt','decrypt'])}}
// cliente MQTT 3.1.1 mínimo, só com o que a sala usa (QoS 0); volta sozinho se cair
class Mqtt{
 constructor(url,topico,rec,muda){Object.assign(this,{url,topico,rec,muda,pronto:false,morto:false,buf:new Uint8Array(0)});this.liga()}
 pacote(tipo,...ps){const c=ps.flatMap(p=>typeof p==='string'?(p=>[p.length>>8,p.length&255,...p])(new TextEncoder().encode(p)):[...p]);let n=c.length;const l=[];do{l.push(n%128|(n>127?128:0));n=Math.floor(n/128)}while(n);
  if(this.ws?.readyState===1)this.ws.send(new Uint8Array([tipo,...l,...c]))}
 liga(){if(this.morto)return;clearTimeout(this.tv);let ws;try{ws=this.ws=new WebSocket(this.url,'mqtt')}catch{return}ws.binaryType='arraybuffer';this.buf=new Uint8Array(0);
  const caiu=()=>{if(this.ws!==ws)return;this.ws=null;clearInterval(this.bate);const era=this.pronto;this.pronto=false;if(era)this.muda?.(false,this);if(!this.morto)this.tv=setTimeout(()=>this.liga(),2000)};
  this.cai=()=>{try{ws.close()}catch{}caiu()};ws.onclose=ws.onerror=caiu;
  ws.onopen=()=>this.pacote(0x10,'MQTT',[4,2,0,60],'pmstop-'+acaso());
  ws.onmessage=e=>{if(this.ws!==ws)return;const a=new Uint8Array(e.data),b=new Uint8Array(this.buf.length+a.length);b.set(this.buf);b.set(a,this.buf.length);this.buf=b;this.le()};
  this.bate=setInterval(()=>this.pacote(0xc0),25e3)}
 le(){for(;;){const b=this.buf;let n=0,i=1,m=1,x;do{if(i>=b.length)return;x=b[i++];n+=(x&127)*m;m*=128}while(x&128);if(b.length<i+n)return;const c=b.slice(i,i+n);this.buf=b.slice(i+n);const t=b[0]>>4;
   if(t===2){if(c[1])return this.cai();this.pacote(0x82,[0,1],this.topico,[0])}
   else if(t===9){if(c[2]===128)return this.cai();this.pronto=true;this.muda?.(true,this)}
   else if(t===3){const k=(c[0]<<8)+c[1];this.rec(c.slice(2+k),this)}}}
 publica(topico,dados){if(this.pronto)this.pacote(0x30,topico,dados)}
 fecha(){this.morto=true;clearTimeout(this.tv);this.cai?.()}}
// imita a conexão do PeerJS: open, send, close e on('open'|'data'|'close')
class Ponte{
 constructor(l,q,para,id){Object.assign(this,{l,q,para,id,open:false,fim:false,ev:{}});l.pontes.set(id,this)}
 on(k,f){this.ev[k]=f}
 passa(x){this.l.poe(this.q,this.para,{c:this.id,...x})}
 send(m){if(this.open)this.passa({m})}
 abre(){if(!this.open){this.open=true;this.ev.open?.()}}
 close(calado){if(this.fim)return;if(!calado)this.passa({k:'fim'});this.fim=true;this.open=false;clearInterval(this.tenta);this.l.pontes.delete(this.id);this.ev.close?.()}}
// dono: nova(conexão) a cada pessoa que chega; convidado: nova(conexão) para cada servidor tentado
class Linha{
 constructor(cod,dono,nova,muda){Object.assign(this,{dono,nova,muda,pontes:new Map(),qs:[],fila:Promise.resolve(),filaR:Promise.resolve(),morta:false});this.eu=dono?'dono':acaso();
  this.ok=globalThis.crypto?.subtle?segredo(cod).then(s=>{if(this.morta)return;this.s=s;this.qs=(window.STOP_LINHAS||SERVIDORES).map(u=>new Mqtt(u,this.top(this.eu),(d,q)=>this.chegou(d,q),(on,q)=>this.mudou(on,q)))}).catch(()=>{}):null}
 top(x){return JOGO.rede+'2/'+this.s.sala+'/'+x}
 get viva(){return this.qs.some(q=>q.pronto)}
 mudou(on,q){if(this.morta)return;
  if(this.dono){if(on)this.muda?.()}
  else if(on){const c=new Ponte(this,q,'dono',this.eu+acaso());this.nova(c);const f=()=>c.open?clearInterval(c.tenta):c.passa({k:'abre',de:this.eu});c.tenta=setInterval(f,2000);f()}
  else for(const c of [...this.pontes.values()])if(c.q===q)c.close(true)}
 // cifra e decifra em fila, para não trocar a ordem das mensagens
 poe(q,para,x){this.fila=this.fila.then(async()=>{const iv=crypto.getRandomValues(new Uint8Array(12)),d=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},this.s.chave,new TextEncoder().encode(JSON.stringify(x)))),b=new Uint8Array(12+d.length);b.set(iv);b.set(d,12);q.publica(this.top(para),b)}).catch(()=>{})}
 chegou(d,q){this.filaR=this.filaR.then(async()=>{const y=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12)},this.s.chave,d.slice(12))));if(typeof y?.c!=='string'||this.morta&&y.k!=='fim')return;let c=this.pontes.get(y.c);
   if(y.k==='abre'){if(!this.dono||!/^[0-9a-f]{16}$/.test(y.de))return;if(!c){c=new Ponte(this,q,y.de,y.c);c.open=true;this.nova(c)}return c.passa({k:'ok'})}
   if(!c){if(this.dono&&y.m)this.poe(q,y.c.slice(0,16),{c:y.c,k:'fim'});return}
   if(y.k==='ok')c.abre();else if(y.k==='fim')c.close(true);else if(y.m)c.ev.data?.(y.m)}).catch(()=>{})}
 religa(){this.qs.forEach(q=>q.cai?.())}
 fecha(){this.fila.then(()=>setTimeout(()=>{this.morta=true;this.qs.forEach(q=>q.fecha())},300))}}
