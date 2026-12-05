# SpatialSeed — sistemas dinâmicos declarativos (P4C / primeiro marco headless)

## Contrato e execução

`system.define(model)` é capability do CLI dedicado e da bancada visual separada, não do console espacial. Emite
um plano com uma única intenção `system.define`; não executa o sistema no SES.
O SES é executado em subprocesso limitado por timeout (10 s) e heap V8 de 128 MiB; o host recebe
somente dados clonáveis. O CLI não fornece rede, filesystem, DOM ou geometry à
fonte. `prepare` valida e cria um novo arquivo de plano (recusa sobrescrita);
`run` valida novamente e cria uma sessão independente, sem Three.js, renderer,
corpo físico, DOM ou relógio de parede. Não altera o documento SpatialSeed.

```
node tools/system_cli.mjs prepare examples/systems/population.ss /tmp/pop-plan.json
node tools/system_cli.mjs run /tmp/pop-plan.json examples/systems/population-scenario.json
```

O formato tem prefixo `program`, JavaScript síncrono no SES e um modelo com
`version:"spatialseed.system/1"`, `id`, `timeUnit` (`second`, `minute`, `step`),
`entities`, `derived?`, `operators?`, `events?`, `relations?`. A unidade é um
rótulo sem conversão automática. Cada passo é uma transição discreta de duração
1 na unidade declarada; o operador fornece a equação de diferenças. Não há
solver de EDO contínua ou adaptação de passo. Um exemplo de Euler explícito
está em `population.ss`.

- Entidade: `{id,name?,kind?:"entity"|"character",state:{field:scalar}}`.
  Campo escalar é número finito, texto, booleano ou null; a escrita conserva o
  tipo inicial. `character` é identificação sem corpo, posição ou controlador.
  IDs de entidades e campos são tokens ASCII `^[A-Za-z][A-Za-z0-9_-]{0,63}$`;
  `constructor`, `prototype` e `__proto__` são proibidos. Nomes não são IDs.
- Derivada: `{entity,field,expr}`. Referências a campos existentes ou derivadas
  anteriores. Recalcula pelo grafo incremental; sem dependência circular.
- Operador: `{id,entity,when?:expr,set:{field:expr}}`. Avaliado uma vez por passo.
  Todos os operadores observam o estado antes do passo. Escritores temporais
  duplicados para o mesmo campo são recusados; não há ordem implícita de escrita.
- Evento: `{id,entity,rules:[{when?:expr,set:{field:expr}}]}`. IDs minúsculos
  separados por ponto/hífen; `InteractionRuntime` escolhe o binding por evento.
  A primeira regra verdadeira é executada; nenhuma regra = sem alteração.
  As expressões de uma regra observam o estado anterior. Evento não avança
  implicitamente o relógio; faça passos explícitos após o evento. Não há
  propagação recursiva de eventos ou ações arbitrárias do host.
- Relação: `{from,to,type}` com IDs existentes. Descritor persistido no plano,
  sem comportamento automático. Não implica contenção ou transformação.
- Expressões: literais escalares ou arrays `[op,...args]`. `['get','field']`
  referencia o campo da própria entidade, `['get','id.field']` outra entidade.
  `add,mul,min,max` recebem 2–32 números; `sub,div` são binários; `round` unário; `eq,ne`
  igualdade estrita, `lt,lte,gt,gte` comparações numéricas (falso para não
  números); `and,or,not` booleanizam com curto-circuito, `if` avalia apenas o ramo
  escolhido, `concat` converte argumentos em texto. Não se aceitam strings de
  código, eval, callbacks, propriedades arbitrárias ou resultados não finitos.
  Validação estrutural na preparação; tipos/valores de resultados que dependem
  de estado são validados durante execução, antes de publicar mudanças.
