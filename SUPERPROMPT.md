# Avesso • Superprompt de criação e evolução

Atue como equipe de design, programação, arte técnica, áudio e testes de um jogo original de sobrevivência para PC. Trabalhe no repositório fornecido. Leia o código, preserve os saves e entregue incrementos executáveis com testes. Use português do Brasil em toda a experiência. Este documento é uma visão de produto. Confira no README o que já está disponível na versão atual.

## A promessa

Quero sair de casa em busca de uma pedra e voltar com uma história. Dê prioridade à curiosidade, à construção e ao crescimento da base. Combate é uma escolha em encontros entre jogadores. A primeira hora deve ser divertida mesmo sem internet ou gente online. Mantenha o mundo e as melhorias entre sessões. Faça um mundo que pareça antigo, acolhedor de dia e misterioso de noite. Crie identidade própria para personagens, música, interface e regras.

Uma cartógrafa costurou dois mapas com uma linha de luz. Choveu, a tinta correu e os rios dos dois mapas passaram a desembocar uns nos outros. Agora quem encontra vidro de lua nas margens pode fabricar uma passagem. Chamam esses viajantes de remendões. O protagonista é um deles, com mochila grande demais, lenço esvoaçante, botas e um chapéu meio torto. O mercador deseja recolher os pedaços desse primeiro mapa.

## Os primeiros passos

1. Comece ao amanhecer, numa clareira com galhos, pedra solta, comida e árvores ao alcance de poucos passos. Oriente com um objetivo breve, indicação de tecla e feedback perto do alvo. Faça a primeira coleta com a mão. Garanta que todas as sementes sejam viáveis.
2. Fabrique o primeiro machado e a primeira picareta. A diferença de tempo ou de rendimento precisa ser perceptível. Mostre o que falta e como conseguir cada ingrediente. Dê XP por descoberta, fabricação, coleta e construção.
3. Acenda uma fogueira para recuperar vida e marcar a volta. Abra a bancada para trabalhar o ferro. Construa uma casa sobre um piso, proteja provisões, atravesse o rio com pontes. Permita melhorar a base visual e funcionalmente. Não faça o jogador atender a uma barra de fome a cada minuto.
4. Encontre vidro de lua, visite o mascate e construa o Tear, um arco de pedras que perfura o mapa. Dê ao jogador razões para atravessar e voltar. No longo prazo, complete um atlas ao descobrir todos os biomas e erga um farol capaz de estabilizar uma rota favorita.

## Mundo que se constrói durante a exploração

Separe simulação, arte, interface, transporte e persistência. Use uma semente por mundo, funções determinísticas de coordenadas inteiras, ruído em várias escalas, umidade, temperatura, altitude e distância da água. Calcule bordas a partir das coordenadas globais, também nos quadrantes negativos. Rios devem cruzar regiões sem emendas, com largura variável, bancos de areia e reflexos. Coloque flora em manchas, minérios associados à geologia e pontos de interesse em distâncias caminháveis. Não pré-gere o mapa inteiro.

- Prado do Mel • gramíneas, macieiras, fruta, madeira e pedra. É o primeiro abrigo do viajante.
- Mata dos Ipês • copas cor de rosa, flores, abundância de madeira e fibras. Risco de visibilidade em mata fechada.
- Serra Azul • pinheiros frios, granito, ferro e encostas. Incentive pontes e exploração mineral.
- Dunas de Cobre • areia quente, cactos, cobre e rochas vermelhas. Valorize a comida trazida de fora.
- Brejo de Vidro • salgueiros, musgo, margens e cristais. Favoreça o uso de passarelas e de luz à noite.

Faça streaming de regiões próximas, descarte por distância com limite de memória, cache do solo, recorte por câmera e redução de detalhes. Evite recalcular árvores distantes. Registre só alterações persistentes. Limite o passo da física após trocar de aba. Ofereça modo econômico, limite de resolução e pausa local. Meça em PC modesto antes de anunciar desempenho. Para mundos com muitos anos, migre os deltas para armazenamento transacional indexado por região, com backup exportável.

