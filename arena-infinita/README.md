# Arena Infinita · Edição Astra

**Versão 4.0 · 20 de dezembro de 2026**

Olimpíadas Esportivas, Mágicas e Espaciais · Universo ficcional de Aldenir Rocha

[Entrar na Arena Infinita](https://aldenirfilho.github.io/realmetaverso/arena-infinita/dist/) · [Conhecer os atletas](https://aldenirfilho.github.io/realmetaverso/arena-infinita/dist/#personagens) · [Descobrir as dez novas obras](https://aldenirfilho.github.io/realmetaverso/arena-infinita/dist/?colecao=novas#galeria) · [Ver a galeria](https://aldenirfilho.github.io/realmetaverso/arena-infinita/dist/#galeria)

O Circuito Astra reúne os 12 atletas de Terra, Arcana e Cosmos em uma temporada simulada de seis provas. O acesso é gratuito, sem anúncios ou cadastro. As simulações acontecem no navegador.

## Como jogar o Circuito Astra

1. Escolha **Iniciar temporada** e selecione um atleta. Você pode trocar de atleta a qualquer momento sem alterar os resultados.
2. Use **Simular prova** para avançar uma arena por vez ou **Simular temporada** para completar as seis provas.
3. Consulte a classificação geral e abra o pódio de cada prova. Selecione o nome de um atleta para ler sua ficha.
4. Para obter outros resultados, escolha **Nova temporada**. Se já houver provas disputadas, o site pedirá confirmação antes de substituir a edição atual.

Todos os atletas disputam todas as provas. Nos revezamentos, cada um representa uma equipe. A nota combina 50% do atributo principal da arena, 25% da média dos outros três atributos e 25% de sorte. O sorteio depende da edição, da prova e do atleta. Avançar etapa a etapa ou simular a temporada inteira produz a mesma classificação para aquela edição.

Do primeiro ao 12º lugar, os atletas recebem 25, 18, 15, 12, 10, 8, 6, 5, 4, 3, 2 e 1 ponto. Vence quem acumular mais pontos. Em caso de empate, contam as vitórias, os pódios e, por último, a melhor colocação na prova mais recente.

## Arte e histórias

A galeria reúne **26 obras**, entre elas **10 novidades de Astra**. A nova capa mostra Íria, Maia e Nara reunidas sob o rastro de uma estrela. Os nove retratos inéditos completam o elenco.

| Mundo | Atletas com retratos novos |
| --- | --- |
| Terra | Ícaro Senda, Dáron Vale e Lina Maré |
| Arcana | Ravi Sílex, Cael Oris e Yuna Lume |
| Cosmos | Ezra Nox, Téo Áster e Sora Quiral |

O acervo completo inclui duas capas, 12 retratos, seis arenas, três cidades e três espaços de aprendizado. Em **Galeria de arte**, selecione **Novidades de Astra** ou combine os filtros de mundo e coleção. Abra uma obra para ler a legenda, navegar pela seleção ou baixar a imagem.

- **Atletas** reúne as origens, técnicas, desafios pessoais e vínculos dos 12 competidores. Cada ficha apresenta quatro atributos fictícios que somam 300 pontos.
- **Atlas da Convergência** apresenta as cidades, a cultura e os espaços de formação dos três mundos. Quatro crônicas contam como surgiu a Copa.
- **Arenas** permite buscar modalidades, consultar regras e guardar favoritas em **Minha seleção**.
- **Trilha do Pacto** oferece seis missões com dicas, explicações e a insígnia Guardião do Pacto. O Desafio dos Portais acrescenta três enigmas de lógica sem cronômetro.
- **Copa dos Três Mundos** é uma competição eliminatória separada do Circuito. Oito participantes disputam quartas de final, semifinais, final e bronze. A mesma arena e o mesmo código reproduzem a disputa nesta versão.

A interface oferece leitura ampliada, navegação pelo teclado, descrições alternativas das imagens e suporte à preferência de movimento reduzido.

## Uso local

A pasta `dist/` contém o site completo, incluindo as imagens WebP em dois tamanhos. Para explorar o site, mantenha essa pasta intacta e abra `dist/index.html` em um navegador com JavaScript habilitado. Não há etapa de compilação.

Se o navegador restringir o armazenamento ao abrir um arquivo diretamente, use um servidor HTTP local com `dist/` como pasta pública.

## Progresso e privacidade

O navegador guarda as modalidades favoritas, a preferência de leitura, o progresso da Trilha do Pacto e a temporada atual do Circuito Astra. Para reconstruir a classificação, o Circuito usa a edição, a etapa alcançada e o atleta que você acompanha. A Copa avulsa é reiniciada ao recarregar a página. Guarde o código da Copa e o nome da arena se quiser reproduzi-la.

Os dados ficam no navegador de origem. A cópia local e o site publicado mantêm progressos separados. Bloquear o armazenamento pode impedir a retomada após fechar a página. Limpar os dados do site apaga as preferências e o progresso salvos.

## Testes

Com Node.js instalado, execute na pasta que contém `dist/` e `tests/`.

```sh
node --test tests/*.test.cjs
```

A suíte verifica a classificação e os desempates do Circuito, a equivalência entre a simulação completa e o avanço prova a prova, a recuperação do progresso, as regras de avanço da Trilha e a composição das chaves da Copa.

## Créditos e uso das obras

Aldenir Rocha criou o universo ficcional da Arena Infinita. As ilustrações conceituais foram produzidas com apoio de inteligência artificial. O site oferece acesso gratuito e download das imagens. Este documento não estabelece uma licença adicional de uso ou redistribuição.
