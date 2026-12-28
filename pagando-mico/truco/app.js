// Telas do Truco. A sala, a conexão e as telas comuns ficam em ../sala/sala.js.
let sel=-1,maoId='';
const eus=()=>Math.max(0,S.meu.s),nS=s=>esc(quem(S.seats[s])?.n||'?'),nV=s=>s===S.meu.s?'Você':nS(s),timeS=t=>lista(S.seats.map((_,s)=>s).filter(s=>s%2===t).sort((a,b)=>(b===S.meu.s)-(a===S.meu.s)).map(nV));
const grita=(t,q)=>{const g=$('#grito');g.innerHTML=`<b>${t}!</b><span>${q}</span>`;g.classList.remove('on');void g.offsetWidth;g.classList.add('on');nota(330,.4,.16,'sawtooth',660);treme([120,50,220])};
const monte=(cl='',id='')=>`<button class="monte ${cl}" ${id?`id="${id}"`:'disabled'} aria-label="Baralho">${VERSO}</button>`;
const bolinhas=t=>[0,1,2].map(k=>{const x=S.tricks[k];return `<i class="${x===undefined?'':x===t?'g':x===-1?'e':'p'}"></i>`}).join('');
function placar(){const m=eus()%2;return [m,1-m].map((t,k)=>`<div class="${S.vez%2===t&&!S.he?'on':''}"><small>${S.meu.s<0?timeS(t):k?'Eles':'Nós'}</small><b>${S.score[t]}</b><span>${bolinhas(t)}</span></div>`).join(`<button id="menu" aria-label="Regras e sair"><small>A mão vale</small><b>${S.lvl}</b><small>ver regras</small></button>`)}
// lugares: eu embaixo, o amigo em cima, o próximo a jogar à direita
const POS={2:['b','t'],4:['b','r','t','l']};
function feltro(){const n=S.seats.length,p=!S.table.length&&S.prev,cs=p?p.cards:S.table;
 const pl=S.seats.map((_,s)=>{const x=cs.find(c=>c.s===s),k=(s-eus()+n)%n,q=quem(S.seats[s]);return `<div class="lug ${POS[n][k]} ${S.vez===s&&!S.he&&!S.mo?'vez':''} ${!q||q.off?'off':''}"><span class="nm">${nV(s)}${!q||q.off?' (caiu)':''}</span><span class="ca ${p&&p.win===s?'win':''}">${x?(x.c?naipe(x.c):VERSO):''}</span>${k?`<span class="resto">${'<i></i>'.repeat(S.qt[s])}</span>`:''}</div>`}).join('');
 return `<div class="feltro n${n}">${pl}<div class="cen"><span class="ca">${S.vira?naipe(S.vira):VERSO}</span>${S.cor?`<span class="cor">Coringa <b>${S.cor}</b></span>`:''}</div></div>`}
// o miolo: preparar a mão (embaralhar, cortar, dar) ou a mesa com as cartas
function miolo(){const v=S.vez,meu=v===S.meu.s,q=nS(v),n=S.seats.length,am=n===4?nS((v+2)%4):'';
 if(S.ph==='mix')return meu?`<h2>Embaralha aí</h2><p>Toque no baralho quantas vezes quiser.</p>${monte('','mt')}`:`<h2>${q} está embaralhando</h2>${monte('mexe sem')}`;
 if(S.ph==='cut')return meu?`<h2>Corta o baralho</h2><p>${n===4?'Toque nele. Vão aparecer duas cartas, só para você.':'Toque nele.'}</p>${monte('bate','mt')}`:`<h2>${q} está cortando</h2>${monte()}`;
 if(S.ph==='peek')return meu&&S.meu.peek?`<h2>Qual vai pro seu amigo?</h2><p>Toque na carta que você dá para ${am}. A outra fica com você.</p><div class="duas">${S.meu.peek.map((c,i)=>`<button data-da="${i}" aria-label="Dar ${cardName(c)}">${naipe(c)}</button>`).join('')}</div>`:`<h2>${q} viu duas cartas</h2><p>${(v+2)%4===S.meu.s?'Uma delas vem para você.':`Uma delas vai para ${am}.`}</p>${monte()}`;
 if(S.ph==='deal')return meu?`<h2>Dê as cartas</h2>${monte('bate','mt')}`:`<h2>${q} vai dar as cartas</h2>${monte()}`;
 if(S.ph==='vira')return `<h2>Cartas na mão</h2><p>Agora o coringa.</p>${monte('mexe sem')}`;
 if(S.mo)return `<p>Virou</p><div class="grande bum">${naipe(S.vira)}</div><h1 class="cg1">Coringa: ${S.cor}</h1><p>O maior de todos é o ${cardName([S.cor,1])}.</p>`;
 return feltro()}