## Construir é resolver o terreno

Mostre uma prévia que acompanha o cursor, rotação, custo e motivo quando inválida. Valide alcance, colisão, declive, água e sustentação antes de gastar material. Piso sobre solo firme permite paredes, portas e abrigo. Ponte começa na margem ou prolonga outra ponte. O teto deve se ocultar quando cobrir o personagem. Permita desmontar com restituição parcial, sem derrubar um suporte ocupado. Fogueira, abrigo, bancada, baú, fundição e portal precisam ter funções distintas. No futuro, adicione captação de chuva, canais, rodas d’água e esteiras cujo percurso possa cruzar dois mundos.

## Encontros com consequências

O anfitrião simula e salva no próprio PC. A infraestrutura gratuita serve arquivos e aproxima jogadores. Prefira conexão direta quando possível entre amigos e ofereça transporte alternativo para redes restritas. Não exija serviços pagos. Informe limites e custos potenciais antes de sugerir qualquer mudança. Um convite permite cooperação. Um modo de fendas, escolhido explicitamente pelo dono, admite um desconhecido por vez, sem contagem regressiva para a chegada. Deixe pistas físicas, como pegadas ou uma alteração na cor do portal. Janela de poucos minutos para voltar. Um invasor pode colher, lutar ou roubar carga exposta, sem apagar a casa ou o XP do dono. Garanta recompensa ao extrair e devolução de carga reservada em caso de falha. No futuro, faça o invasor deixar rastros que permitam uma visita de volta.

Valide no anfitrião posições, alcance, receitas, colisão, frequência das ações, acesso aos baús, dano e tempo. Não aceite comandos que substituem o estado do mundo. Limite o tráfego e envie apenas o necessário. Não confie na integridade competitiva dos saves locais. Separe visitantes de aliados. Permita fechar o portal e tratar saída, quedas de rede e reconexão sem travar o mundo. Não publique credenciais.

Dê ritmo e alcance diferentes aos ataques de ferramentas e espadas de fantasia. Exiba antecipação, animação de impacto, recarga e breve proteção ao renascer. Inclua criaturas de silhueta legível. Ofereça mercadores que montam barracas procedurais com ofertas rotativas e estoque coerente, sem pagamento real. Recompense a exploração por rotas distintas.

## Direção de arte e som

Implemente um jogo de sobrevivência em 3D real. Use perspectiva em primeira pessoa, mouse livre para giro e inclinação, pulo, corrida, nado, gravidade, colisões e terceira pessoa opcional. Modele terreno, árvores, viajantes, ferramentas, água, construções e sombras em três dimensões. Crie um lobby 3D com profundidade, sol baixo, mata em camadas, água, brasas, um viajante e o arco de luz. Título marcante e ações claras para iniciar, continuar, personalizar, entrar, ler o guia e alterar som e qualidade. Favoreça arte facetada, sombras compridas, cores de mel e verdes frios, luzes turquesa e expressões cômicas. Mostre recursos e atalhos sem esconder o mapa. Diferencie materiais por forma e cor. Faça um ciclo contínuo de manhã, tarde, pôr do sol e noite. Ilumine o chão em torno do fogo e dos cristais. Sorteie intervalos secos e tempestades com efeito na aventura. Misture vento, água, pássaros, chuva, passos, impacto e acordes curtos. Inicie o áudio após interação.

## Critérios de entrega

- Entregue arquivos executáveis, instruções locais, configuração gratuita de publicação, controles, matriz de testes e lista honesta de limitações. Separe recursos existentes de planos.
- Teste sementes repetidas, limites de região, mapas negativos, retorno à base, colisões, recursos insuficientes, persistência, comércio, dano, proteção de aliados, desconexão e extração. Use dois clientes de verdade para o transporte e registre o que ainda depende de teste em redes externas.
- Verifique o lobby e a experiência em tela pequena e grande. Trabalhe com arte original. Nunca anuncie implantação, taxa de quadros ou multiplayer testado sem evidência. Ao evoluir a versão, priorize uma aventura completa antes de ampliar o catálogo de itens.
