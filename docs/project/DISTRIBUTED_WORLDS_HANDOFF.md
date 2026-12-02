# Continuidade e recuperação — SpatialSeed P4A/P2P-02

Data de início: 2026-12-02. Objetivo: composição de mundos completos por linguagem e simulação modular local/distribuída. Leia primeiro `AGENTS.md`, `docs/project/DISTRIBUTED_WORLDS.md` e este arquivo. Use `git log -5 --oneline`, `git status --short`, `git remote -v`, `bash tools/seedctl context`, `bash tools/seedctl roadmap check`. Não use um HEAD lembrado como verdade atual. A base fixada do pacote é `e1f27f1dcac2689de9c1168964721514267e9d12` (0.2.0 R12/P3 PWA). A R12 permanece no commit `ed52066b450c51b7a1ce40e9fd8b536d92a77d9c` e na tag `gamebras-j2.1b-r12`. A main e o site não devem ser alterados nesta etapa.

## Arquivos e execução

`apps/distributed-lab-p4a/index.html`: interface P2P-01 adaptada, versão de rede P2P-02. `AgentPolicy.mjs`: validação e observação; `PolicyWorker.mjs`: adaptador para o Worker/Controller existentes. `test-policy.mjs`: invariantes puros. `test-ses.mjs`: teste do kernel e SES vendorizado. Sem bibliotecas externas novas. O código novo é um laboratório no mesmo repositório; ainda não está conectado ao documento ou GameRuntime 3D.

Instalador cria checkout independente em `$HOME/spatialseed-p4a-<timestamp>/candidato`, branch `experiment/distributed-worlds-p4a`; usa o mesmo commit-base, audita e testa, cria commit local se todos os gates passarem. Relatório em Downloads e patch de recuperação incremental na pasta do candidato (fora do repositório). A base deve estar disponível para reaplicar o patch. Nenhum push, merge, reset ou exclusão. Se a main remota divergir, interromper e revisar o novo HEAD; não forçar a base antiga. Se falhar, manter diretório e logs, não repetir aplicação às cegas.

```bash
# Execute no checkout candidato indicado no relatório.
python -m http.server 8932 --bind 127.0.0.1
# Em outra sessão Termux:
termux-open-url 'http://127.0.0.1:8932/apps/distributed-lab-p4a/?client=A'
termux-open-url 'http://127.0.0.1:8932/apps/distributed-lab-p4a/?client=B'
```

Se a porta estiver ocupada, selecione outra livre e use a mesma porta nas duas URLs. Abra abas distintas (ou navegadores diferentes). Aplique convite A, resposta B, resposta em A. Teste chat e movimento original. Com Auto desligado, no cliente A clique Calcular proposta e Aplicar passo; B deve mostrar o movimento. Faça o mesmo em B. Altere a posição em B antes de aplicar uma proposta de A; a proposta deve ficar obsoleta. Teste `return {dx:2,dy:0};` (rejeição). Envie texto semelhante a código no chat; não deve ser executado. Teste `return {dx:0,dy:0};` sem mutação. Repita com dois celulares quando possível. Registre dispositivo, rede, resultado de cada teste, rota ICE e RTT, sem compartilhar SDP ou credenciais. Se o navegador suspender aba em segundo plano, retorne a ela; não alegar simulação contínua.

## Recuperação e integração futura

O diretório experimental é descartável após preservar relatório, commit e patch. A recuperação não exige desfazer main. Para reproduzir, use clone isolado da base registrada e aplique o patch com `git am` após verificar SHA-256 e cabeçalho; nunca aplique sobre árvore suja. Se ainda não houver patch, pacote original e relatório reproduzem o incremento. Não se deve afirmar commit remoto ou aprovação visual só pela existência do patch. Após os gates, atualizar o status oficial em docs e roadmap usando o workflow existente (não editar projeções para esconder divergência). Próximo passo concreto: auditar o caminho real `SpatialPlanCommitService` → reducer → persistência, contratos de `parentId`, grupos e instâncias, e testes de regressão; planejar P4B com referências simbólicas e uma transação. Não introduzir um segundo grafo de cena nem um novo interpretador. Antes de uma promoção: regressões do editor, Gamebras R12/P3 e PWA; autorização explícita para push.