function recado(){const u=S.log.at(-1);
 if(S.ph==='onze'&&!S.mo)return S.meu.op.length?'Mão de onze. Jogar valendo 3?':'Mão de onze: '+timeS(S.onze)+' decide se joga';
 if(S.he){const g=S.gan,p=/^Mão ganha/.test(u)?'':esc(u.replace(/: \+\d+$/,''))+'. ';if(!g)return 'Empatou tudo, ninguém marca.';return p+(S.meu.s<0?`${timeS(g[0])}: +${g[1]}`:g[0]===S.meu.s%2?`Ponto nosso, +${g[1]}!`:`Ponto deles, +${g[1]}.`)}if(S.mo||!['play','onze'].includes(S.ph))return '';
 if(S.tp)return S.meu.op.length?`${nS(S.tp.by)} pediu ${GN[nxL(S.lvl)].toLowerCase()}. E aí?`:`Esperando a resposta de ${lista(S.seats.map((_,s)=>s).filter(s=>s%2!==S.tp.by%2).map(nV))}`;
 const v=S.meu.op.length?'Sua vez!':S.vez===S.meu.s?'':'Vez de '+nS(S.vez);return [u?esc(u)+'.':'',v].filter(Boolean).join(' ')}
const manda1=k=>{if(k[0]==='c'||k[0]==='x')nota(600,.07,.12,'triangle',300);$$('#ac button').forEach(b=>b.disabled=true);sel=-1;faz('j',{k})};
function acoes(){const o=S.meu.op,m=S.vez===S.meu.s;
 if(S.he)return S.over===null?(m?botao('nx','Próxima mão, você dá as cartas','go'):`<p>${nS(S.vez)} dá as próximas cartas</p>`):'<p>Fim de jogo!</p>';
 if(S.ph==='mix'&&m)return botao('pr','Pronto, '+nS(S.cutter)+' corta','go');
 if(S.ph==='deal'&&m)return botao('di','Dar as cartas','go');
 const L={truco:GN[nxL(S.lvl)]+'!',up:'Aceito e quero '+(GN[nxL(nxL(S.lvl))]||'').toLowerCase()+'!',tq:'Aceito',tn:'Corro',vou:'Vamos jogar',corro:'Correr'};
 if(o.includes('c0')){const c=S.meu.mao[sel];return `${botao('jo',sel<0?'Escolha uma carta':S.blind?'Jogar esta no escuro':'Jogar '+cardName(c),'go larga')}${o.includes('truco')?`<button data-j="truco" class="hot ${o.includes('x0')?'':'larga'}">${L.truco}</button>`:''}${o.includes('x0')?`<button id="co" class="${o.includes('truco')?'':'larga'}">Jogar coberta</button>`:''}`}
 return o.map(k=>`<button data-j="${k}" class="${k==='up'?'hot larga':k==='tq'||k==='vou'?'go':''}">${L[k]}</button>`).join('')}
function mesaTela(a){const M=S.meu;
 if(tela!=='mesa'){tela='mesa';sel=-1;abre('azul mesa','<div class="pla" id="pl"></div><div class="mio" id="mi"></div><p class="rec" id="re" role="status"></p><div class="ami" id="am"></div><div class="hand" id="ha"></div><div class="ac" id="ac"></div>');
  const j=()=>sel>=0&&S.meu.op.includes('c'+sel)&&manda1('c'+sel);
  ui.firstChild.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
   if(b.id==='menu')return menu();
   if(b.id==='mt'){if(S.ph==='mix'){faz('mix');b.classList.remove('mexe');void b.offsetWidth;b.classList.add('mexe');for(let i=0;i<5;i++)nota(500+Math.random()*500,.03,.07,'triangle',400,i*.055)}else{b.disabled=true;b.classList.add('corta');nota(700,.06,.12);setTimeout(()=>faz(S?.ph==='cut'?'corta':'dist'),380)}}
   else if(d.da!==undefined){$$('.duas button').forEach(x=>x.disabled=true);nota(900,.05,.12,'triangle',500);faz('da',{k:+d.da,pk:S.meu.s})}
   else if(d.c!==undefined){const i=+d.c;if(sel===i)return j();sel=i;nota(500,.04);pintaMao()}
   else if(b.id==='jo')j();else if(b.id==='co'){if(sel<0)aviso('Escolha a carta que vai coberta.');else manda1('x'+sel)}
   else if(d.j)manda1(d.j);else if(b.id==='pr')faz('pronto');else if(b.id==='di'){b.disabled=true;faz('dist')}else if(b.id==='nx')faz('mao')}}
 const id=JSON.stringify(M.mao);if(id!==maoId){maoId=id;sel=-1}if(!M.op.includes('c0'))sel=-1;
 ui.firstChild.classList.toggle('jog',['play','onze'].includes(S.ph)&&!S.mo&&!S.he);poe('#pl',placar());poe('#mi',miolo());poe('#re',S.meu.s<0&&S.ph==='mix'?'Você está assistindo. Entra na próxima partida.':recado());poe('#am',M.amigo&&!S.mo?`<small>Cartas de ${nS((M.s+2)%4)}</small>${M.amigo.map(c=>`<span>${naipe(c)}</span>`).join('')}`:'');pintaMao();
 if(a?.f!=='mesa')return;
 if(S.tp&&JSON.stringify(S.tp)!==JSON.stringify(a.tp))grita(GN[nxL(S.lvl)],nV(S.tp.by));
 else if(S.he&&!a.he){const g=S.score[eus()%2]>a.score[eus()%2];S.score.join()===a.score.join()?nota(300,.2):g||M.s<0?toca.ok():toca.ruim()}
 else if(S.mo&&!a.mo){nota(523,.3,.2,'triangle',1046);treme(80)}
 else if(M.op.length&&!a.meu?.op.length||S.vez===M.s&&a.vez!==M.s&&!M.op.length&&!['play','onze'].includes(S.ph)){nota(660,.09,.1);treme(45)}
 else if(S.table.length!==a.table.length||S.tricks.length!==a.tricks.length)nota(420,.06,.1,'triangle',240)}