- P5C-1 (candidato): novos operadores puros `sin(x)`, `cos(x)` (radianos),
  `atan2(y,x)` (radianos), `sqrt(x)` (x >= 0), `hypot(x,y)`, `abs(x)`,
  `floor(x)`, `ceil(x)`, `clamp(x,lo,hi)` (lo <= hi), `mod(x,m)` (m > 0,
  resto não negativo, normalizado para +0), `lerp(a,b,t)` (interpolação linear,
  aceita extrapolação), `hash1d(seed,index)` (uint32, resultado em [0,1),
  algoritmo inteiro fixo no avaliador, sem RNG ambiente). Todos exigem argumentos
  numéricos finitos e rejeitam resultado não finito. `add` e `mul` com mais de dois
  argumentos avaliam na ordem da esquerda para a direita; `min/max` são limitados
  a 32 argumentos. As operações existentes com dois argumentos são preservadas.
  Não há alteração de schema ou limites de AST. Funções transcendentais seguem
  Math do ECMAScript, sem promessa de igualdade bit a bit entre plataformas.
  Reutilize derivadas nomeadas e `get` para compartilhar expressões entre entidades;
  isso não acrescenta funções arbitrárias, arrays de estado ou callbacks ao modelo.
  Exemplo: `['add', ['mul', 0.7, ['sin', ['get','phase']]], ['mul', 0.3,
  ['sin', ['mul', 2, ['get','phase']]]]]` representa uma composição harmônica.
  A mesma expressão é aplicável a trajetórias e sinais; não implementa render
  acústico nem amostragem em frequência de áudio. Fixtures de autoria permanecem opcionais.
- Roteiro JSON: lista de `{event:"id"}` ou `{steps:n}`. Até 1000 entradas,
  10000 passos totais. `run` escreve o snapshot final em stdout; não há retomada
  a partir desse snapshot nesta versão. O plano inicial é persistível em JSON.

A implementação usa a mesma classe de estado do GameRuntime, com atualização
em lote validada antes da publicação. O grafo incremental mantém o índice de
campos escalares para observação e derivação. Não é um segundo estado persistente;
ambos são atualizados no mesmo commit de passo/evento. O runtime temporal
permanece a autoridade de avaliação; o contrato de expressões não é um segundo
interpretador de scripts JavaScript. O CLI não lê comandos do shell dentro de
scripts. Limites: 100000 caracteres de fonte, 256 entidades, 256 campos por
entidade, 512 derivadas/operadores/eventos, 4096 relações, 100 regras por evento,
24 níveis e 4096 nós por expressão; orçamento global 50000 nós de modelo.

## Exemplo diabetes: proveniência e equivalência

`diabetes-pbl.ss` contém os estados iniciais, equações de evolução, regras e
durações de ações extraídos de `modules/diabetes/aventura_diabetes.json` do
Gamebras, branch `feat/diabetes-pbl-v6.4.1`, HEAD
`82299540e8617ef0380c4a339fe08c9a5965bb3c`. Fonte recuperada do HTML offline
`gamebras-diabetes-offline.html`, SHA256
`2cf3bdcdd76d025f85c833f5b74275f230a8eb12f81bf06fd7b2d11115ebe861`.
O script converte as expressões e regras originais em primitivas genéricas;
observações são campos escalares com presença explícita, pontuação positiva é
atribuída uma vez por ação, desfecho e classificação são campos de estado.
O adaptador fica no exemplo, nunca na engine. Não se importa a antiga engine.
O seletor `snapshot.caseId` escolhe um caso por sessão (default `hypo`).

```
node tools/system_cli.mjs prepare examples/systems/diabetes-pbl.ss /tmp/diabetes-plan.json examples/systems/diabetes-hypo-context.json
node tools/system_cli.mjs run /tmp/diabetes-plan.json examples/systems/diabetes-hypo-scenario.json
node tools/test_p4c_dynamic.mjs --ses
```

Os 16 testes clínicos originais foram reexecutados no material de referência.
`diabetes-oracle.json` contém as saídas do runtime original após cada ação e
seu avanço de tempo, nas oito rotas adequadas e três rotas adicionais de erro/
atraso (81 comparações). O teste novo compara estado fisiológico, observações
realizadas, duração, pontuação, feedback, classificação e desfecho; não compara
UI, logs completos, traçado dos grafos, histórico, aula, facilitação, animação,
multiplayer, equipe ou localização. A lógica de regras é equivalente às rotas
exercitadas, não prova equivalência universal das 50 ações. O modelo permanece
uma aproximação educacional, não ferramenta de decisão clínica. Não altera nem
atualiza os critérios médicos originais. Os testes originais exigem revisão
clínica humana independente antes de uso educacional real.

## Limites e continuidade

Integração de `system.define` ao console espacial e persistência do modelo no
projeto, associação de entidades abstratas a ocorrências geométricas, portas,
portais, ocupação, projeções 2D/3D, prontuário e facilitadora, execução conjunta
dos oito pacientes no relógio compartilhado, campanha e progressão ainda não
implementados. O complexo hospitalar deve permanecer caso de aceitação de
integração. Não criar outro motor de jogo ou subsistema clínico especializado.
Benchmark antes/depois deve usar a mesma carga existente; o sistema novo recebe
baseline próprio (sem atribuir speedup a uma API que antes não existia).

