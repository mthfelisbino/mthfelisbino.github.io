// O que a parte comum (../sala/) precisa saber sobre o Stop.
const JOGO={id:'stop',rede:'pmstop',nome:'Stop',versao:5,max:MAX,cor:'sun',titulo:'Stop!',Partida,
 frase:'Cada um no seu celular. Sai uma letra, todo mundo corre para preencher os tópicos.',macacos:()=>ape(1,'ha')+ape(2,'oh')+ape(3,'ha'),
 falta:n=>n<2?'Falta pelo menos mais uma pessoa.':'',
 como:`<p>Uma pessoa cria a sala e manda o link. De 2 a ${MAX} pessoas.</p><p>Preencheu todos os tópicos com a letra sorteada, toque em <b>STOP!</b> O resto tem ${GRACA} segundos para terminar a palavra.</p><p>Depois a galera confere junto. Resposta sem vergonha? Toque nela para contestar. Se mais da metade dos outros contestar, não vale.</p><p>Resposta só sua vale 10, repetida vale 5, e se ninguém mais respondeu vale 15. Quem terminar com menos pontos paga mico.</p>`};
