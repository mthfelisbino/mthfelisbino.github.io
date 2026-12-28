// Palavras do Impostor, as mesmas do jogo num celular só: [tipo, palavra].
const WORDS={
'Comida':['Coxinha','Miojo','Pizza de ontem','Churrasco','Açaí','Pão de queijo','Feijoada','Cachorro-quente','Brigadeiro','Pastel de feira'],
'Lugar':['Praia','Fila do banco','Academia','Rodoviária','Elevador','Cemitério','Motel','Dentista','Karaokê','Banheiro químico'],
'Coisa de casa':['Chinelo','Controle remoto','Ventilador','Papel higiênico','Panela de pressão','Air fryer','Vassoura','Travesseiro','Chuveiro','Pote de sorvete com feijão'],
'Bicho':['Pombo','Capivara','Barata','Galinha','Pinscher','Tubarão','Bicho-preguiça','Pernilongo','Vaca','Pinguim'],
'Profissão':['Palhaço','Motoboy','Coveiro','Juiz de futebol','Influencer','Professor','Segurança de balada','Cabeleireiro','Mágico','Salva-vidas'],
'Rolê':['Casamento','Amigo secreto','Festa junina','Carnaval','Show','Churrasco de família','Acampamento','Ano-Novo','Festa infantil','Trilha']};
const PALAVRAS=[...Object.entries(WORDS).flatMap(([c,w])=>w.map(x=>[c,x])),...[...['Burpee','Kettlebell','Muscle-up','Corda','Wall ball','Magnésio','Coach','Calo na mão','Caixa de salto','Barra','Snatch','Aquecimento'].map(x=>['CrossFit',x]),...['Painel solar','Cerveja','Código com bug','Terapia','Entrevista de emprego','Motorzinho do dentista','Fio dental','Currículo','Aparelho nos dentes','Senha do Wi-Fi','Conta de luz','Anestesia'].map(x=>['Trabalho da galera',x])]];
if(typeof module!=='undefined')module.exports={PALAVRAS};
