# S1.86 — Estação Gravidade

Campanha experimental no **mesmo Gamebras/SpatialSeed S1.85**. Não é outro jogo ou laboratório HTML. Sem dependências externas adicionais, assets ou downloads de rede; textura metálica procedural CanvasTexture compartilhada. O avatar é o existente. Sem edição do repositório remoto.

## Jogar

URL da campanha: `http://127.0.0.1:8890/apps/gamebras-s147/?room=ms:0:0&scaleWindow=1&scaleExit=1&scene163=1&domains185=1&mission186=1`.

1. Abra a missão e leia as instruções. O par é criado em uma área plana livre, por consulta de colisores. Se não houver espaço, o painel informa; desloque-se e tente **Experimentos → Criar caixas (manual)**. Não remove nem altera objetos preexistentes. Se houver âncora órfã, remova-a pelos controles de Experimentos antes de criar.
2. Câmara A: entre pela face aberta, encolha com − até 10% da altura de entrada, aproxime-se do núcleo dourado junto ao piso. A régua fixa permite comparar as dimensões visuais. A coleta ocorre por interseção local do volume conservador do personagem e do núcleo, nunca por botão. Restaure o tamanho de entrada com + e caminhe para fora.
3. Câmara B: entre pela abertura e procure o núcleo turquesa junto à parede que se torna piso pela gravidade lateral. A coleta também é automática. Saia caminhando no tamanho de entrada.
4. Retorne à plataforma laranja entre as frentes das caixas. A vitória só ocorre no exterior, com os dois núcleos coletados e o personagem próximo à plataforma. O HUD exibe o progresso. A plataforma fica verde. Não há cronômetro de derrota.
5. Para repetir, recarregue a página; caso uma âncora tenha sido preservada no projeto, remova e recrie. A campanha é volátil (não há save de progresso).

Modo controle: `http://127.0.0.1:8890/apps/gamebras-s147/?room=ms:0:0&scaleWindow=1&scaleExit=1&scene163=1&domains185=0`. Sem criação automática nem HUD da missão.

## Arquitetura

`mission-s186.mjs`: estado e critérios da missão, seleção de posição e projeções decorativas. Os marcadores são projeções de dados da campanha, não objetos editáveis/documentos nativos. `texture-s186.mjs`: textura procedural compartilhada; segunda malha instanciada com material sem textura destaca os alvos. `native-s186.mjs`: âncora, relógios e avatar regional S185, apresentação e coleta em coordenadas locais. `contacts-s186.mjs`: correção discreta conservadora por eixos, consultando a geometria nativa com AABB do avatar; mantém paredes locais no controlador existente. `GameRuntime`: atualiza o mundo de colisões também durante delegação do avatar; consulta colisores sólidos para posicionamento e contatos. Não adiciona física às texturas. A câmera, o esqueleto, o documento e os controles continuam os nativos.

## Limitações explícitas

A S1.86 é campanha curta de demonstração, não a conclusão da convergência física. As câmaras não são corpos rígidos dinâmicos; não empurram objetos do cenário. A busca de posicionamento rejeita volume ocupado e exige piso plano sob cantos e estação; pode falhar em cenas apertadas. Contatos internos com o cenário exterior são discretos e conservadores, sem CCD ou reação dinâmica; não cobrem colisão avatar–peso, nem acoplamento entre simuladores. O colisor nativo do avatar e sua animação visual ainda precisam ser comparados no aparelho. A régua e altura informada ajudam a diagnosticar o relato de escala; não afirmam corrigir a discrepância de renderização. A saída ainda exige o tamanho de entrada. Recursão não faz parte desta missão. Dois relógios independentes na mesma thread, sem migração para solver comum. Texturas originais geradas pelo código, sem imagens externas.

## Verificação e reversão

Base exigida: S1.85 exata, verificada por SHA-256. Preflight sem escrita: `python instalar.py`; aplicação: `python instalar.py --apply`; reversão somente deste patch: `python instalar.py --rollback`. Backup no Git dir do worktree. Reversão recusa alterações posteriores. Não realiza commit/push. Testes locais executados: `node test-s186.mjs`, `node test-game.mjs`, `node test-avatar.mjs`, `node test-s184.mjs`, `node test-s185.mjs`. Adaptadores simulados, não checkout completo. `python test-ui-s186.py` também passou em Chromium com API simulada e flag de missão injetada (navegação HTTP bloqueada pelo ambiente). Gate Sandbox/CollisionWorld nativos será executado no Termux pelo instalador; jogo WebGL completo e interação Android não validados aqui. Teste de aceitação: concluir a missão de ponta a ponta com os controles reais, verificar tamanho contra a régua, passagem, contatos e câmeras.
