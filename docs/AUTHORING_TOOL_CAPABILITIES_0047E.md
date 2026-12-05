# Fachada canônica de ferramentas — incremento 0047e

## Objetivo

O SpatialSeed possuía capacidades de autoria em fontes diferentes: modos de
interação no estado editorial, ferramentas parametrizadas no
`EditToolRegistry`, operações expostas apenas por comandos e controles ligados
manualmente no HUD e nos painéis. O incremento 0047e estabelece uma porta
canônica sobre as duas primeiras fontes sem copiar seus algoritmos ou criar um
segundo estado.

A fachada é uma camada de compatibilidade transitória. Novas superfícies podem
consultá-la agora; as implementações existentes podem migrar por trás dela em
incrementos posteriores.

## Contrato público

`ToolCapabilityFacade` publica:

```text
list({ context, family, kind, includeUnavailable })
describe(toolId)
status({ toolId, context })
isAvailable(toolId, context)
activate(toolId, options, context)
execute(toolId, input, context)
finish(toolId, options, context)
cancel(toolId, options, context)
getParameters(toolId)
setParameters(toolId, patch)
subscribe(listener)
```

O runtime expõe a mesma porta por comandos e consultas:

```text
authoring.tools.list
authoring.tool.describe
authoring.tool.status
authoring.tool.parameters.get

authoring.tool.activate
authoring.tool.execute
authoring.tool.finish
authoring.tool.cancel
authoring.tool.parameters.set
```

Um descritor `spatial-seed-tool-capability-v1` contém identidade, nome,
família, tipo, lifecycle, contextos, parâmetros, apresentação, operações
suportadas e propriedades como preview, undo, repetição e uso procedural. Ele
é serializável e não contém handler, elemento DOM ou callback.

## Adapters iniciais

### `transform-modes`

Adapta o estado e os comandos existentes de interação:

| ID canônico | Modo atual | Contextos |
| --- | --- | --- |
| `interaction.navigate` | `navigate` | objeto, vértice, aresta, face |
| `selection.select` | `select` | objeto, vértice, aresta, face |
| `transform.translate` | `translate` | objeto, vértice, aresta, face |
| `transform.rotate` | `rotate` | objeto, vértice, aresta, face |
| `transform.scale` | `scale` | objeto, vértice, aresta, face |

Ativar um modo encaminha para `edit.context.tool.set`. Reativar o mesmo ID é
idempotente. A fachada não armazena qual modo está ativo: consulta sempre o
`EditContextController`. Modos suportam `activate`, mas não `execute`: ativar o
gizmo “Mover” não é equivalente a aplicar uma translação numérica.

### `edit-tool-registry`

Adapta as nove definições do registro existente. A definição ambígua
`path.sketch` é projetada como duas intenções explícitas:

| ID canônico | Implementação atual | Preset |
| --- | --- | --- |
| `draw.tube` | `path.sketch` | `mode: tube` |
| `draw.array` | `path.sketch` | `mode: array` |

Os parâmetros condicionados pelo outro modo não aparecem no descritor do
preset. Os dois IDs ainda usam o mesmo `ToolParameterStore`; logo, não existe
uma cópia das preferências. Trocar de preset enquanto o outro está ativo
cancela apenas o controller transitório e inicia o novo modo explicitamente.
Reativar o mesmo modo com parâmetros atualiza o `ToolParameterStore` e o
preview ativo sem alternar a ferramenta para inativa.
Configurar o preset inativo não troca a intenção ativa; o campo legado `mode`
só muda durante uma ativação explícita.

As demais definições conservam seus IDs:

```text
planar.sketch
path.tube
path.sweep
path.array
path.from-selection
mesh.extrude
mesh.inset
mesh.split
```

Operações de malha continuam produzindo exatamente um
`mesh.topology.apply`. O adapter apenas forma `operation` e `options`; o
`MeshEditController`, seu histórico interno e o commit editorial permanecem
autoritativos.

## Posse de estado

A fachada mantém somente o índice imutável de descritores e subscriptions para
invalidação. Uma mudança de parâmetro notifica os consumidores mesmo quando a
atividade da ferramenta não muda; eles consultam novamente a porta canônica.
Ela não mantém:

- documento ou seleção;
- ferramenta ativa;
- parâmetros lembrados;
- preview ou gesto;
- histórico ou transação;
- estado de HUD ou painel.

As autoridades continuam sendo `EditorState`, `EditContextController`,
`ToolLifecycleController`, `ToolParameterStore` e os controllers específicos.
Toda execução é encaminhada ao `CommandRegistry` existente. Um comando
canônico pode envolver um alias transitório, mas apenas o comando interno de
domínio produz a mutação e o item de undo.

