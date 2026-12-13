# Avesso 3D • As Terras do Tear

Aventura de sobrevivência em primeira e terceira pessoa. Alfa para PC, teclado e mouse. O mundo é gerado no navegador em WebGL ou pelo modo 3D de compatibilidade, com arte geométrica e áudio originais. A pasta public não requer bibliotecas de terceiros.

[Jogar no Render](https://avesso-3d.onrender.com) · [Visão de produto e superprompt](SUPERPROMPT.md)

## Alfa 0.2.0

As ferramentas têm movimentos próprios de preparação, contato e retorno. Mantenha o clique pressionado para repetir. Os cortes da espada alternam de direção. Em primeira pessoa, a cena fica livre quando as mãos estão vazias. Use V para ver o viajante, a mochila e o movimento das articulações. A versão preserva o formato anterior dos mundos salvos.

Em **B**, filtre as peças por categoria, gire o modelo na vitrine e veja os materiais que faltam. Escolha **Posicionar peça** e mire no chão. A roda do mouse ou as teclas de 1 a 0 mudam de peça sem fechar o modo de construção. Com o botão direito, volte às ferramentas. O catálogo de fabricação fica em **C**.

Aperte **E** diante do mascate. Escolha uma das quatro ofertas, ajuste o número de lotes e confira os saldos da mochila antes de confirmar. O anfitrião verifica o preço do dia e todos os materiais em uma única operação.

## Rodar no computador

Use Node.js 22 ou 24. Na pasta do projeto, execute `npm test` para testar e `npm start` para jogar em [localhost:3000](http://localhost:3000). A variável PORT altera a porta. Para hospedar em rede local, abra o endereço do computador anfitrião na mesma rede. Na versão publicada, todos usam o mesmo endereço do Render. O arquivo public/index.html também abre diretamente para jogar solo, com persistência dependente do navegador para URLs locais.

## Começo de uma expedição

1. Clique em **Novo mundo**, escolha uma semente e inicie. Mire no galho e pressione E. Pegue a pedra pequena à direita e faça o machado em C.
2. Corte árvores, recolha pedra e acenda uma fogueira com B. Ela cura, define o retorno e afasta os Fiapos à noite. Sopa exige estar perto do fogo. A chuva aumenta o consumo de comida fora de uma cobertura.
3. Faça a picareta e extraia ferro de rochas com veios prateados e vidro de lua dos cristais azuis. Nas coordenadas X −8 e Z −8 há uma barraca com trocas que mudam a cada dia.
4. Monte a bancada e, a até sete metros dela, construa o Tear com seis pedras, dois ferros e dois vidros de lua. Use E no arco para abrir uma sala. Encontre os cinco biomas no atlas e construa o Farol. Depois disso é possível continuar expandindo a base.

| Controle | Ação |
|---|---|
| W A S D, mouse | Mover, nadar e olhar. Se o mouse estiver livre, clique na cena ou arraste. |
| Shift, Espaço | Correr, pular |
| E, clique esquerdo | Interagir, coletar ou atacar |
| 1 a 5, F | Mãos, machado, picareta, espada, tocha e alimentação com F |
| I, C, B | Mochila, fabricação e construção |
| Clique, R, botão direito | Colocar, girar e cancelar a prévia |
| X | Desmontar peça própria, com devolução parcial |
| M, V, P ou Esc | Atlas, câmera e menu |

Cada fundação mede três metros. Mire no chão para encaixar. O telhado exige parede ou porta e um piso. Comece pontes à beira da água. A prévia vermelha explica o motivo da recusa. O último acampamento aparece na bússola.

## Uma visita por vez

**Convite** — o anfitrião usa E no Tear e cria uma sala. A outra pessoa usa **Entrar com amigo** no menu. O visitante recebe ferramentas emprestadas, pode construir, trocar e explorar. Os aliados têm proteção contra dano mútuo. Voltar pelo portal leva recursos e XP obtidos para o último mundo do visitante, ou cria um refúgio se for a primeira visita. Fechar a aba sem extrair descarta a mochila de visita.

**Fendas** — o anfitrião opta por invasões enquanto joga. Em outro mundo, alguém com um Tear escolhe invadir. Uma fenda disponível é sorteada. O brilho azul discreto é a pista da chegada. O invasor pode lutar, coletar ou saquear até três unidades de madeira de baús. O que pode levar para casa é a madeira saqueada, e precisa voltar pelo arco em até quatro minutos. Em caso de derrota, queda ou tempo esgotado, o anfitrião recupera a reserva. A entrada seguinte por fenda tem intervalo mínimo de 30 segundos. Códigos privados são de confiança e dão acesso de cooperador.

O navegador do anfitrião executa a simulação, valida as ações e mantém o save. O serviço Node entrega os arquivos, aproxima os dois navegadores e retransmite mensagens em memória. Amigos tentam estabelecer um canal WebRTC com STUN do Google, com transporte HTTP alternativo. Uma ligação direta pode expor o IP do participante ao amigo. Invasões usam só o intermediário. O serviço não grava partidas em disco. A sala termina se o anfitrião sair. Mantenha a aba ativa. O serviço gratuito pode adormecer na inatividade e está sujeito a limites de uso e tráfego.

## Saves, desempenho e limites da alfa

- Saves locais por navegador, dispositivo e endereço. Salvamento automático a cada 15 segundos e ao sair. Faça cópias em P antes de apagar dados ou trocar de computador. Restaure apenas cópias próprias em Meus mundos.
- Malha tridimensional contínua com regiões de 24 metros, cache limitado, descarte por distância, detalhes simplificados ao longe e modo econômico com resolução reduzida e 30 quadros por segundo como teto. O mapa cresce por demanda. A precisão numérica limita distâncias extremas. Não há edição volumétrica do subsolo.
- Biomas, rios, vegetação e mercadores são reconstruídos a partir da semente. O save guarda construções e alterações, personagem, relógio e clima. Recursos voltam depois de alguns dias. A capacidade do armazenamento do navegador e o tamanho da base afetam mundos antigos.
- Versão experimental de dois jogadores. Uma região altamente construída pode exceder o limite da mensagem online. O transporte HTTP pode resultar em atraso. Não há conta central, proteção competitiva contra alteração de saves, reconexão automática de uma visita nem invasões offline.
- Os testes de rede executam dois clientes locais com o transporte HTTP. Uma sessão WebRTC entre redes externas requer teste em computadores distintos.

## Organização

- `public/world.js` define a semente, relevo, nós coletáveis e catálogo de itens.
- `public/sim.js` controla física, sobrevivência, fabricação e regras de interação.
- `public/models.js`, `public/scene.js` e `public/gpu.js` criam a geometria, as câmeras e a iluminação.
- `public/app.js` coordena controles, menus, HUD e persistência. `public/sound.js` sintetiza o som.
- `public/link.js` e `server.js` fazem o pareamento. `GET /health` informa a versão.
- `tests/game.test.js` verifica terreno, progressão, construção, comércio, combate, modelos e rede.

Para publicar no Render, use Web Service, Node, plano Free, build `npm test` e início `npm start`. Use uma instância. As salas temporárias ficam em memória e são encerradas em uma nova implantação.

