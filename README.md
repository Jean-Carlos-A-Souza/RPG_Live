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
