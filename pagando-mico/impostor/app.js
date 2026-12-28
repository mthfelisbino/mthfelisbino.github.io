// Telas do Impostor. A sala, a conexão e as telas comuns ficam em ../sala/sala.js.
let vista=false,idCarta='';
const barra='<div class="tempo"><i id="cr"></i></div>';
const T_MAX={carta:T_CARTA,dicas:T_DICA,voto:T_VOTO,chute:T_CHUTE};
setInterval(()=>{const e=$('#cr');if(e&&S&&T_MAX[S.f])e.style.width=Math.max(0,resta()/T_MAX[S.f]*100)+'%'},200);
const minha=()=>S.meu.imp?'<p>Você é</p><div class="pal">O impostor</div><p>Finja que sabe. É do tipo: <b>'+esc(S.meu.cat)+'</b></p>':`<p>A palavra é</p><div class="pal">${esc(S.meu.pal)}</div><p>Alguém aqui não sabe qual é.</p>`;
// segura para espiar: soltou, some
const espia=()=>S.meu?`<button id="espia" class="espia">Segure para ver a sua palavra</button>`:'';
function ligaEspia(){const b=$('#espia');if(!b)return;const some=()=>{b.classList.remove('on');b.textContent='Segure para ver a sua palavra'};
 b.onpointerdown=e=>{e.preventDefault();b.classList.add('on');b.innerHTML=S.meu.imp?`Você é o impostor. Tipo: ${esc(S.meu.cat)}`:esc(S.meu.pal)};b.onpointerup=b.onpointerleave=b.onpointercancel=some;b.oncontextmenu=e=>e.preventDefault()}
const fora=()=>{abre('rosa meio',`<div class="pic">${ape(sou().c,'hm')}</div><h2>Rodada em andamento</h2><p>Você entra na próxima. Enquanto isso, só observa.</p>${botao('sai','Sair da sala')}`);saida()};
function cartaTela(){if(tela!=='carta'){tela='carta';vista=false;toca.tic();
  abre('rosa',`${barra}<div><p>Rodada ${S.rod}</p><h2>Sua palavra secreta</h2></div><button id="vira" class="vira" aria-label="Ver a palavra"></button><div class="pe">${botao('ok','','go')}</div>`,
  {vira(){vista=!vista;idCarta='x';cartaTela()},ok(){vista=false;$('#ok').disabled=true;faz('ok')}});idCarta=''}
 const a=S.ps.filter(p=>S.jog.includes(p.i)&&!p.off),n=a.filter(p=>p.ok).length,ok=sou().ok;
 poe('#vira',vista?minha():`<div class="pic">${ape(3,'sp',-1)}</div><b>Toque para ver</b><p>Não deixa ninguém espiar.</p>`);
 const b=$('#ok');b.disabled=ok||!vista&&idCarta!=='x';b.textContent=ok?`Esperando a galera (${n}/${a.length})`:'Já vi, esconder'}
const dica=d=>d[1]===null?'<i>passou</i>':d[1]?esc(d[1]):'✓';
const linhas=()=>S.jog.map(i=>{const p=quem(i);return p?`<li class="${S.vez===i?'vez':''} ${p.off?'off':''}"><span class="m">${ape(p.c,S.vez===i?'ha':'ok')}</span><span><b>${i===eu?'Você':esc(p.n)}</b><small>${S.dd.filter(d=>d[0]===i).map(dica).join(', ')||'&nbsp;'}</small></span></li>`:''}).join('');
function dicasTela(a){const minhaVez=S.vez===eu,id='dicas'+(minhaVez?'-'+S.dd.length:''),q=quem(S.vez),esc_=S.modo==='escreve';
 if(tela!==id){const txt=$('#txt')?.value;tela=id;if(minhaVez){toca.ok();treme([60,40,60])}
  abre(minhaVez?'sun':'rosa',`${barra}<div><p id="vt"></p><h2 id="tv"></h2></div>${minhaVez?(esc_?`<div class="lin"><input id="txt" maxlength="24" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="Uma dica curta" aria-label="Sua dica">${botao('env','Mandar','go')}</div>`:''):''}<ol class="ordem" id="or"></ol>
  ${espia()}${minhaVez&&!esc_?`<div class="pe">${botao('falei','Já falei','go')}</div>`:''}`,
  {falei(){$('#falei').disabled=true;faz('dica',{pos:S.pos})},env:mandaDica});ligaEspia();const t=$('#txt');if(t){t.value=txt||'';t.onkeydown=e=>{if(e.key==='Enter')mandaDica()}}}
 poe('#vt',S.voltas>1?`Volta ${S.volta} de ${S.voltas}`:'Hora das dicas');poe('#tv',minhaVez?(esc_?'Sua vez! Escreva uma dica':'Sua vez! Fale uma palavra'):`Vez de ${esc(q?.n||'?')}`);poe('#or',linhas())}
