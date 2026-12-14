# Avesso 3D • As Terras do Tear

Aventura de sobrevivência em primeira e terceira pessoa. Alfa para PC, teclado e mouse. O mundo é gerado no navegador em WebGL ou pelo modo 3D de compatibilidade, com arte geométrica e áudio originais. A pasta public não requer bibliotecas de terceiros.

[Jogar no Render](https://avesso-3d.onrender.com) · [Visão de produto e superprompt](SUPERPROMPT.md)

## Alfa 0.6.0 • Luz entre os ipês

Um dia no vale dura 12 minutos. O céu muda entre manhã dourada, tarde azul, poente rosado e luar. Nuvens em movimento, névoa, poeira e frestas nas copas acompanham a posição da luz. Para ver os feixes no WebGL, use **Equilibrado** ou **Alto**. Experimente a Mata dos Ipês em **X 218, Z 8** na semente **1154**, olhando a nordeste por volta das **7h30**.

- Vacas, galinhas, cervos e ovelhas andam, se alimentam e se afastam quando você se aproxima. São animais de ambientação. Os grupos se formam pela semente e pelo bioma, e as posições temporárias ficam sob controle do anfitrião. Ao reabrir um mundo eles voltam a se formar.
- A mata tem samambaias, flores, moitas e grama alta. A serra tem rochas com fissuras, o brejo tem turfa e as dunas têm areia ondulada e suculentas. A grama e as plantas detalhadas se concentram ao redor do jogador.
- O movimento dos monstros acompanha a distância percorrida. O espadachim balança a capa, o morcego flexiona as asas, o golem transfere o peso entre as pernas e o chacal prepara o bote. A bruxa ergue um círculo de cristais durante o lançamento.
- **C → Armas** contém o Arco do vale e flechas em lotes de oito. Use **9** para equipar, mantenha o clique esquerdo para puxar e solte para disparar. A carga máxima leva 0,8 s. O dano varia de 18 a 54. A trajetória tem queda e a flecha para em obstáculos.
- **B → Paredes** inclui granito, tijolo rubro e taipa clara. Todas aceitam janela e recuperam o acabamento anterior ao retirá-la. Em **Portas** há a porta de cobre e a porta dupla. As duas folhas abrem juntas com **E**. O lampião de jardim em **Mobília** acende ao anoitecer.

### A vila e o grimório

A semente **1154** tem a vila de Boa Aurora em **X −50, Z −50** e um lago em **X 88, Z −9**. O atlas em **M** localiza a vila mais próxima em qualquer semente. As casas compõem o cenário exterior. Os dois moradores trabalham na praça. Mire neles e use **E**.

- Ivo, o ferreiro, transforma a espada solar de 36 de dano na espada de diamante de 56 de dano por 1 diamante, 3 ferros e 1 vidro de lua. Os diamantes se formam entre 6 e 11 metros de profundidade. A Serra Azul é a região mais promissora.
- Lia, a escriba, ensina uma runa à escolha em troca de 3 vidros de lua. Também é possível obter runas ao vencer criaturas ou gravá-las na bancada pelo grimório.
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

No prado, o espadachim antecipa o corte. Na mata, o morcego-rei mergulha e tem 32% de chance de agarrar o viajante ao acertar o bote. Ataque durante a subida para escapar. Nas rochas o golem de basalto sinaliza a pancada com um anel no solo. O chacal corre pelas dunas e a bruxa lança magia no brejo. Há no máximo duas espécies na vizinhança de 18 m de um novo surgimento. As regiões admitem visitantes raros. A fogueira ajuda a repelir criaturas.

Em **Opções → Qualidade gráfica**, escolha Econômico, Equilibrado ou Alto. O primeiro limita a taxa a 30 quadros por segundo. Os dois últimos usam o mapa de sombras para iluminar a névoa entre os objetos, sob o sol ou a lua. O modo de compatibilidade sem WebGL simplifica a iluminação e a vegetação. A grama usa lotes de 6 metros, com densidade maior perto da câmera.

O salto usa o apoio do pé antes do deslocamento e tolera uma fração de segundo na saída de uma borda. As novas encostas têm picos isolados. A vegetação usa modelos mais leves ao longe. As jazidas de superfície privilegiam afloramentos e o minério é mais frequente em profundidade.

O terreno recebe sombras de nuvens, vegetação agrupada, cores mais terrosas, matas com galhos e folhas, margens com espuma e chuva com respingos. Os mascates ficam em distritos esparsos, com uma barraca inicial garantida. Minérios de superfície se concentram em afloramentos.

### Oficina e abrigo

Abra **Inventário** (I) para conferir a mochila, equipar ferramentas, comer ou consultar receitas que usam um material. Abra **Fabricação** (C) para navegar entre **Início**, **Ferramentas**, **Armas**, **Construções** e **Comida**. Os cadeados indicam o que depende de uma bancada montada no mundo. A fogueira precisa estar perto para cozinhar.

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

## Uma visita por vez

**Convite** — o anfitrião usa E no Tear e cria uma sala. A outra pessoa usa **Entrar com amigo** no menu. O visitante recebe ferramentas emprestadas, pode construir, trocar e explorar. Os aliados têm proteção contra dano mútuo. Voltar pelo portal leva recursos e XP obtidos para o último mundo do visitante, ou cria um refúgio se for a primeira visita. Fechar a aba sem extrair descarta a mochila de visita.

**Fendas** — o anfitrião opta por invasões enquanto joga. Em outro mundo, alguém com um Tear escolhe invadir. Uma fenda disponível é sorteada. O brilho azul discreto é a pista da chegada. O invasor pode lutar, coletar ou saquear até três unidades de madeira de baús. O que pode levar para casa é a madeira saqueada, e precisa voltar pelo arco em até quatro minutos. Em caso de derrota, queda ou tempo esgotado, o anfitrião recupera a reserva. A entrada seguinte por fenda tem intervalo mínimo de 30 segundos. Códigos privados são de confiança e dão acesso de cooperador.

O navegador do anfitrião executa a simulação, valida as ações e mantém o save. O serviço Node entrega os arquivos, aproxima os dois navegadores e retransmite mensagens em memória. Amigos tentam estabelecer um canal WebRTC com STUN do Google, com transporte HTTP alternativo. Uma ligação direta pode expor o IP do participante ao amigo. Invasões usam só o intermediário. O serviço não grava partidas em disco. A sala termina se o anfitrião sair. Mantenha a aba ativa. O serviço gratuito pode adormecer na inatividade e está sujeito a limites de uso e tráfego.

## Saves, desempenho e limites da alfa

- Saves locais por navegador, dispositivo e endereço. Salvamento automático a cada 15 segundos e ao sair. Faça cópias em P antes de apagar dados ou trocar de computador. Restaure apenas cópias próprias em Meus mundos.
- Malha tridimensional contínua com regiões de 24 metros, cache limitado, descarte por distância, detalhes simplificados ao longe e modo econômico com resolução reduzida e 30 quadros por segundo como teto. O mapa cresce por demanda. A precisão numérica limita distâncias extremas. A escavação volumétrica é local. Minas extensas podem demorar mais para atualizar.
- Biomas, rios, vegetação e mercadores são reconstruídos a partir da semente. O save guarda construções, profundidades alteradas, personagem, relógio e clima. Saves anteriores mantêm a base e os itens, mas plantas, minérios e mascates podem mudar de lugar. Recursos voltam depois de alguns dias. A capacidade do armazenamento do navegador e o tamanho da base afetam mundos antigos.
- Versão experimental de dois jogadores. Uma região altamente construída pode exceder o limite da mensagem online. O transporte HTTP pode resultar em atraso. Não há conta central, proteção competitiva contra alteração de saves, reconexão automática de uma visita nem invasões offline.
- Os testes de rede executam dois clientes locais com o transporte HTTP. Uma sessão WebRTC entre redes externas requer teste em computadores distintos.

## Organização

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

