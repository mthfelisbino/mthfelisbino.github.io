// O que a parte comum (../sala/) precisa saber sobre o Truco.
const JOGO={id:'truco',rede:'pmtru',nome:'Truco',versao:1,max:MAX,cor:'azul',titulo:'Truco!',Partida,
 frase:'Cada um no seu celular, e só você vê as suas cartas. Dois ou quatro jogadores.',macacos:()=>ape(6,'sp',-1)+ape(4,'ha')+ape(1,'hm'),
 falta:n=>n<2?'Falta pelo menos mais uma pessoa.':n===3?'Falta mais uma, truco é com 2 ou 4.':'',
 como:`<p>Uma pessoa cria a sala e manda o link. Com 4, as duplas ficam uma de frente para a outra.</p><p>Um embaralha, o próximo corta. Com 4 pessoas, quem corta vê duas cartas, fica com uma e dá a outra pro amigo. Quem dá as cartas faz o mesmo. O coringa vira por último.</p>${REGRAS}`};