## Console

O console passa a consumir a porta canônica:

```text
tool list
tool list face
tool show transform.translate
tool status
tool activate transform.translate
tool activate draw.tube radius=0.12 radialSegments=8
tool activate draw.array sourceMode=catalog geometryType=sphere spacingMode=world spacingWorld=0.5
tool get draw.array
tool set draw.array affineRotateZ=360*u affineScale=0.5+u
tool run mesh.extrude distance=2
tool cancel
```

Os comandos antigos continuam disponíveis somente para preservar as
superfícies ainda não migradas. Código novo deve usar `authoring.tool.*`.

## Limites deliberados

O incremento não reorganiza visualmente o HUD e não adota controles pelo DOM.
Também não adapta ainda:

- providers de criação geométrica;
- operações existentes apenas como comandos;
- seleção, medição e modificadores como capacidades canônicas;
- procedures SES, que continuam recebendo capabilities mínimas e planos;
- designer de HUD ou perfil de layout.

Essas fontes serão incorporadas por adapters explícitos ou por contribuições
nativas. Nenhum adapter futuro poderá inferir ferramenta pela presença de um
botão.

## Condições de remoção dos adapters

Um adapter deixa de existir quando sua fonte passa a publicar nativamente o
mesmo descritor e implementa a mesma porta. A migração deve, no mesmo
incremento:

1. redirecionar todos os consumidores;
2. remover o alias e a tabela de equivalência daquela fonte;
3. conservar os IDs canônicos;
4. provar equivalência de UI, console e execução programática;
5. não acrescentar estado ou transação paralelos.

## Verificação

No perfil diagnóstico:

```text
runtime test tool-capabilities
runtime test tool-parameters
runtime test edit-context
runtime test all
```

O teste específico cobre catálogo serializável, colisões, filtro contextual,
reutilização objeto/malha, presets distintos e idempotentes, parâmetros
condicionais, comando topológico único, instalação no runtime e consumo pelo
console textual.

### G2a — polígono livre preenchido

Build `20261203-g2a-planar-r1`. No workspace de desenho 2D, escolha Polilinha, Preenchimento e Fechar polilinha. Três ou mais vértices distintos em um contorno simples permitem criar uma superfície, inclusive côncava, pelo provider `shape` existente. O plano ativo, a posição, a orientação e o esboço semântico são preservados. O fechamento repetido no ponto inicial é removido para o preenchimento. Autointerseções, arestas degeneradas e sobrepostas são rejeitadas com tolerância numérica; não se trata de um predicado exato. Prévia com dois pontos permanece aberta. Polilinhas abertas, traços de tubo, retângulos e polígonos regulares mantêm o comportamento anterior. Contorno e preenchimento independentes, aparência SVG, edição posterior dos caminhos e as booleanas/sculpt ainda não foram implementados. A validação simples de interseções tem custo quadrático no pior caso; monitorar contornos grandes. Não há novas dependências de runtime. Teste `tools/test_planar_fill_g2a.mjs --vendor` mede criação de descritores, não FPS.

### G2a R2 — interação da polilinha

Build `20261203-g2a-planar-r2`. Vértices confirmados no pointerup de um toque isolado com tolerância de 8 pixels CSS; arrastos e gestos de navegação não acrescentam pontos. Gestos de dois/três dedos preservam os vértices aceitos e usam ToolGestureNavigation existente. Prévia transitória com segmentos lineares e marcadores, coordenadas no plano fixo; hover de mouse separado, sem reconstrução de tubos. O botão Concluir publica uma única geometria; Desfazer ponto retira o último vértice e Cancelar descarta o rascunho. A faixa contextual recebe estados diretamente do controlador, fora da barra rolável. Continuidade, quando habilitada, mantém a ferramenta para um novo desenho. A geometria persistente de traços continua sendo tube; não foi corrigida nesta fatia a amostragem final dos tubos, o contorno planar independente, nem a edição posterior dos vértices. Sem mudança dos contratos persistentes ou novas dependências. Teste de gestos com canvas sintético, não substitui o teste multitouch real.

### G2.0b — convergência topológica (primeira fatia)