function pintaMao(){const M=S.meu,o=M.op,pode=o.includes('c0');poe('#ha',M.mao.map((c,i)=>`<button data-c="${i}" aria-pressed="${i===sel}" class="${c&&S.cor&&!S.mo&&c[0]===S.cor?'cg':''}" ${pode?'':'disabled'} aria-label="${c?cardName(c):'Carta no escuro'}">${c?naipe(c):VERSO}</button>`).join(''));
 poe('#ac',acoes());const b=$('#jo');if(b)b.disabled=sel<0}
function menu(){const d=document.createElement('div');d.className='folha';d.innerHTML=`<div class="card"><h3>${S.score.join(' a ')}, até 12</h3><p>${timeS(0)} contra ${timeS(1)}</p>${REGRAS}${P?botao('lob','Encerrar esta partida'):''}${botao('sai','Sair da sala')}${botao('fe','Voltar para o jogo','go')}</div>`;document.body.append(d);
 const f=()=>d.remove();d.onclick=e=>{if(e.target===d||e.target.id==='fe')f()};saida();const s=$('#sai'),v=s.onclick;s.onclick=()=>{const ja=s.dataset.sure;v();if(ja)f()};if(P)$('#lob').onclick=()=>{f();P.lobby()}}
function fimTela(){if(tela==='fim')return;tela='fim';$('.folha')?.remove();const r=S.res,p=r.perde.includes(eu),um=r.perde.length<2;p?toca.ruim():toca.ok();
 abre(p?'pink':'sun',`<div class="macs" style="max-width:${150*r.ganha.length}px">${r.ganha.map(i=>ape(quem(i)?.c||0,'ha')).join('')}</div><h2>${r.ganha.includes(eu)?(um?'Você ganhou!':'Vocês ganharam!'):nomes(r.ganha)+(um?' ganhou!':' ganharam!')}</h2><p>Placar final: ${[...r.score].sort((a,b)=>b-a).join(' a ')}.</p>
 ${cartaMico(p?(um?'O mico é seu:':'Mico em dupla, vocês pagam juntos:'):`Mico para ${nomes(r.perde)}:`,r.mico)}
 <ol class="rank">${[...S.ps].sort((a,b)=>b.v-a.v).map(q=>`<li class="${q.i===eu?'eu':''} ${q.off?'off':''}"><span class="m">${ape(q.c,'ok')}</span><span>${esc(q.n)}</span><b>${q.v} ${q.v===1?'vitória':'vitórias'}</b></li>`).join('')}</ol>
 ${P?botao('lob','Voltar para a sala'):''}${botao('sai','Sair da sala')}<div class="pe">${botao('prox','Outra partida','go')}</div>`,{prox:()=>faz('prox'),lob:()=>P.lobby()});saida()}
Object.assign(JOGO,{limpa(){sel=-1;maoId='';$('.folha')?.remove()},
 sala:h=>`<div class="card"><h3 id="dt"></h3><p id="dp"></p>${h?botao('du','Trocar as duplas'):''}</div>`,
 ligaSala(h){$('.folha')?.remove();if(h)$('#du').onclick=()=>P.duplas()},
 pintaSala(h){const n=S.ps.map(p=>p.i===eu?'Você':esc(p.n)),q=n.length===4;poe('#dt',q?'Duplas':'Até 12 pontos');poe('#dp',q?`<b>${n[0]} e ${n[2]}</b> contra <b>${n[1]} e ${n[3]}</b>`:n.length===2?`${n[0]} contra ${n[1]}`:'Com 2 pessoas é um contra um. Com 4, em duplas.');if(h)$('#du').hidden=!q},
 mudou(a){if(S.f==='fim')return fimTela();mesaTela(a)}});
document.body.insertAdjacentHTML('beforeend','<div id="grito" aria-live="assertive"></div>');
abreApp();
