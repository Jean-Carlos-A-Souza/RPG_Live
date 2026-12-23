# RPG Live — v0.1.1

Mesa de RPG presencial interativa, em navegador. O mestre controla a aventura no notebook e uma janela separada exibe o mapa no projetor. Não exige Unity, conta, internet ou dependências npm.

## Rodar no Windows

1. Instale Node.js 18+ (recomendado Node 22 LTS).
2. Clone: `git clone https://github.com/Jean-Carlos-A-Souza/RPG_Live.git`.
3. Entre na pasta: `cd RPG_Live`.
4. Execute `npm start` (não é necessário npm install).
5. Abra http://localhost:4173 no navegador. Testes: `npm test`.

No Windows, pressione Win+P → Estender. Clique **Abrir projeção**, arraste a janela para o projetor e aperte **Ativar som / tela cheia**. Se necessário, use F11. Só a projeção deve ficar voltada para os jogadores. O servidor é local, limitado a 127.0.0.1. Não é um servidor multiplayer autenticado.

## Roteiro do primeiro teste

- O Bosque do Véu já possui rio animado, aves, animais decorativos e dois jogadores. Selecione um personagem e clique em um hexágono.
- No painel esquerdo, importe um PNG/JPG/WebP/GIF, ajuste o tamanho dos hexágonos, visão compartilhada, limite de movimento e névoa. A imagem é ajustada ao retângulo de 1200×760; use a proporção 30:19 para evitar distorção.
- Barreiras: selecione Barreira e clique nos hexágonos; elas bloqueiam deslocamentos em linha e a visão atrás delas. Explorar marca uma casa como já explorada. A exploração é persistente.
- Inimigos/NPCs: adicione no painel, selecione e mova; altere vida ou visibilidade. Com névoa ligada, os não jogadores só aparecem quando visíveis e não ocultos.
- Eventos: configure tipo, raio, execução única, automática ou manual, nome, PV e retrato opcional. Clique Marcar no mapa e depois no hexágono. O mestre pode disparar ou rearmar manualmente. Armadilha registra e pisca, não aplica dano automático. O chefe aparece na projeção com entrada e barra de PV.
- Música: importe MP3/WAV/OGG/M4A para cada estado; a projeção alterna a faixa e volume. Sem faixas carregadas, não toca música.
- Demonstração: armadilha em (5,5); chefe Guardião do Bosque em (10,8), raio 1. A tela do mestre mostra coordenadas dos personagens.
- O servidor salva a configuração e arquivos em `data/`, que não é versionado. Exporte JSON para backup da configuração; mantenha também toda a pasta data para os mapas e músicas importados.

## Câmera — experimental

Webcam ligada no notebook, apontada verticalmente para a mesa. Abra o painel de câmera, ligue e marque os quatro cantos da área projetada (superior esquerdo, superior direito, inferior direito, inferior esquerdo). Clique sobre a posição física no vídeo para mover o personagem selecionado. A calibragem por homografia corrige perspectiva planar. Caso o navegador suporte BarcodeDetector para QR, habilite QR automático e use códigos QR contendo somente o número do marcador (por exemplo 1). O detector espera 500ms de estabilidade. Nenhum QR ou webcam foi validado com equipamento físico nesta versão; utilize o modo manual se indisponível. A câmera remota pelo celular ainda não foi implementada.

## Decisões e limitações

- Canvas 2D nativo + JavaScript ES modules; Node HTTP local para persistência e sincronização. Sem React/PixiJS nesta versão, reduzindo instalação. A lógica do motor fica separada para evolução.
- Apenas um mapa ativo. Ajustar tamanho da grade não reposiciona tokens/eventos automaticamente; configure antes de marcar. Não há biblioteca multicenários nem regras específicas de sistemas.
- Os NPCs cadastrados são controlados manualmente. A fauna animada é decorativa; física, movimento autônomo, portas, áudio/microfone e IA ficam para versões seguintes.
- A névoa é compartilhada e por células; o alcance e as paredes são simplificações de RPG. Movimentação manual valida distância em combate e paredes em linha reta (não há pathfinding).
- A tela /table não oferece controles do mestre; o servidor não implementa autenticação, pois funciona somente no computador local. Nunca exponha esta versão à internet.
- O mapa demo é desenhado proceduralmente, sem assets de terceiros. Músicas e imagens importadas são responsabilidade do mestre.


## Versão online — Vercel (v0.1.1)