function mandaDica(){const v=$('#txt').value.trim();if(v)faz('dica',{pos:S.pos,m:v})}
function votoTela(){if(tela!=='voto'){tela='voto';toca.stop();
  abre('rosa',`${barra}<div><h2>Quem é o impostor?</h2><p>Discutam e toquem em quem vocês acham que é.</p></div><div class="voto" id="vo"></div>${espia()}<div class="pe"><p id="vq"></p></div>`);ligaEspia();
  $('#vo').innerHTML=S.jog.map(i=>{const p=quem(i);return p?`<button data-i="${i}" ${i===eu?'disabled':''}><span class="m">${ape(p.c,'ok')}</span><span><b>${i===eu?'Você':esc(p.n)}</b><small>${S.dd.filter(d=>d[0]===i&&d[1]).map(d=>esc(d[1])).join(', ')}</small><small class="ja"></small></span></button>`:''}).join('');
  $$('#vo button').forEach(b=>b.onclick=()=>{nota(260,.08);faz('voto',{v:+b.dataset.i})})}
 $$('#vo button').forEach(b=>{const p=quem(+b.dataset.i);b.setAttribute('aria-pressed',S.meu.voto===+b.dataset.i);b.querySelector('.ja').textContent=p?.votou?'já votou':''});
 const a=S.ps.filter(p=>S.jog.includes(p.i)&&!p.off),n=a.filter(p=>p.votou).length;poe('#vq',`<b>${S.meu.voto==null?'Escolha alguém':'Voto feito, dá para trocar'}. Votaram ${n} de ${a.length}.</b>`)}
function chuteTela(){if(tela==='chute')return;tela='chute';const p=quem(S.pego),meu=S.pego===eu;meu?toca.ruim():toca.ok();
 abre(meu?'sun':'rosa'+' meio',`${barra}<div class="pic pula">${ape(p?.c||0,'oh')}</div><h2>${meu?'Pegaram você!':'Pegaram '+esc(p?.n||'?')+'!'}</h2>
 ${meu?`<p>Última chance: qual era a palavra? Acertou, ninguém paga mico.</p><div class="chute">${S.meu.ops.map((o,k)=>`<button data-k="${k}">${esc(o)}</button>`).join('')}</div>`:'<p>Era o impostor mesmo. Agora ele tem uma chance de adivinhar a palavra. Ninguém ajuda!</p>'}`);
 $$('.chute button').forEach(b=>b.onclick=()=>{$$('.chute button').forEach(x=>x.disabled=true);faz('chute',{k:+b.dataset.k})})}
const placarM=()=>{const o=[...S.ps].sort((a,b)=>b.m-a.m);return `<ol class="rank">${o.map(p=>`<li class="${p.i===eu?'eu':''} ${p.off?'off':''}"><span class="m">${ape(p.c,p.m&&p.m===o[0].m?'oh':'ha')}</span><span>${esc(p.n)}</span><b>${p.m} ${p.m===1?'mico':'micos'}</b></li>`).join('')}</ol>`};
function fimTela(){const r=S.res,b=quem(r.bad),bn=esc(b?.n||'?'),sou_=r.bad===eu,perdi=r.perde.includes(eu),por=r.votos.filter(v=>v[1]===r.bad).map(v=>v[0]);
 if(tela!=='fim'+S.rod){tela='fim'+S.rod;perdi?toca.ruim():toca.ok();
  const tit={escapou:sou_?'Você enganou todo mundo!':bn+' enganou todo mundo!',pego:sou_?'Você caiu!':'Pegaram '+bn+'!',chutou:sou_?'Você acertou a palavra!':bn+' acertou a palavra!'}[r.tipo];
  const mico=r.mico?cartaMico(r.tipo==='pego'?(sou_?'O mico é seu:':`Mico para ${bn}:`):perdi?'Mico em conjunto, vocês pagam juntos:':'O resto da galera paga junto:',r.mico):'<div class="card"><p>Ninguém paga mico desta vez.</p></div>';
  abre(perdi?'pink':'sun',`<div class="pic pula">${ape(b?.c||0,r.tipo==='pego'?'oh':'ha')}</div><h2>${tit}</h2>
  <p>O impostor era <b>${sou_?'você':bn}</b> e a palavra era <b>${esc(r.pal)}</b>.${r.tipo==='pego'&&r.chute?` O chute foi ${esc(r.chute)}.`:''} ${por.length?'Votou certo: '+nomes(por)+'.':'Ninguém votou certo.'}</p>${mico}
  <div id="rk"></div>${P?botao('lob','Voltar para a sala'):''}${botao('sai','Sair da sala')}<div class="pe">${botao('prox','Próxima rodada','go')}</div>`,{prox:()=>faz('prox'),lob:()=>P.lobby()});saida()}poe('#rk',placarM())}
Object.assign(JOGO,{limpa(){vista=false},
 sala:h=>h?`<div class="card"><h3>Dicas</h3>${segs('modo',[['fala','Falando'],['escreve','Escrevendo']])}<p><small>Falando, se vocês estão juntos. Escrevendo, se cada um está num lugar.</small></p><h3>Voltas de dicas</h3>${segs('voltas',[[1,1],[2,2],[3,3]])}</div>`:'<p id="cf"></p>',
 ligaSala(h){if(h)ligaSegs(['modo','voltas'])},pintaSala(h){if(h)pintaSegs(['modo','voltas']);else poe('#cf',`Dicas ${S.modo==='fala'?'faladas':'escritas'}, ${S.voltas===1?'uma volta':S.voltas+' voltas'}.`)},
 mudou(){if(S.f==='fim')return fimTela();if(!S.meu){if(tela!=='fora'){fora();tela='fora'}return}
  ({carta:cartaTela,dicas:dicasTela,voto:votoTela,chute:chuteTela})[S.f]?.()}});
abreApp();
