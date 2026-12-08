# SpatialSeed — linguagem pública de autoria (P4B3, 0.2.3 experimental)

## Escopo e estado
Esta especificação é um contrato operacional parcial da autoria espacial, não de fases jogáveis. Base humana validada: P4B2 `83cb0edf490d7370323bbd23506e4212d55de282`, 28 gates; o autor confirmou a criação visual de cômodo. P4B3 acrescenta domínios volumétricos, consulta de contenção e kit de autoria. A aprovação humana do novo incremento depende de execução local. A especificação de rede permanece em `../project/DISTRIBUTED_WORLDS.md`; WebRTC foi suspenso após observação inicial de presença 3D e falha de handshake não diagnosticada. Não atribuir causa sem evidência.

## Modelo
Entidade possui identidade persistente, representação geométrica opcional, transformação e relações. Um grupo fornece o referencial dos filhos. Um domínio é um grupo com um par de vetores locais `min` e `max`, cada componente numérico finito, |x| <= 1e9, min < max em cada eixo. O volume é a caixa fechada no referencial local; não é malha nem colisor. Para ponto global p, calcular q = inverse(T_world) p. Contenção é min_i - 1e-9 <= q_i <= max_i + 1e-9. As matrizes são as do kernel afim existente; transformações numericamente singulares são recusadas. Hierarquia não implica contenção e contenção não implica parentesco. Consultar origem de uma entidade, não seu volume físico. Domínios podem sobrepor-se e aninhar-se; não há transferência automática de referencial.

O documento canônico usa instâncias/definições. `domain` é preservado na definição de assembly, incorporado à assinatura e projetado para grupos-raiz e ocorrências. Uma cópia por referência compartilha a definição, não a posição. Identificadores de descendentes podem mudar para IDs de ocorrência durante compactação; reconsulte antes de referenciar. Não persistir handles do programa nem supor que nomes são identificadores exclusivos. Ungroup elimina o próprio grupo/domínio; não transfere o volume aos filhos. Não editar o JSON autoritativo diretamente.

## Execução
Arquivo `.ss`: texto iniciado por `program`, seguido por JavaScript síncrono. `program` é prefixo CLI, não JavaScript. Carregue pelo console (Abrir script); execute, inspecione `plan status`, confirme `plan commit` separadamente. `plan discard` abandona. A revisão deve continuar válida; se mudou, regenere o plano. O Worker SES oferece capabilities explícitas, sem rede/DOM/filesystem. Limite de fonte 100000 caracteres; orçamento de comandos depende da sessão (editor regular até 10000). Não usar loops ilimitados, await ou fetch. Criação, mapas, distribuição e câmera são planos separados. Handles só permitem referir grupos anteriores no mesmo plano; pai existente deve ser grupo ordinário, não ocorrência compactada/assembly. O commit de criação é atômico; repetir a execução acrescenta objetos, não atualiza os antigos.

## API de construção espacial
- `spatial.geometries`: lista autorizada. `runtime query geometry.catalog {}`: parâmetros reais de cada provider. `calc spatial.geometries` se a capability estiver disponível.
- `spatial.create(type, options)`: descritor de geometria conforme catálogo (ex.: box usa `size:[w,h,d]`); opções gerais: `name`, `position:[x,y,z]`, `rotation:[x,y,z,w]` quaternion, `scale:[sx,sy,sz]` positiva, `color` hexadecimal, `parent`, `collisionMode` (`solid`, `sensor`, `none`), `semantic:{role,tags}`, `placement` (apenas sem pai), `materialMaps` quando autorizado. Tags e papel usam tokens minúsculos `[a-z][a-z0-9._-]{0,63}`; até 16 entradas de tags, deduplicadas e ordenadas após normalização. Não passar `domain` a create.
- `spatial.group({name,parent,position,rotation,scale,domain?})`: grupo sem geometria; `domain` opcional com limites explícitos. Preferir `spatial.domain` para novos volumes. Retorna handle.
- `spatial.domain({name,parent,position,rotation,scale,bounds:{min,max}})`: açúcar sintático para grupo com volume. Não cria paredes.
- `spatial.room({name,parent,position,rotation,scale,size:[width,height,depth],thickness,door,wallColor,floorColor})`: domínio com min `[-w/2,0,-d/2]`, max `[w/2,h,d/2]`; eixo Y vertical, piso em y=0, paredes externas ao volume, abertura centrada na frente +Z. `door:false` ou `{width,height}`. Sem teto nem porta móvel. Emite 6 intenções sem abertura, 8 com abertura, incluindo grupo. Dimensões e espessura finitas entre 0.001 e 10000; abertura exige laterais e verga >= 0.001. Interior e paredes são distintos.
- `spatial.stats()`: contagem e geometrias. `spatial.map` e `spatial.scatter` dependem de permissões, consulte documentação P3 e contratos dinâmicos; exigem IDs existentes. Não misturar famílias de operações em um plano.

## Consultas públicas
`runtime query scene.context.contracts {"prefix":"scene.","limit":100}` fornece registro de contratos; `runtime query geometry.catalog {}` fornece catálogo. A lista de comandos públicos não significa que todos sejam autorizados dentro de um programa. `runtime query scene.context.inspect {"scope":"roots","expandDescendants":true,"fields":["identity","hierarchy","transform","geometry","semantic","domain"],"limit":100}`. Campos: identity, transform, geometry, appearance, hierarchy, semantic, domain. Escopos roots, selection, ids; filtros kind/name; offset/nextOffset, expectedRevision. Até 200 resultados, 10000 visitas, 64 KiB. Reconsulte se a revisão mudou. `scene.context.diff` compara exatamente IDs observados.