O deploy é estático e não precisa de funções, banco, servidores ou armazenamento na nuvem. O mesmo painel e projeção funcionam quando abertos na mesma origem e no mesmo perfil de navegador, usando IndexedDB para estado e mídia. Abra a projeção pelo botão do mestre. Usa HTTPS, mas câmera remota e sincronização entre computadores/celulares ainda não estão disponíveis.

Os mapas, retratos e áudios permanecem no navegador; outras pessoas que abrem o site têm sua própria campanha local. Não abra a mesma campanha simultaneamente em duas janelas de mestre. O conteúdo não é backup na nuvem. Limpar os dados do site, usar perfil anônimo ou trocar de domínio/navegador pode perder a campanha. Exportar JSON não inclui as mídias e só preserva referências locais; reimporte os arquivos caso migre a outro dispositivo. O modo Node local continua funcionando e usa a pasta data.

## v0.2.0 — Biblioteca de mapas ilustrados

Quatro artes originais geradas para o projeto, compactadas em WebP (1536×1024, sem grade incorporada):
- Bosque do Véu (`public/forest.webp`): floresta, trilha cruzando um rio rochoso por ponte. Água com correnteza, espuma e brilho animados, pássaros e folhas.
- Vila de Valdória (`public/town.webp`): vila fortificada, mercado e fonte; circulação ambiente decorativa de pessoas e água da fonte.
- Cripta das Cinzas I (`public/dungeon1.webp`): cripta antiga, corredores, câmara inundada, tochas e escadaria.
- Cripta das Cinzas II (`public/dungeon2.webp`): templo subterrâneo, fissuras de lava, arena ritual e chefe.

Escolha a cena na biblioteca do mestre. A posição do grupo, exploração, eventos, inimigos e configuração de cada cenário são preservados ao alternar. A vida atual e identificação dos jogadores acompanham o grupo. As escadas nos andares da cripta são pontos de interação acionados manualmente pelo mestre (botão Ativar); alternam os níveis mantendo o estado. As áreas quase pretas externas das masmorras têm barreiras básicas pré-marcadas, editáveis pelo mestre. Não é detecção automática de todas as paredes; ajuste o mapa antes de jogar. Os efeitos são camadas 2D alinhadas à arte, não simulação fluida/3D. NPCs ambientes são decorativos; entidades do mestre continuam manuais. O mapa personalizado continua disponível com upload de arte e efeitos de clima. A câmera e conexão entre dispositivos continuam com as limitações da v0.1.1.

Os mapas originais foram criados com o gerador de imagens integrado, usando prompts de battlemap medieval fantástico em vista superior (floresta com rio e ponte, vila fortificada com mercado, cripta antiga e templo subterrâneo com arena). Os efeitos são código Canvas 2D, sem download de biblioteca nem serviços pagos.

### v0.4.0 — regiões, interiores, visão e movimentação
- Seis regiões de floresta interligadas, vila murada, três interiores (forja, armazém e igreja), capital, pântano, solar abandonado, catacumbas e dois níveis da cripta.
- A biblioteca muda a cena projetada sem mover o grupo. Use o evento de passagem para viajar; entradas individuais levam apenas quem entrou. O botão de reunir é uma ação explícita do mestre.
- Passagens configuráveis com destino, escopo (grupo/indivíduo), raio, entrada axial opcional e modo automático/manual. As passagens predefinidas podem ser removidas e recriadas.
- Dia sem fog; noite e subterrâneo com fog, alcance compartilhado de 3 hexágonos e ajuste individual por personagem. A área explorada permanece registrada por cenário.
- Arraste ou clique para mover personagens no painel mestre. A projeção aceita mouse quando habilitado, enviando o movimento ao painel mestre por BroadcastChannel (mesmo navegador/perfil/origem; mestre aberto). Webcam/QR continua experimental; o mestre pode selecionar mouse, câmera ou ambos.
- A projeção mostra uma cena por vez; personagens em outros locais preservam posições e não aparecem na cena ativa. Não há sincronização entre aparelhos separados no modo Vercel local-first.

### v0.5.0 — mesa, personagens e projeção
- Biblioteca com busca e categorias, criação de vários mapas personalizados, modo de preparação sem deslocar o grupo e viagem direta com reunião dos jogadores.
- Clique no personagem e depois no destino; seleção é limpa após mover. Retratos originais e upload de imagem para fichas de jogadores, NPCs e monstros.
- NPCs importantes conhecidos marcados com estrela, inclusive na entrada do cenário onde estão.
- Grade com contorno escuro e linha clara, contraste ajustável. Zoom de 1× a 4× com roda do mouse ou controles; botão direito ou Shift + arrastar desloca o mapa.
- Quando o grupo se divide, a projeção mostra os cenários ocupados lado a lado, com zoom independente. O rastreamento físico por câmera continua experimental e deve ser usado com projeção única e enquadramento de 100%.