## Referências estáveis

Editor publicado: https://rogerioduarte.org/spatialseed-integrado/apps/web/ ; Gamebras: https://rogerioduarte.org/spatialseed-integrado/apps/gamebras-s147/?avatar=universal&domains185=0&room=demo:estacao . O laboratório desta etapa não foi publicado. Estado observado em conversa: usuário relatou teste P2P-01; critérios detalhados e testes móveis do P4A permanecem pendentes. O relatório gerado no Termux é a fonte de verdade para o estado do candidato, testes e commit.

## Atualização P4B1 (02/12/2026)

Base exata `c71705d69590ec50bb30263aab515ad263eebd3d`; build experimental `0.2.1 / 20261202-p4b1-peer-r1`. Leia seção 9 do documento principal. Candidato isolado com `git apply --check`, gates e commit local. O relatório do instalador indica o caminho, HEAD e testes reais; se algum falhar, não criar commit. O pacote fonte omitiu vendor e mídias, então o teste integral no checkout real é obrigatório. O teste `tools/test_distributed_p4b_contract.mjs` verifica compilação e transformações com fixture de registro e envelope; `tools/test_distributed_p4b.mjs` usa SES, registro de geometria, Sandbox, reducer, serializer e validator reais, incluindo projeção de instâncias após salvar. O instalador lê importmap para Three.js local. Os marcos canônicos existentes M0–M8 não são alterados; P4B1 é uma fatia experimental, não aceitação humana.

URLs: `http://127.0.0.1:8933/apps/gamebras-s147/?room=demo:estacao&avatar=universal&domains185=0&p2p=1&client=A` e a mesma com `client=B`. Abra dois navegadores/abas; clique P2P, gere convite A, importe e responda B, importe resposta e conclua A, volte ao jogo. Mova A e veja B; repita ao contrário; envie chat e teste desconexão. Para comparar a versão normal remova `p2p` e `client`. Não envie SDP em relatórios.

Autoria: abrir `http://127.0.0.1:8933/apps/web/?project=new`, console SpatialSeed. Executar em uma linha `program const g=spatial.group({name:"Sala",position:[3,0,0]}); spatial.create("box",{parent:g,position:[0,-0.1,0],scale:[5,0.2,4],collisionMode:"solid"}); spatial.create("box",{parent:g,position:[0,0.05,1],collisionMode:"sensor"});` e `plan commit`. Verificar filhos, mover grupo, salvar e reabrir. Em caso de dúvida consultar ajuda do console. O modo P2P não autoriza mutações do documento por rede.

Recuperação: preservar ZIP, relatório, patch e bundle incremental. Bundle exige o commit P4A local; este não está em main, por isso manter também o bundle P4A e sua base. Nenhum push automático. Próximos: testar navegadores, corrigir eventuais falhas; autoria P4B2 (domínios/semântica/instâncias), controle de agentes 3D via SES, autoridade compartilhada e transporte independente; manter PWA Gamebras adiada.

### P4B2 — retomada da linguagem

Base: P4B1 `ac10d048579b26f4e63cd43a60b0d9f1b149a777`. Build experimental `20261202-p4b2-language-r1` (0.2.2). WebRTC suspenso por decisão do usuário; presença 3D observada inicialmente em duas abas, handshake posterior não diagnosticado. Não reabrir investigação de rede sem solicitação. Foco atual: autoria de mundos. Instalação isolada, sem push. Consultório em `examples/procedures/consultorio-p4b2.ss`; abrir script no console, executar, `plan status`, `plan commit` separadamente. Verificar piso, paredes, abertura, mesa, mover grupo, salvar/reabrir. Consultar `runtime query scene.context.inspect {"scope":"roots","expandDescendants":true,"fields":["identity","hierarchy","semantic"],"limit":100}`. Teste de fixture `node tools/test_room_language_p4b2.mjs`; teste integral em `tools/test_distributed_p4b.mjs` com loader Three.js e SES locais. Próximo: contrato de domínios persistentes, contenção geométrica e portais; depois componentes funcionais e GameRuntime. Registrar resultado humano antes de promover à main.