Build `20261203-g20-topology-r1`. Em `MeshTopologyOperations`, weld e collapse reutilizam a mesma compactação de índices, eliminando apenas os vértices absorvidos, preservando os demais pontos isolados, remapeando faces/arestas e selecionando o resultado por identidade de índice, não por proximidade. Delete com removeUnused=false preserva todos os vértices não excluídos. A política de limpeza explícita e o default removeUnused dos outros operadores continuam inalterados. O grafo sem faces já é suportado por este núcleo. IDs persistentes e mapas de linhagem gerais ainda não foram implementados. G2a R2 corrigiu os gestos mas foi rejeitado na aceitação visual: o traço final ainda é tube. Nenhuma alteração no renderer nesta fatia; não é uma correção visual do desenho planar. `tools/test_topology_convergence_g20.mjs` contém 13 casos, oito regressões reproduzidas na base e benchmark CPU com 128 vértices. Sem dependências adicionais.

### G2.1a — fronteira conceitual de pontos e arestas

Build `20261203-g21a-graph-r1`. BufferGeometryProvider preserva índices explicitamente vazios; a projeção não pode inferir triângulos a partir de pontos soltos. MeshEditController usa o descritor buffer existente, sem conversão visual, e inicia grafos sem faces com removeUnused=false e política de coincidência independente. SpatialReferenceResolver reutiliza topologyOf e orderEdgeChain, consome buffer diretamente e admite cadeias fechadas como perfis. Topologia calculada uma vez por resolução; não materializa Three para entradas buffer. Perfis continuam sujeitos às verificações existentes de planaridade e degeneração; validação geral de autointerseção, orientação de perfis e furos fica pendente. Não altera os serviços explícitos de tubo, extrusão, revolução e varredura. O renderProfile legado ainda classifica buffers sem faces como open-surface; a projeção persistente de pontos/linhas, classificação completa por dimensão, identidade persistente e substituição do controlador planar ficam para G2.1b e etapas seguintes. Não é uma correção visual da polilinha antiga. Dois conversores de buffers Three para descritores de superfícies ainda existem; consolidar no limite arquitetural apropriado, não introduzir terceiro. Teste test_graph_boundary_g21a.mjs inclui oito casos e benchmark de extração de contorno triangular com a mesma carga. Sem novas dependências.

### G2.1b — edição dos caminhos geradores de tubos

Build `20261203-g21b-path-controls-r1`. O controlador de edição já possuía grafo de controle do tubo, mas a entrada no renderer exigia um batch convencional; tubos opacos em BatchedMesh eram rejeitados. O renderer passa a admitir o recurso heterogêneo único, não conjuntos de traços, e mantém a política de visibilidade existente. A sessão edita pontos/arestas do gerador com o operador topológico comum. A projeção do tubo usa o mesmo descritor que o commit. Durante o arrasto mostra apenas o grafo; ao soltar reconstrói o tubo pelo provider existente. Coincidência independente e deformação proporcional desligada por padrão no caminho. Faces não são componentes do gerador. Divisão topológica inicialmente só em polilinha aberta, com reconstrução da sequência pela conectividade existente; demais operações topológicas bloqueadas até terem contrato paramétrico adequado. Curvas Bézier, Catmull-Rom e polilinhas fechadas admitem transformação dos controles sem alteração de conectividade. Undo, redo, cancelar e commit existentes. HUD e painel informam o contexto e a indisponibilidade de operações incompatíveis. Não é edição de malha livre do tubo, não é relação persistente entre dois objetos distintos, não substitui ainda o desenho planar antigo. Validação visual e de WebGL obrigatória no Android. Sem novas dependências.

### G2.1c — traços desenhados e abertura do painel

Build `20261203-g21c-drawn-controls-r1`. O comando path.stroke.create cria stroke-bundle, inclusive para um único traço. A edição desse objeto agora usa os controles geradores do mesmo núcleo de caminhos e preserva ID do traço e chunk, parâmetros, origem e âncora. O renderer resolve o recurso heterogêneo pelo ID do chunk e mantém a política de visibilidade na reconstrução. Conjuntos de múltiplos traços fundidos continuam bloqueados explicitamente até seleção individual de traços, sem conversão destrutiva em malha. O painel Editar usa o callback de abertura existente também para Materiais e luzes. O desenho planar antigo ainda não foi substituído; validação visual pendente.

### P1c.2 — 20261203-p1c2-storage-r1

P1c.2: persistência híbrida opcional SSLAB2 (.ssbin), abertura por assinatura, JSON legado preservado; codec e leitura regional seletiva SSREG1 testados no Node. Aceitação Android/PWA pendente. Pausar expansão da persistência; priorizar regressão do Laboratório 3D (Falha não tratada no Worker). Retomar P1c.3: residência hierárquica ligada à autoridade espacial/ScaleWindow, dependências, carregamento seletivo e escrita incremental, deduplicação global; P2: quantização tolerada; P3: precisão arbitrária e expressões exatas; P4: operações adaptativas. Preservar geradores e relações, sem duplicar interpretadores.