## v0.6.0 — Bestiário e exploração
- **Bestiário:** 22 retratos originais. Busque por nome/função, escolha uma criatura, ajuste PV, tipo e visibilidade, clique em hexágonos livres para inserir instâncias. Finalize com "Concluir inserção". PV e níveis são sugestões editáveis, não fichas de um sistema específico.
- **Pets:** crie ou edite um personagem, selecione Pet / companheiro e escolha o tutor. O pet tenta ficar adjacente ao tutor, respeitando barreiras e acompanhando transições individuais.
- **Fog:** à noite/subsolo, a projeção mostra somente a união das visões atuais dos jogadores; paredes marcadas bloqueiam visão. Áreas já exploradas não ficam visíveis fora do alcance. Dias continuam sem fog. As barreiras pré-marcadas são aproximações editáveis no modo Barreira.
- **Novos cenários:** acampamento dos goblins, Santuário Elemental e quatro serviços em Aurélia (forja, catedral, mercado e guilda). As quatro entradas são individuais. No santuário, os quadrantes de fogo/gelo/terra/tempestade têm efeitos de PV, deslocamento e visão, controlados pelo mestre. O hub central é neutro. 

## v0.7.0 — Os Desaparecidos de Valdória
No painel do mestre, use **+ Ficha RPG** para cadastrar um personagem ou selecione um jogador existente e clique em **Montar ficha**. A ficha valida 7 pontos (0–3), 3 perícias, 2 talentos, classes, armas e magias básicas. Em **Rolar / agir** faça testes com chance calculada, ataques, magias, rolagens livres D20/D6, obtenção de equipamentos, evolução por marco e sorteio de pet. Os valores são sorteados com Web Crypto; o dado poligonal tem animação de colisão, não um simulador rígido de física. O mestre avança a rodada pelo botão Novo turno: ações, recargas e condições suportadas são atualizadas. Efeitos narrativos e áreas de algumas magias são arbitrados pelo mestre.
Na aba **Aventura**, inicie a one-shot para preparar sete capítulos separados dos mapas originais. Dois mapas inéditos: estrada da emboscada e arena da Coroa de Cinzas. Os demais reutilizam o atlas existente com NPCs e encontros próprios. O mestre decide quando viajar, revelar pistas, subir níveis e ativar chefes. A aventura utiliza a quantidade de jogadores para calibrar alguns encontros; valide o balanceamento na mesa. A gravação permanece no navegador no modo Vercel.

## Mesa online (v0.8.0)
Na Vercel, a tela de história (/guide.html) permite criar uma conta com e-mail ou apelido e senha, sem confirmação de e-mail. A conta do mestre é provisionada separadamente no banco. Na primeira entrada do mestre, a campanha IndexedDB é migrada para o Supabase; a mesa passa a ser compartilhada e as alterações são sincronizadas por polling. O mestre pode vincular fichas antigas às contas dos jogadores. O endpoint Edge valida a sessão, a titularidade da ficha e os movimentos e usa revisão CAS para evitar sobrescrever uma edição simultânea. O servidor Node local continua servindo a versão de desenvolvimento sem o backend em nuvem.

## Entrada e ficha do jogador (0.8.1)

- `/`: guia de história e regras, acesso à conta.
- `/player`: área do jogador; criação e consulta da ficha completa, retrato opcional (até 3 MB), estado da sessão.
- `/table`: mesa ativa, entrando com o personagem vinculado à conta.
- `/master`: painel de administração.

Antes do primeiro acesso do mestre, fichas são salvas no banco em `pending_characters` e incorporadas na abertura inicial da mesa, sem recriar os personagens. A criação e os retratos são independentes da abertura da sessão.

## Campanha preparada (0.9.0)

Na aba Aventura, **Preparar e iniciar aventura** cria 12 cenas: estrada antes e após a emboscada, encruzilhada, vila, acampamento goblin, pântano, solar, cripta, ritual e três interiores. As passagens entre capítulos são distintas; o mestre pode abrir qualquer cena pelo painel, ou seguir os caminhos apresentados. Os interiores permitem viagem individual. O grupo pode negociar, investigar, recuar e contornar encontros opcionais.

