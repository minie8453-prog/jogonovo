# Avesso 3D • As Terras do Tear

Aventura de sobrevivência em primeira e terceira pessoa. Alfa para PC, teclado e mouse. O mundo é gerado no navegador em WebGL ou pelo modo 3D de compatibilidade, com arte geométrica e áudio originais. A pasta public não requer bibliotecas de terceiros.

[Jogar no Render](https://avesso-3d.onrender.com) · [Visão de produto e superprompt](SUPERPROMPT.md)

## Alfa 0.12.0 • Tripulação

- **Personalizar** no início e em **Meu perfil**. Escolha um dos quatro personagens, quatro roupas, cinco cores e quatro acessórios na prévia 3D. O visual fica neste navegador e vale ao retomar os mundos. Capacetes e lanternas têm preferência sobre o chapéu. Use **V** para alternar a câmera.
- **Novo mundo → Criar mundo com amigo** ou **P → Criar sala com amigos** gera um código. Escolha de dois a quatro lugares incluindo o dono, senha opcional e fogo amigo. O progresso fica com o mundo do anfitrião.
- **C → Viagem → Veleiro Andorinha**. Construa a bancada e reúna 16 madeiras, duas lonas, duas barras de cobre e quatro fibras. Nade na superfície até águas livres e use **N**. **W/S** avançam e dão ré, **A/D** viram o leme, **Espaço** freia, **R** centraliza a vista e **N** ancora e desembarca. Para recolher, use o inventário. Cada veleiro tem um piloto.
- O mar escurece com a profundidade e a distância, e as ondas se quebram em faixas de espuma. O ciclo completo dura 24 minutos. A chuva silencia no mergulho e não há ruído contínuo de vento.
- **B** mostra a quantidade de peças possíveis e o estoque por material. **C** mantém a receita escolhida ao cruzar outras com o mouse. A lista e os detalhes podem rolar com a ação sempre à vista.
- Em **Opções**, combine o modo Econômico com a distância Longa. Os atalhos mudam o horizonte e o alcance das criaturas. Há ajustes independentes para resolução, grama, copas, recifes e silhuetas. No modo de compatibilidade os limites são menores.

## Alfa 0.11.0 • Luz das Marés

Abra **M → Diário de bordo** e marque a Toca do Recife ou o Poço da Penumbra. Procure a borda circular de pedra. Desça pelo centro com Q, nade para o lado e procure uma pérola ou um prisma. A aba de rocha bloqueia arpões e protege de ataques diretos. Para sair, volte ao centro da abertura e suba com Espaço. O ar continua sendo consumido sob a pedra.

| Arma | Clique rápido | Carga máxima ao soltar |
| --- | --- | --- |
| Lança de maré | 37 de dano em arco, 3,1 m | 0,72 s • 67 de dano, 4,55 m em estocada |
| Arpão de mola | 69 de dano, 19 m | 1,12 s • 115 de dano, 30 m |

Segure o botão esquerdo até a barra encher e solte para atacar. R, a roda do mouse e a defesa cancelam a carga. A troca de arma respeita a recarga anterior. O sonar do Náutilo mantém o disparo contínuo. Aliados continuam protegidos.

Em **P → Opções**, ative **Reflexos na água** no Equilibrado, Alto ou Ultra com WebGL. O jogo desenha uma segunda vista da costa e do céu sobre a água e uma vista do céu através da superfície durante o mergulho. Reduza o nível ou desligue os reflexos se precisar poupar a placa de vídeo. O modo de compatibilidade usa iluminação e reflexos simplificados.

O visitante e o anfitrião trocam a fase dos gestos, o item em uso, a carga da arma e os efeitos dos impactos. Quem hospeda controla o dano e os materiais recebidos. Os dois jogadores devem recarregar a página após a atualização.

## Alfa 0.10.0 • Costas vivas

Em **M → Diário de bordo**, escolha **Marcar**. O rumo indica o centro de um habitat. Os animais se deslocam por ele. Procure as entradas das grutas pelo norte ou pelo sul. O **E** registra o animal que estiver na mira a até 12 m. As 16 descobertas anteriores continuam valendo. Há seis novas espécies. O diário completo rende três diamantes.

| Destino | Onde procurar |
| --- | --- |
| Recife das Rosas | Bancos de areia, pequenos grupos de peixes e colônias de coral |
| Arcos de Madrepérola | Túnel a 7 m com polvos e peixes-vitral |
| Enseada dos Sirênios | Um peixe-boi circula pela pradaria de capim-marinho |
| Bosque das Marés | Laminárias, lulas e cavalos-folha em águas intermediárias |
| Canal das Baleias | Uma baleia por rota desimpedida. Espere no centro, de 7 a 17 m de profundidade, por até um minuto |
| Gruta das Lanternas | Entrada a 31 m com enguias e polvos-fantasma |
| Caldeira de Basalto | Entrada a 63 m, com serpe de magma e raias-de-brasa. Recomenda-se o Náutilo |

**P → Opções** controla os alcances de forma independente. Aumentar a distância visual não amplia o alcance das armas. O horizonte limita os demais alcances e as copas respeitam o alcance dos objetos. Em computadores mais lentos, experimente reduzir primeiro as copas e os recifes.

| Perfil WebGL | Horizonte | Fauna e monstros | Recifes e algas |
| --- | --- | --- | --- |
| Econômico | 66 m | 38 m | 32 m |
| Equilibrado | 112 m | 68 m | 56 m |
| Alto | 168 m | 102 m | 80 m |
| Ultra | 216 m | 140 m | 108 m |

O carregamento do cenário é gradual. Peixes pequenos usam alcance menor que grandes animais. O relevo submarino é recalculado nas partidas antigas. Exporte o mundo antes de atualizar se quiser guardar uma cópia. Para a travessia online, atualizem as duas abas.

## Alfa 0.9.0 • Mares sem fim

Abra **C → Mergulho** para fabricar uma lança de maré com 2 madeiras, 2 pedras e 2 fibras. Junte mais 4 fibras e 1 madeira para as primeiras nadadeiras. Em **I → Vestir**, escolha entre elmo e lanterna ou entre botas e nadadeiras. O ar dura 26 segundos sem equipamento e 60, 115 ou 190 segundos com respirador. A barra se recupera na superfície. Armadura reduz ataques, mas a falta de ar ainda causa dano.

Em **M → Diário de bordo**, marque ilhas, continentes ou túneis de basalto. Na semente 1154, experimente a Gruta das Lanternas. Vá até X 393, Z 180, desça até 31 m e siga para o norte. A fauna muda entre recifes, laminárias, mar aberto, fossas e grutas. Cada registro inédito vale 18 XP. O oitavo rende 3 pérolas e o último rende 3 prismas. Nas rochas do fundo há cobre, algas, corais, pérolas e prismas. Recursos e animais coletados voltam após duas viradas de dia.

| Comando | Na água |
| --- | --- |
| Q e Espaço | Descer e subir. Ao mergulhar, W segue a mira. |
| E | Registrar uma espécie ou recolher um recurso |
| R ou roda | Trocar entre lança e arpão de mola |
| Clique esquerdo | Atacar com lança ou arpão ao soltar. No Náutilo, usar o sonar (51 em cone) |
| Botão direito | Repelir e bloquear golpes. Custa 30 de fôlego. A concha de choque aumenta o raio para 6 m e reduz a espera para 4 s. |
| J | Embarcar em água funda, desembarcar ou voltar ao casco próximo. Para recolher à distância, selecione o submarino em I → Vestir. |
| K e L | Trocar bateria e alternar a lanterna, respectivamente |

Construa o Náutilo com três barras de ferro, duas de cobre, três vidros e uma bateria de cobre. Uma carga mantém os faróis, o ar e o motor por até quatro minutos. Cada disparo do sonar usa três segundos e cada defesa usa seis. Sem energia, troque a bateria ou desembarque. Em invasões, o visitante recebe uma lança emprestada. Em cooperação, as armas de mergulho preservam os aliados.

O mapa é gerado por regiões com base na semente. A migração procura conservar o terreno perto de bases, escavações e do ponto salvo. Áreas distantes do mundo antigo podem mudar. Exporte uma cópia antes de explorar. O modo de compatibilidade usa iluminação simplificada.

## Alfa 0.8.0 • O rugido do vale

Em **M**, escolha uma região e role até o **Caderno de caça**. Cinco desafios premiam o uso de magias diferentes, a pontaria com o arco, os saltos na gruta, a caça aos dois lobos no mesmo dia e a exploração da costa. No cooperativo privado, o anfitrião salva os feitos do grupo. Cada objetivo paga uma vez por mundo de origem. As duas vitórias de Duas estações precisam acontecer no mesmo mundo e no mesmo dia.

Os guardiões dão pistas com o corpo e o som. Umbra sopra fogo, Neval expele gelo e o Vigia combina golpes com os dois braços. O chão se levanta depois do impacto. O espadachim se reposiciona depois do segundo corte. As vozes de dano, os rugidos e os efeitos de canalização são sintetizados pelo navegador.

A névoa acompanha o bioma e a hora. Com WebGL, partículas de luz respeitam a profundidade das superfícies. No modo de compatibilidade, os rastros, as raízes e a onda são desenhados em geometria 3D com iluminação simplificada.

## O manto das três luas

Abra **M** para marcar um destino. A bússola mostra sua orientação, e o objetivo mostra a distância e a direção até o local escolhido. Regiões novas evitam vilas, construções e escavações de partidas anteriores. O atlas recalcula o destino mais próximo se uma região for deslocada.

| Região | Centro em um mundo novo de semente 1154 | Desafio |
|---|---|---|
| Arquipélago das Conchas | X 158, Z 121 | Nade entre oito ilhas. Desvie da descarga da raia de âmbar, recolha coral com E e consiga pérolas dos caranguejos. Há araras e tartarugas nas praias. |
| Bosque das Alturas | X −129, Z −107 | Umbra protege o selo entre cedros. Observe a corrida e escute o rugido. |
| Pinhal de Neval | X −127, Z 151 | Espere o fim do salto, fuja do leque de sete estilhaços e recolha o coração de gelo. |
| Gruta de Ônix | X 76, Z −133 | Entre pelo sul em X 76, Z −111. Siga o corredor iluminado até a câmara do Vigia. Salte a onda e desvie das três pedras. |

Cada vitória rende um troféu e 180 XP a cada aliado próximo. Os guardiões voltam no dia seguinte. Para completar a expedição, fabrique o **Manto das três luas** em **C → Viagem** com uma pérola e os três troféus. Na mochila, ele reduz o dano de queda pela metade e acelera a recuperação de fôlego. Se gastar o coração na espada primeiro, volte ao pinhal no dia seguinte.

### Equipamento e estações

Use **B → Oficina** para construir a bancada, a forja e a mesa de feitiços. Depois da bancada, erga a forja com 7 pedras, 4 madeiras e 2 argilas. Ao lado dela, **E** abre a fundição. Cada barra usa 2 unidades do metal bruto e 1 madeira. A mesa usa 4 madeiras, 2 vidros de lua e 1 barra de cobre. Em **G**, as magias de nível I usam bancada ou mesa. Os níveis II e III exigem a mesa próxima para gravação. Lia e as criaturas também ensinam runas. **P → Guia de campo** contém o caderno de receitas.

| Item | Materiais | Uso |
|---|---|---|
| Lona | 5 fibras | Também pode aparecer na barraca do mascate. |
| Asa de brisa | 2 lonas, 3 madeiras, 1 barra de cobre | Segure Espaço na descida e use WASD para planar. Consome fôlego. |
| Arpéu | 2 barras de ferro, 6 fibras, 1 madeira | Mire de 2,2 a 24 m e pressione H para prender ou soltar. Custa 18 de fôlego e recarrega em 2 s. |
| Arco de junco | 4 madeiras, 1 barra de cobre, 5 fibras | 14 a 41 de dano, carga de 0,48 s. |
| Arco da maré | 1 lona, 2 barras de ferro, 2 pérolas | 25 a 84 de dano, carga de 1,12 s, alcance de 60 m. |
| Sabre de coral | 1 barra de ferro, 3 corais, 2 madeiras | 43 de dano e recuperação de 0,32 s. |
| Espada da geada | 3 barras de ferro, 1 coração de gelo, 2 vidros de lua | 72 de dano e lentidão de 2 s. |
| Assado | 1 carne fresca, 1 madeira | Na fogueira. Recupera 58 de fome e 20 de vida. |
| Tônico | 3 frutas, 1 coral | Na fogueira ou com o mascate. Recupera 42 de vida. |

Troque a variante em **I → Equipamento**. As espadas usam o espaço 4 e os arcos usam o 9. Use o planador ou o arpéu em escarpas íngremes. Grandes quedas causam dano. O golem lança pedras a distância, o morcego pode soltar você de mais de 7 m, e o chacal pode derrubar e morder. Dê seis cliques separados para se soltar com um soco ou peça que seu aliado acerte o chacal.

**B → Telhados** inclui duas águas, meio telhado, canto externo, canto em L, lateral com empena e terraço. Gire com R. Combine duas metades em sentidos opostos e use o canto em L na junção interior das alas.

**P → Opções** ajusta horizonte, objetos, copas, grama, sombras, feixes e volume da chuva. O horizonte vai até 240 m em WebGL. O modo de compatibilidade limita horizonte, objetos e copas a 76, 44 e 18 m. A renderização se expande gradualmente ao caminhar ou girar a câmera.

### Voz opcional em dupla

Pressione **T** com a outra pessoa conectada e clique em **Ativar voz por proximidade**. Cada pessoa autoriza seu próprio microfone. O som diminui depois de 3 m, e a transmissão silencia aos 26 m ou ao ocultar a aba. **T** novamente encerra a captura. A voz funciona por WebRTC direto, inclusive nas invasões, o que pode revelar o IP entre os participantes. A sinalização exige dois aceites. A voz requer HTTPS ou localhost. Sem retransmissão TURN, algumas redes podem bloquear o áudio enquanto a partida continua.

## Luz entre os ipês

Um dia no vale dura 12 minutos. O céu muda entre manhã dourada, tarde azul, poente rosado e luar. Nuvens em movimento, névoa, poeira e frestas nas copas acompanham a posição da luz. Para ver os feixes no WebGL, use **Equilibrado** ou **Alto**. Experimente a Mata dos Ipês em **X 218, Z 8** na semente **1154**, olhando a nordeste por volta das **7h30**.

- Vacas, galinhas, cervos e ovelhas andam, se alimentam e se afastam quando você se aproxima. A caça rende carne. Os animais abatidos reaparecem após dois dias de jogo. Os grupos se formam pela semente e pelo bioma, e as posições temporárias ficam sob controle do anfitrião. Ao reabrir um mundo eles voltam a se formar.
- A mata tem samambaias, flores, moitas e grama alta. A serra tem rochas com fissuras, o brejo tem turfa e as dunas têm areia ondulada e suculentas. A grama e as plantas detalhadas se concentram ao redor do jogador.
- O movimento dos monstros acompanha a distância percorrida. O espadachim balança a capa, o morcego flexiona as asas, o golem transfere o peso entre as pernas e o chacal prepara o bote. A bruxa ergue um círculo de cristais durante o lançamento.
- **C → Armas** contém o Arco do vale e flechas em lotes de oito. Use **9** para equipar, mantenha o clique esquerdo para puxar e solte para disparar. A carga máxima leva 0,8 s. O dano varia de 18 a 54. A trajetória tem queda e a flecha para em obstáculos.
- **B → Paredes** inclui granito, tijolo rubro e taipa clara. Todas aceitam janela e recuperam o acabamento anterior ao retirá-la. Em **Portas** há a porta de cobre e a porta dupla. As duas folhas abrem juntas com **E**. O lampião de jardim em **Mobília** acende ao anoitecer.

### A vila e o grimório

A semente **1154** tem a vila de Boa Aurora em **X −50, Z −50** e um lago em **X 88, Z −9**. O atlas em **M** localiza a vila mais próxima em qualquer semente. As casas compõem o cenário exterior. Os dois moradores trabalham na praça. Mire neles e use **E**.

- Ivo, o ferreiro, transforma a espada solar de 36 de dano na espada de diamante de 56 de dano por 1 diamante, 3 ferros e 1 vidro de lua. Os diamantes se formam entre 6 e 11 metros de profundidade. A Serra Azul é a região mais promissora.
- Lia, a escriba, ensina uma runa à escolha em troca de 3 vidros de lua. Também é possível obter runas ao vencer criaturas ou gravá-las pelo grimório usando a estação indicada.
- **G** ou **Inventário → Grimório** abre a coleção. Equipe até quatro runas. Retirar uma runa libera o espaço e preserva o aprendizado. **8** equipa o cajado já fabricado. **Z** percorre os feitiços equipados e o Pulso básico.
- Segure o clique esquerdo até a carga completar. Soltar antes cancela o disparo. Após um lançamento com carga, solte e pressione novamente. Essas magias compartilham uma pausa de 1 segundo e têm recargas individuais. Para repetir a Centelha, mantenha o clique pressionado. O número sobre cada runa mostra o tempo restante. A recarga persiste ao salvar.

| Feitiço | Carga | Recarga | Efeito |
|---|---|---|---|
| Centelha | Imediata | 0,5 s | 19 de dano por disparo. Automática enquanto o clique estiver pressionado |
| Pulso | 1,8 s | 1 s | 86,4 de dano. Sempre disponível |
| Geada | 2 s | 4 s | Lança atravessa a fileira. 59 de dano, 5 adicionais por segundo por 3 s, seguidos de 2 s de lentidão |
| Bola de fogo | 1,65 s | 3 s | 72 no alvo direto e 52 nos demais em uma esfera de 2,8 m de raio |
| Tempestade | 5 s | 30 s | Raios atingem uma área de 5 m de raio com 132 de dano por alvo |
| Seiva | 1,7 s | 9 s | Prende inimigos por 6 s em um raio de 3,6 m |
| Rajada | 1,25 s | 4 s | 48 de dano, recuo e atordoamento em leque de até 8 m |
| Aurora | 1,7 s | 12 s | Consome uma fruta e restaura 38 de vida. Cura um aliado próximo em 19 |
| Vórtice | 2,3 s | 14 s | 32 de dano e atração por 2 s em um raio de 4,6 m |

As runas já conhecidas no mundo continuam disponíveis. Faísca virou Tempestade, Brasa virou Bola de fogo e a cura de Seiva foi transferida para a nova runa Aurora. Para mirar Tempestade, Seiva e Vórtice, observe o anel no chão durante a carga.

No prado, o espadachim antecipa o corte. Na mata, o morcego-rei mergulha e tem 32% de chance de agarrar o viajante ao acertar o bote. Ataque durante a subida para escapar. Nas rochas o golem de basalto ergue os braços antes da pancada. O chacal corre pelas dunas e a bruxa lança magia no brejo. Há no máximo duas espécies na vizinhança de 18 m de um novo surgimento. As regiões admitem visitantes raros. A fogueira ajuda a repelir criaturas.

Em **Opções → Qualidade gráfica**, escolha Econômico, Equilibrado ou Alto. O primeiro limita a taxa a 30 quadros por segundo. Os dois últimos usam o mapa de sombras para iluminar a névoa entre os objetos, sob o sol ou a lua. O modo de compatibilidade sem WebGL simplifica a iluminação e a vegetação. A grama usa lotes de 6 metros, com densidade maior perto da câmera.

O salto usa o apoio do pé antes do deslocamento e tolera uma fração de segundo na saída de uma borda. As novas encostas têm picos isolados. A vegetação usa modelos mais leves ao longe. As jazidas de superfície privilegiam afloramentos e o minério é mais frequente em profundidade.

O terreno recebe sombras de nuvens, vegetação agrupada, cores mais terrosas, matas com galhos e folhas, margens com espuma e chuva com respingos. Os mascates ficam em distritos esparsos, com uma barraca inicial garantida. Minérios de superfície se concentram em afloramentos.

### Oficina e abrigo

Abra **Inventário** (I) para conferir a mochila, equipar ferramentas, comer ou consultar receitas que usam um material. Abra **Fabricação** (C) para navegar entre **Início**, **Ferramentas**, **Armas**, **Forja**, **Viagem**, **Construções** e **Comida**. Os cadeados indicam o que depende de uma bancada montada no mundo. A fogueira precisa estar perto para cozinhar.

**B** abre diretamente Construções. Clique em uma peça disponível para entrar no modo de posicionamento. A roda do mouse e as teclas de 1 a 0 trocam a peça. Use **J** para a janela durante a construção e o botão direito para cancelar.

- Mire na borda de um piso pronto para ampliar a casa na mesma altura. Pilares alcançam o terreno mais baixo. Encostas podem ser recortadas automaticamente em até 3,1 metros acima do piso vizinho. Desmontar a fundação desfaz o recorte sem apagar a mineração anterior.
- Mire na borda para encaixar uma parede. Use **R** para trocar o lado. Selecione **Abrigo → Janela** e clique na parede já construída para abrir um vão. **X** sobre a janela restaura a parede.
- Baú, lampião, fogueira e bancada aceitam posicionamento livre. Um toque em **R** gira 15 graus e segurar gira continuamente. A prévia considera o volume de outros móveis, o espaço de abertura das portas e as paredes.

### Escavar e minerar

Cada clique registra a altura e o centro do impacto. O golpe abre uma cavidade com até 62,5 cm de alcance, inclusive nas paredes. Para atravessar, abra espaço para a cabeça e os pés. A região afetada ganha uma malha local de 20 cm. Cada camada mede 50 cm e a profundidade máxima é 12 metros. Cave uma rampa em vez de descer em linha reta. Com a pá equipada, use **Q** para preencher um buraco com terra, areia, argila ou pedra. Aterro escavado de novo rende terra e não concede XP.

A pá remove as camadas macias. A picareta rompe rocha e extrai minérios. A marreta sísmica avança até duas camadas rochosas por golpe. Bioma e profundidade influenciam o material. A água, as bases e as barracas têm uma área de proteção, e invasores não podem escavar. A mira mostra o material e a profundidade.

### Exploração e trocas

As ferramentas têm movimentos próprios de preparação, contato e retorno. Mantenha o clique pressionado para repetir. Os cortes da espada alternam de direção. Em primeira pessoa, a cena fica livre quando as mãos estão vazias. Use V para ver o viajante, a mochila e o movimento das articulações. A versão preserva o formato anterior dos mundos salvos.

Aperte **E** diante do mascate. Escolha uma das quatro ofertas, ajuste o número de lotes e confira os saldos da mochila antes de confirmar. O anfitrião verifica o preço do dia e todos os materiais em uma única operação.

## Rodar no computador

Use Node.js 22 ou 24. Na pasta do projeto, execute `npm test` para testar e `npm start` para jogar em [localhost:3000](http://localhost:3000). A variável PORT altera a porta. Para hospedar em rede local, abra o endereço do computador anfitrião na mesma rede. Na versão publicada, todos usam o mesmo endereço do Render. O arquivo public/index.html também abre diretamente para jogar solo, com persistência dependente do navegador para URLs locais.

## Começo de uma expedição

1. Clique em **Novo mundo**, escolha uma semente e inicie. Mire no galho e pressione E. Pegue a pedra pequena à direita e faça o machado em C.
2. Corte árvores, recolha pedra e acenda uma fogueira com B. Ela cura, define o retorno e afasta os Fiapos à noite. Sopa exige estar perto do fogo. A chuva aumenta o consumo de comida fora de uma cobertura.
3. Faça a picareta e extraia ferro de rochas com veios prateados e vidro de lua dos cristais azuis. Nas coordenadas X −8 e Z −8 há uma barraca com trocas que mudam a cada dia.
4. Monte a bancada e construa o Tear com seis pedras, dois ferros e dois vidros de lua. Use E no arco para abrir uma sala. Encontre os cinco biomas no atlas e construa o Farol. Depois disso é possível continuar expandindo a base.

| Controle | Ação |
|---|---|
| W A S D, mouse | Mover, nadar e olhar. Se o mouse estiver livre, clique na cena ou arraste. |
| Shift, Espaço | Correr, pular |
| E, clique esquerdo | Interagir, coletar ou atacar |
| Roda do mouse | Percorrer os itens disponíveis em ambos os sentidos, incluindo comida. Clique para comer. Durante a construção, a roda troca a peça. |
| 1 a 5, F | Mãos, machado, picareta, espada, tocha e alimentação com F |
| 6 a 8, Q | Pá, marreta e cajado. Q com a pá para aterrar |
| 9 | Arco do vale. Segure o clique esquerdo e solte para disparar |
| I, C, B | Mochila, fabricação e construção |
| Clique, R, botão direito | Colocar, girar e cancelar a prévia |
| X | Desmontar peça própria, com devolução parcial |
| G, Z | Grimório, alternar magia do cajado |
| M, V, P ou Esc | Atlas, câmera e menu |

Cada fundação mede três metros. Mire no chão para encaixar. Apoie o primeiro telhado em uma parede, janela ou porta. Para cobrir o meio do salão, mire no piso ou na beirada de uma peça vizinha. Cada trecho precisa de piso e de uma ligação lateral até o apoio. Comece pontes à beira da água. A prévia vermelha explica o motivo da recusa. O último acampamento aparece na bússola.

## Salas e convites

**Cooperação**. Digite o código em **Entrar com amigo** ou envie seu ID de **Meu perfil** ao anfitrião para receber um convite de cinco minutos. Consulte **Atualizar** no perfil e digite a senha, se houver. Os aliados começam com duas frutas e ganham itens jogando. A posição, o equipamento, a mochila e o XP de cada integrante pertencem àquele mundo. O código da sala pode mudar. Guarde o cookie do navegador em que entrou para manter a identidade. Pessoas usando o mesmo perfil do navegador compartilham essa identidade. O Tear continua disponível para as fendas.

**Cópia online opcional**. No mundo do dono, abra **P → Nuvem**, entre ou crie uma conta, confirme o e-mail e escolha **Ativar salvamento na nuvem**. O Supabase recebe o estado completo desse mundo, inclusive os nomes e o progresso dos convidados. Só a conta que salvou pode carregar a cópia em **Mundos na nuvem**. A conta do anfitrião não substitui o cookie do visitante. Ao mudar de dispositivo, aguarde o status de sincronização antes de fechar. Se duas cópias divergirem, o jogo preserva a cópia local. O esquema e as políticas de acesso ficam em `supabase/migrations`.

**Fendas** — o anfitrião opta por invasões enquanto joga. Em outro mundo, alguém com um Tear escolhe invadir. Uma fenda disponível é sorteada. O brilho azul discreto é a pista da chegada. O invasor pode lutar, coletar ou saquear até três unidades de madeira de baús. O que pode levar para casa é a madeira saqueada, e precisa voltar pelo arco em até quatro minutos. Em caso de derrota, queda ou tempo esgotado, o anfitrião recupera a reserva. A entrada seguinte por fenda tem intervalo mínimo de 30 segundos. Códigos privados são de confiança e dão acesso de cooperador.

O navegador do anfitrião executa a simulação, valida as ações e mantém o save. O serviço Node entrega os arquivos, conecta os navegadores e retransmite mensagens em memória. Amigos tentam estabelecer um canal WebRTC com STUN do Google, com transporte HTTP alternativo. Uma ligação direta pode expor o IP do participante ao amigo. Em invasões, os dados do jogo passam pelo intermediário. A voz é opcional e liga o anfitrião a cada visitante que a habilitar. O serviço não grava partidas em disco. A sala termina se o anfitrião sair. Mantenha a aba ativa. O serviço gratuito pode adormecer na inatividade e está sujeito a limites de uso e tráfego.

## Saves, desempenho e limites da alfa

- Saves locais por navegador, dispositivo e endereço. Salvamento automático a cada 15 segundos e ao sair. Faça cópias em P antes de apagar dados ou trocar de computador. Restaure apenas cópias próprias em Meus mundos.
- Malha tridimensional contínua com regiões de 24 metros, cache limitado, descarte por distância, detalhes simplificados ao longe e modo econômico com resolução reduzida e 30 quadros por segundo como teto. O mapa cresce por demanda. A precisão numérica limita distâncias extremas. A escavação volumétrica é local. Minas extensas podem demorar mais para atualizar.
- Biomas, rios, vegetação e mercadores são reconstruídos a partir da semente. O save guarda construções, profundidades alteradas, personagem, relógio e clima. Saves anteriores mantêm a base e os itens, mas plantas, minérios e mascates podem mudar de lugar. Recursos voltam depois de alguns dias. A capacidade do armazenamento do navegador e o tamanho da base afetam mundos antigos.
- Salas para até quatro jogadores. Uma região altamente construída pode exceder o limite da mensagem online. O transporte HTTP pode resultar em atraso. Não há proteção competitiva contra alteração de saves, reconexão automática de uma visita nem invasões offline.
- Os testes de rede executam dois e quatro clientes locais com o transporte HTTP. Uma sessão WebRTC entre redes externas requer teste em computadores distintos.

## Organização

- `public/voyage.js`, `public/outlands.js`, `public/legends.js` e `public/expedition.js` definem regiões, itens, modelos dos guardiões e navegação.
- `public/voice.js` gerencia a voz e o alcance.
- `public/frontier.js` distribui lagos, cadeias de montanhas e vilas.
- `public/arcana.js`, `public/grimoire.js` e `public/atlasart.js` e `public/fauna.js` cuidam das criaturas, feitiços, aldeões e seus modelos.
- `public/world.js` define a semente, relevo, nós coletáveis e catálogo de itens.
- `public/planning.js` calcula encaixes, apoios e interseções entre peças.
- `public/catalog.js` e `public/catalog.css` apresentam inventário, fabricação e comércio.
- `public/sim.js` controla física, sobrevivência, fabricação e regras de interação.
- `public/models.js`, `public/scene.js` e `public/gpu.js` criam a geometria, as câmeras e a iluminação.
- `public/app.js` coordena controles, menus, HUD e persistência. `public/sound.js` sintetiza o som.
- `public/link.js` e `server.js` fazem o pareamento. `GET /health` informa a versão.
- `tests/` cobre terreno, progressão, construção, comércio, combate, menus, modelos e rede.

Para publicar no Render, use Web Service, Node, plano Free, build `npm test` e início `npm start`. Use uma instância. As salas temporárias ficam em memória e são encerradas em uma nova implantação.