## P4C — bancada visual e documento único
No editor, botão **Sistemas** abre `apps/web/systems/` em nova aba. Escolha um exemplo ou carregue .ss, prepare pelo Worker SES existente, revise o plano e inicie explicitamente. Avance passos, emita eventos ou execute roteiro JSON; observe o estado, derivadas e curva numérica amostrada. A sessão é independente do documento 3D, sem associação geométrica ou campanha. Não confundir curva de estado interno com observações clínicas registradas. O botão **Exportar capacidades** baixa um Markdown autocontido com contratos, exemplos e evolução; não exporta projetos ou dados do usuário. O CLI anterior continua compatível. A versão web pública continua inalterada.

## Projeções dinâmicas e experimento de Wilson (P4C)

O exemplo `examples/systems/wilson.ss` descreve três partículas abstratas em um
campo magnético uniforme, no plano x-z. `system.define` permanece inalterado.
Cada passo usa uma rotação Cayley/Boris do vetor velocidade; a posição avança
pela média da velocidade anterior e da rotacionada, com perda fenomenológica
por fator multiplicativo. A trajetória para ao sair do círculo ou ao cair
abaixo do limiar de velocidade. A razão carga/massa relativa diferencia alfa,
elétron e pósitron; o campo é uma entidade independente. As unidades são
escaladas, dt=0,025 por passo, e não representam medidas calibradas.
O exemplo não modela produção estocástica, decaimento nuclear, interação
microscópica, supersaturação, condensação, difusão de gotículas, relatividade,
nem o detector real. Os rastros são histórico de posições calculadas.

No botão Sistemas, escolha Câmara de Wilson — dinâmica, prepare/revise e inicie.
Reproduza ou avance em passos; pause antes de emitir `field.increase`,
`field.decrease`, `field.reverse`, `field.off` ou `field.reset`. `field.reset`
redefine apenas o campo; Reiniciar sessão restaura todas as condições iniciais.
Contexto JSON opcional `{ "B": 0, "loss": false }` (campo entre -8 e 8,
sem amortecimento). O roteiro padrão avança 120 passos. A reprodução é apenas
um controle visual (passos explícitos), não usa o tempo de parede como física.

A projeção XY da bancada é genérica: selecione dois nomes de campos numéricos
na mesma entidade (inclusive derivadas). A escala é isotrópica, automática ou
centrada em zero com semiextensão manual; guia circular opcional é visual,
não limite físico. Até 32 trajetórias, 300 amostras e 512 campos registrados;
os traços mostram a janela recente. O exemplo tem preset x/z e semiextensão
1,35. Outros sistemas podem usar a projeção sem adotar física de partículas.
Não existe ainda vínculo automático entre essas posições e geometrias 3D do
projeto: o cenário estático do laboratório é um documento independente.

Teste: `node tools/test_wilson_dynamic.mjs --ses`; verifica conservação de
norma sem perda, rotação analítica discreta, sinais opostos, reversão do campo,
linha reta sem campo, dissipação e permanência dentro do círculo. Não é uma
validação experimental quantitativa da câmara física.

## P5A — atualização de integração (prevalece sobre limitações históricas)

Consulte `INTERACTIVE_STAGES.md`: pacote `.stage.json` prepara geometria e sistema
em fluxos SES separados, mas executa o modelo no modo jogo nativo com spawn,
controles por eventos, rastros 3D, lâmpadas, ponteiros e medidores. A interface
chama os contratos `stage.*`, sem nova física. Persistência dos vínculos no projeto,
entradas analógicas, seleção de biblioteca e campanha ainda não implementadas.
O estado do personagem e a simulação permanecem independentes; o avatar padrão
é carregado pelo caminho nativo. A validação visual no dispositivo é pendente.

### P5B-1: entradas tipadas (extensão aditiva)

`inputs:[{ref:'input.x',kind:'axis'},{ref:'input.fire',kind:'button'}]` reserva campos iniciais neutros de entidades (0/false), sem escritores temporais ou de eventos. `sampleInputs({'input.x':0.5,'input.fire':true})` valida todas as entradas como lote atômico; rejeita campos desconhecidos, derivados, fora da faixa ou ausentes. A amostra precede o passo discreto. O mesmo mecanismo permite replay por agente/CLI JavaScript ou o adaptador do GameRuntime. Consulte `INTERACTIVE_STAGES.md` para vínculos, câmera e SVG. A evolução continua independente da projeção. Não presumir suporte de `inputs` em P5A.