A campanha usa a quantidade de jogadores presentes na preparação (1–8 para balanceamento). Encontros de nível 1 têm inimigos mais frágeis e menos ações inimigas para grupos menores; chefes têm PV escalados, defesa e dano por nível. As criaturas do bestiário possuem defesa, ataque, dano, alcance e uma habilidade especial de recarga de três rodadas completas, acionável pelo mestre na janela Rolar / agir. Os valores são um ponto de partida para playtest, e não simulam todos os estilos de personagem. O mestre decide marcos de nível, descanso e consequências narrativas.

Campanhas já iniciadas possuem opção **Adicionar novas cenas e rotas**, sem recriar personagens ou restaurar vida dos inimigos. Retratos personalizados permanecem intactos.

## Fichas especializadas (0.9.1)

29 perícias (22 comuns, 7 exclusivas) e 29 talentos (15 comuns, 14 exclusivos). Cada personagem escolhe 3 perícias e 2 talentos no total, sem bônus extras pela classe. Requisitos por atributo, classe, perícia, arma e acesso à magia são validados no navegador e no servidor ao criar ficha. Apenas um talento de repetição, preparo ofensivo, proteção ou reserva de mana por personagem. Fichas salvas continuam existindo; ao editar, as novas regras são aplicadas. A rolagem de repetição exige um teste falho compatível e nunca repete duas vezes o mesmo teste. Limites por cena e encontro persistem ao trocar de mapa.

### v0.9.2 — Trilha sonora da mesa
Cinco temas instrumentais originais integrados ao painel do mestre: exploração, cidade, suspense, combate e chefão. O seletor acima do mapa muda a música para todos os jogadores, independentemente do estado de combate. Automático usa o cenário e o modo atual; Sem música silencia a mesa. O volume é compartilhado e as faixas repetem. Cada dispositivo deve clicar em **Ativar música** uma vez (restrição de reprodução dos navegadores) e pode silenciar o próprio aparelho. O mestre pode ouvir opcionalmente no painel. As escolhas manuais são preservadas nas mudanças de cenário, e jogadores que chegam depois retomam a posição aproximada no ciclo. Não é sincronia de áudio em tempo real com precisão de amostras.

### v0.9.3 — Controle de música contínua
Ajustes → Atmosfera → Trilha sonora da mesa (ou botão Música acima do mapa). Escolha uma faixa para tocar imediatamente, o tema se repete até Pausar ou Parar; Tocar retoma da posição pausada, ou reinicia se parada. Os comandos e o volume são compartilhados pela mesa, inclusive quando os personagens estão em cenários distintos. O áudio local pode ser silenciado individualmente.

### v0.9.4 — Campanha pronta em 16 mapas
Aba Aventura: quatro grupos (chegada, interiores, pistas alternativas, dungeons e conclusão), 12 mapas de aventura e quatro interiores. Inclui Ponte do Rio Véu, Cemitério das Lanternas com arte original, Galerias do Mausoléu (dungeon alternativa ao porão) e interior da guilda. Roteiro recomendado: estrada → emboscada → encruzilhada → vila → solar/porão **ou** cemitério/mausoléu → câmara ritual. Goblins, brejo, ponte e interiores são expansões opcionais; não é necessário percorrer os 16 mapas em uma one-shot. Os encontros novos começam ocultos, com vida e quantidade ajustadas ao grupo. O mestre revela os inimigos comuns com Iniciar combate, separadamente do chefe, ou revela/oculta individualmente no elenco da aventura. O fog ainda respeita a visão e paredes. A atualização de campanha existente conserva vida, jogadores, eventos disparados e progresso; não substitui encontros já iniciados.

### v0.9.5 — Biblioteca da one-shot e atmosfera
- Painel esquerdo mais largo em notebooks e desktops; uma única rolagem para a biblioteca.
- Atalho "Mapas da one-shot" com os 16 capítulos em quatro etapas e busca sem distinção de acentos. Os capítulos ainda não preparados ficam visíveis até iniciar a campanha.
- Efeitos por cenário: água, aves, pequenos animais, fumaça, partículas, névoa ambiente e brilho do altar. Os efeitos são decorativos e continuam abaixo da névoa de exploração.

### v0.9.6 — Dados com ricochetes variados
- D6 e D20 com trajetórias reproduzíveis pela semente, de 3 a 5 impactos, repouso na face sorteada ainda durante a desaceleração.
- Clique no dado na bandeja ou no botão do tipo de dado. Rolagens do mestre anônimas por padrão, com opção de rolagem secreta local ou em nome de um personagem.