`runtime query scene.domain.contains {"domainId":"ID_REAL","point":[0,1,0]}` ou substitua `point` por `entityId` (origem mundial). Retorna `revision,domainId,entityId,point,local,inside,mode`. `expectedRevision` opcional. Sem varredura da cena e sem mutação. Erros para ID inexistente, volume inválido, ponto não finito ou revisão obsoleta. Não é teste de colisão ou ocupação física total.

## Limites explícitos / roadmap de autoria
P4B3 implementa volumes e contenção por ponto/origem; não implementa lista de ocupantes, proximidade global, portal funcional, instância criada por comando de procedimento ou mudança automática de escala. Instâncias existentes preservam domínios no roundtrip. P5A: expor GameRuntime e InteractionRuntime por contratos de personagens, câmera de jogo, áudio, eventos, ações, condições, estados, diálogo e objetivos; manter sessão separada do documento. P5B: contrato de stage, spawn, progressão, checkpoints, campanha e transições, teste de reconstrução da Estação R12 pela linguagem. Não usar `spatial.stage`, `spatial.character`, `spatial.portal`, `spatial.asset` ou `spatial.on` como se existissem. Criar schema de stage quando houver implementação real. Multiplayer, autoridade distribuída e sincronização P6 permanecem em suspensão; preservar interfaces existentes.

Referências de detalhe: `../project/MANUAL_PROCEDIMENTOS_P2.md`, `../project/PROCEDURAL_LLM_P3.md`, `LANGUAGE_API.json`, `AUTHORING_GUIDE.md`, `AGENT_AUTHORING.md`, `../../examples/procedures/ubs-p4b3.ss` e código dos providers.

## Sistemas dinâmicos experimentais — P4C (CLI headless)

A extensão `system.define` está disponível na bancada visual e no CLI dedicado
`tools/system_cli.mjs`, mediante capability explícita, no mesmo WorkerKernel e
SES. Ela emite uma intenção portátil revisável; a definição não executa o modelo
nem concede acesso ao host. A execução do plano utiliza `DynamicSystem`,
`SimulationSessionState` (mesma classe exportada como `GameSessionState`),
`TemporalRuntime`, `TemporalExecutionController`, `IncrementalPropertyGraph` e
`InteractionRuntime`. Leia [DYNAMIC_SYSTEMS.md](DYNAMIC_SYSTEMS.md) para o contrato,
limites, exemplos e proveniência do módulo de diabetes. O formato `.ss` e o
prefixo `program` permanecem. Não misturar planos espaciais com `system.define`;
a integração com o documento/editor, personagem geométrico, estágio e projeções
é uma etapa posterior. A versão/build web permanece P4B3; a disponibilidade do
CLI é identificada pelo contrato e pelo commit P4C local.

## P4C — bancada visual e documento único
No editor, botão **Sistemas** abre `apps/web/systems/` em nova aba. Escolha um exemplo ou carregue .ss, prepare pelo Worker SES existente, revise o plano e inicie explicitamente. Avance passos, emita eventos ou execute roteiro JSON; observe o estado, derivadas e curva numérica amostrada. A sessão é independente do documento 3D, sem associação geométrica ou campanha. Não confundir curva de estado interno com observações clínicas registradas. O botão **Exportar capacidades** baixa um Markdown autocontido com contratos, exemplos e evolução; não exporta projetos ou dados do usuário. O CLI anterior continua compatível. A versão web pública continua inalterada.

### Observação planar de sistemas dinâmicos
A bancada visual projeta dois campos numéricos da mesma entidade em eixos
ortogonais, com histórico limitado; não é uma instrução adicional de autoria
nem vinculação a uma geometria. Exemplo `examples/systems/wilson.ss` usa a
API `system.define` já existente. Consulte `DYNAMIC_SYSTEMS.md` para equações,
controle do campo, limites e testes. A simulação pode rodar sem gráfico.

## P5A — atualização de integração (prevalece sobre limitações históricas)

Consulte `INTERACTIVE_STAGES.md`: pacote `.stage.json` prepara geometria e sistema
em fluxos SES separados, mas executa o modelo no modo jogo nativo com spawn,
controles por eventos, rastros 3D, lâmpadas, ponteiros e medidores. A interface
chama os contratos `stage.*`, sem nova física. Persistência dos vínculos no projeto,
entradas analógicas, seleção de biblioteca e campanha ainda não implementadas.
O estado do personagem e a simulação permanecem independentes; o avatar padrão
é carregado pelo caminho nativo. A validação visual no dispositivo é pendente.

### Extensão experimental P5B-1

`system.define` admite slots `inputs` tipados, reservados ao host; `spatialseed.stage-presentation/1` admite controle direto, bindings, câmera relativa e SVG derivado das malhas. Leia o contrato exato em `INTERACTIVE_STAGES.md`; esses campos são opcionais, não disponíveis no P5A publicado. Nenhum novo acesso a DOM, Three, rede ou execução arbitrária foi concedido ao SES.
