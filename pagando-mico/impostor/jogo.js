// O que a parte comum (../sala/) precisa saber sobre o Impostor.
const JOGO={id:'impostor',rede:'pmimp',nome:'Impostor',versao:1,max:MAX,cor:'rosa',titulo:'Impostor',Partida,
 frase:'Cada um no seu celular. Todo mundo recebe a mesma palavra, menos um. Descubram quem está fingindo.',macacos:()=>ape(1,'hm')+ape(3,'sp',-1)+ape(4,'hm'),
 falta:n=>n<MIN?(MIN-n>1?`Faltam pelo menos ${MIN-n} pessoas.`:'Falta pelo menos mais uma pessoa.'):'',
 como:`<p>De ${MIN} a ${MAX} pessoas. Cada um vê a palavra secreta no próprio celular. O impostor vê só o tipo da palavra.</p><p>Na sua vez, dê uma dica de uma palavra: clara para quem sabe, difícil para o impostor.</p><p>Depois todo mundo vota. Deu empate ou votaram errado, o impostor escapa e o resto paga mico junto.</p><p>Se pegarem o impostor, ele ainda pode chutar a palavra. Acertou, ninguém paga. Errou, o mico é dele.</p>`};
