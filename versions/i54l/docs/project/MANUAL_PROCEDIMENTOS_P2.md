# SpatialSeed — Manual de procedimentos e CLI
**Referência P2/M4 · 1 de dezembro de 2026**

## 01 Primeiros passos

Manual da linguagem de procedimentos e da interface de comandos do SpatialSeed. Referência P2/M4, 1 de dezembro de 2026.

### Escopo desta edição

O SpatialSeed oferece três superfícies complementares: a CLI textual, os programas JavaScript síncronos isolados e o catálogo persistente de procedimentos. Elas não constituem três motores distintos. Os programas produzem intenções; o runtime valida e aplica as operações ao documento autoritativo.

### Primeiro comando

```text
calc sqrt(3**2 + 4**2)
```

O resultado é 5. Para criar uma caixa, cole somente o bloco seguinte e execute. O prefixo program faz parte da CLI, não do JavaScript.

```text
program spatial.create("box", {
  name:"Teste", size:[2,3,2],
  position:[0,1.5,0], color:"#6a8e66"
})
```

Em seguida, execute separadamente plan status e plan commit. Para abandonar o plano, use plan discard. A criação só é persistida no commit.

### Importação de arquivos

Na P2/M4, Abrir script permite carregar arquivos .ss, .seed e .txt no console; .js recebe o prefixo program. Colar e Abrir script não executam automaticamente. Não misture o corpo multilinha de um programa e plan commit em uma mesma colagem: o parser preserva integralmente o texto após program.

**Nota:** Base examinada: snapshot de 01/12/2026, branch experiment/gamebras-3d-s1, HEAD 02fb80c481acf7e712c1811284855f7fb5a04ff4, sobreposto pelo pacote P2/M4. A edição descreve essa combinação, não presume que a instalação local já tenha sido atualizada.

Fontes: SCRIPT_RUNTIME_0026A.md; DevConsole.js; ProgramWorkerKernel.js; bindWebInterface.js.

## 02 Modelo de execução

O mesmo documento autoritativo permanece responsável por identidade, propriedades e hierarquia. O código de geração nunca modifica diretamente o renderer.

CLI / catálogo → Worker SES → plano serializável → validação → commit → documento

### Sessão matemática e código

Execute cada linha do exemplo abaixo separadamente no console.

```text
calc session.radius = 12
program session.area = r => pi*r**2
calc session.area(session.radius)
session status
```

session guarda variáveis e funções no worker persistente. Declarações locais a program são temporárias. session reset descarta a sessão de cálculo; session cancel cancela a execução. Nem o reset nem o cancelamento apagam a cena. Uma falha invalida o worker. Resultados, snapshots e argumentos devem ser clonáveis por structuredClone; funções podem permanecer na sessão, mas não ser retornadas como dados.

### Plano, revisão e histórico

Cada execução registra runId, baseVersion, seed, commands e result. spatial.create retorna um handle temporário, não o ID persistente. O serviço de commit transforma handles em IDs reais, valida descritores e rejeita planos obsoletos. Um plano de criação é aplicado como uma transação única no histórico. Planos de câmera, criação e mapas de objetos existentes devem ser separados nesta edição.

```text
plan status
plan commit
```

**Nota:** No console principal: até 100.000 caracteres de fonte, 10.000 intenções e timeout de 5 segundos. O worker não recebe DOM, rede, arquivos nem referência viva ao runtime. JavaScript assíncrono não é suportado.

Fontes: DisposableProgramRun.js; ProgramSessionController.js; ProgramSessionKernel.js; SpatialPlanCommitService.js; createWebRuntime.js.

## 03 Matemática e criação geométrica

O corpo de program e as funções de procedimento usam JavaScript síncrono. Os nomes disponibilizados abaixo vêm da fachada matemática, não das expressões específicas dos módulos afins.

### Funções disponíveis

Constantes: pi, tau, e, phi. Trigonometria em radianos: sin, cos, tan, asin, acos, atan, atan2. Funções: sqrt, cbrt, abs, exp, log, log10, min, max, floor, ceil, round, trunc, sign, hypot e pow. random(min,max), randomInt(min,max) e randomSeed(seed) oferecem geração reproduzível. randomInt usa limite superior exclusivo.

```text
program
randomSeed(42);
for(let i=0;i<12;i++) {
  const a=tau*i/12, h=random(2,5);
  spatial.create("cylinder",{name:"Coluna "+i,
    position:[5*cos(a),h/2,5*sin(a)],
    radius:.3,height:h,radialSegments:12,
    color:"#c9b68c"});
}
```

Execute o bloco, depois plan status e plan commit. O número de segmentos controla a geometria; o raio e a altura são parâmetros do provider. A convenção usada nestes exemplos é Y vertical e XZ horizontal. rotation recebe um quaternion [x,y,z,w], e placement pode definir um referencial de colocação.

### Provedores registrados nesta base

box, sphere, cylinder, plane, polygon, capsule, circle, cone, dodecahedron, icosahedron, octahedron, ring, tetrahedron, torus, torus-knot, lathe, tube, shape, extrude, polyhedron, buffer e stroke-bundle. Consulte calc spatial.geometries na instalação para confirmar a lista autorizada. size é próprio de box; não equivale a um campo geral de escala. Para a malha buffer, forneça positions, indices e, se necessário, uvs e normals.

Fontes: ProgramWorkerKernel.js; SpatialPlanningFacade.js; GeometryRegistry.js; createDefaultGeometryRegistry.js; providers/.

## 04 Procedimentos reutilizáveis

Um procedimento é uma fonte de função nomeada no ProcedureCatalog, com argumentos JSON e metadados opcionais de interface. O catálogo é independente do documento de cena.

### Definir, salvar e executar

```text
procedure define exemplo.torre ({h=8}={}) =>
  spatial.create("box",{name:"Torre",
    size:[3,h,3],position:[0,h/2,0],color:"#998e79"})
```

Execute a definição sozinha. Depois execute o comando seguinte, e por fim revise e confirme o plano.

```text
procedure run exemplo.torre {"h":12}
```

### Comandos do catálogo

procedure list: lista os procedimentos; procedure show NOME: retorna a fonte; procedure remove NOME: remove a entrada; procedure export: exporta o documento JSON; procedure import merge JSON: adiciona fontes sem sobrescrever conflitos; procedure import replace JSON: substitui o catálogo. procedure define atualiza explicitamente uma definição existente.

### Formato de biblioteca

```text
{
  "schemaVersion":"spatial-seed-procedure-library-v1",
  "procedures":[{"name":"exemplo.torre",
    "source":"({h=8}={}) => spatial.create(\"box\",{size:[3,h,3]})"}]
}
```

**Nota:** Use o arquivo bosque-procedimentos.json fornecido, que é JSON válido e contém UI com campos editáveis. O catálogo web usa localStorage; exporte antes de mudar porta ou perfil de navegador.

Metadados ui: label, description, icon, group, order, commit e parameters. Tipos suportados: number, integer, boolean, text, color, select e vector3. Funções auxiliares podem ser escritas dentro de um procedimento; invocação encadeada de procedimentos do catálogo dentro do worker não está documentada como capacidade nesta base.

Fontes: ProcedureCatalog.js; BrowserProcedureCatalogStore.js; ProcedureCatalogEditor.js; examples/catalogs/spatialseed-procedure-ui-0043x.json.

## 05 Materiais e distribuição

P2/M4 permite criar geometrias com mapas e alterar mapas de objetos existentes por procedimentos; distribuição S2/P1 ainda passa pela CLI do runtime.

### Mapas na criação

```text
program spatial.create("box",{size:[3,2,3],
  position:[0,1,0],color:"#b8ae91",materialMaps:[{
  slot:"normal",descriptor:{procedural:{family:"stone",
    output:"normal",resolution:256},repeat:[3,3]},
  factors:{normalScale:[.6,.6]}}]})
```

Slots: base, normal, bump, roughness, metalness, ao, emissive, alpha, light, clearcoat, clearcoatRoughness, clearcoatNormal, transmission, thickness, iridescence e iridescenceThickness. Famílias: noise, stone, marble, wood, weave, brick, cellular, checker, gradient. Saídas: color, height, normal, orm. Descritores aceitam src ou procedural, repeat, offset, rotationDeg, wrap e channel. Normal tem precedência sobre bump no renderer.

### Aplicação a grupos e ocorrências

```text
procedure define exemplo.relevo ({ids}) => spatial.map({
  targetIds:ids,expandDescendants:true,slot:"bump",
  descriptor:{procedural:{family:"stone",output:"height",
    resolution:256},repeat:[4,4]},factors:{bumpScale:.04}})
```

Substitua IDs pelos retornados pela consulta; execute procedure run com {"ids":["ID_REAL"]}. A aplicação preserva outros mapas e propriedades. descriptor:null remove o mapa. A expansão percorre grupos e conjuntos hierárquicos; uma ocorrência recebe override, enquanto uma família instanciada recebe o material compartilhado. Mapas internos de GLB ainda não estão incluídos.

### Distribuição de superfície

```text
runtime query surface.scatter.s1.status
```

Use surface.scatter.s1.set pela CLI para alvos explícitos na P1/S2. O status e o Inspector permitem recuperar os argumentos reais. t pertence à avaliação das expressões de distribuição, e não é uma variável global automaticamente injetada em program. A emissão de planos de scattering por procedimentos ainda está pendente.

Fontes: MaterialSurfaceMaps.mjs; MaterialMapBatch.mjs; ProceduralTextureM2.mjs; SurfaceScatterS1.mjs; SurfaceScatterCoreS1.mjs.

## 06 Consultas e integração com LLMs

A integração proposta usa apenas contratos públicos: descobrir, consultar, gerar um plano, revisar, confirmar e comparar. Não requer enviar toda a cena ao modelo.

### Descobrir e delimitar

```text
runtime query scene.context.contracts {"prefix":"appearance.","limit":30}
runtime query scene.context.inspect {"scope":"selection","expandDescendants":true,"fields":["identity","hierarchy","appearance"],"limit":20}
```

Os comandos runtime query e runtime command recebem JSON em uma única linha. No console, cole cada consulta acima separadamente, sem inserir quebras dentro do JSON. Linhas longas podem ser quebradas apenas visualmente no PDF; o Markdown preserva os comandos. Escopos: roots, selection e ids. Campos: identity, hierarchy, transform, geometry, appearance. Filtros: kind e name; ids explícitos; offset e nextOffset; expectedRevision para paginação consistente. Limites: 200 itens, 64 KiB e 10.000 visitas. A projeção pode omitir buffers, valores extensos e estruturas profundas.

### Preparar código com contexto

```text
runtime command program.plan.prepare {"source":"return snapshot.scene.items.map(o=>o.id)","context":{"scope":"selection","fields":["identity"],"limit":20}}
```

snapshot.scene é uma projeção clonada. procedure.plan.prepare aceita name, parameters, seed e context. O comando scene.context.diff recebe {"before": PROJEÇÃO_ANTERIOR} (substituir pela resposta JSON verdadeira); compara os IDs e campos observados, não detecta necessariamente todas as mudanças do documento.

### Regras para a colaboração com IA

Forneça contratos e o subconjunto mínimo de dados. Solicite somente código da linguagem efetivamente disponível, peça revisão explícita antes do commit e consulte novamente após a alteração. Não envie segredos, ativos privados ou scripts não revisados. A CLI direta pode mutar imediatamente; prefira planos de procedimentos. Nenhuma conexão automática com provedores de LLM está implementada na P2/M4.

Fontes: SceneContextQuery.mjs; createWebRuntime.js; DevConsole.js; docs/project/PROCEDURAL_LLM_P2.md.

## 07 Receita: bosque e lago

O exemplo fornecido constrói uma cena natural sem dependências externas. Ele usa uma malha paramétrica, primitivas geométricas e texturas procedurais.

### Algoritmo

A altura do terreno combina uma depressão central elíptica com funções trigonométricas suaves. Uma grade de 33 × 33 vértices, com UVs e 2.048 triângulos, produz a superfície. Um disco elíptico azul representa a água no nível Y=0,12. A água é uma representação estática, não um fluido físico.

O gerador usa randomSeed e amostragem com rejeição para afastar árvores e rochas da água e reduzir sobreposições. Cada árvore é formada por um cilindro e dois cones. Rochas usam icosaedros; vegetação marginal usa cones pequenos. O terreno usa mapa de cor e normal, troncos usam bump e rochas usam normal. Os objetos são identificados por nomes legíveis; não são grupos nem famílias de instâncias compactadas.

### Uso do arquivo

Abra bosque-spatialseed.ss pelo botão Abrir script, execute e confirme o plano. Para salvar um gerador parametrizado, importe bosque-procedimentos.json pelo catálogo. A biblioteca expõe os parâmetros seed, trees, rocks, reeds e maps, com interface de revisão.

```text
procedure run natureza.bosque {"seed":42,"trees":18,"rocks":12,"reeds":28,"maps":true}
```

Execute plan status e plan commit separadamente. Para variar a cena, altere seed e os demais parâmetros. Cada confirmação acrescenta objetos, sem substituir a geração anterior. maps:false usa somente as cores sólidas; a escolha é útil para comparar fluidez. Use Undo para desfazer a última criação. Se necessário, use a ferramenta nativa de enquadramento da seleção.

### Validação reproduzida

O exemplo padrão gerou 87 objetos no kernel de programas, validou seus descritores no registro real de geometrias e foi confirmado pelo serviço de commit sobre Sandbox e reducer reais. A biblioteca foi importada e a execução equivalente comparada. Undo e Redo passaram. O teste local empregou um avaliador de JavaScript confiável em substituição ao SES e um stub mínimo de Three.js; não testou WebGL nem o Android.

Fontes: bosque-spatialseed.ss; bosque-procedimentos.json; teste-natureza.mjs (arquivos desta edição).

## 08 Cobertura, manutenção e proveniência

Referência de desenvolvimento: distinguir as operações públicas existentes das capacidades autorizadas no Worker. Uma consulta de contratos não significa que todos os comandos sejam programáveis em um procedimento.

### Disponível nesta edição

Cálculos e sessão, catálogo de procedimentos, criação de geometrias, planos de câmera, criação com mapas PBR, planos de mapas em objetos existentes, consultas delimitadas de cena. A CLI oferece ainda operações editoriais, animações, instâncias, interações e comandos específicos do Gamebras, com cobertura variável por módulo.

### Limites e próximos contratos

Ainda não expor uma chamada genérica para comandos arbitrários no Worker. Expandir por capacidades explicitamente validadas: scattering, transformação e agrupamento por handles, definições e documentos aninhados, agentes e eventos. Preservar a compatibilidade do Gamebras e a autoridade do documento. O exemplo de bosque não demonstra essas extensões futuras.

### Fontes canônicas examinadas

Snapshot spatialseed-procedimentos-base-20261201-174512.zip (manifest.json e sources/) e spatialseed-procedimentos-p2-m4.zip (payload/ e documentação). O código da sobreposição P2/M4 é prioritário sobre as versões anteriores dos arquivos modificados.

Caminhos principais: packages/script-runtime/src/ (execução, catálogo e commit); packages/devtools/src/DevConsole.js (gramática da CLI); packages/runtime-api/src/SceneContextQuery.mjs (projeções); apps/web/bootstrap/createWebRuntime.js (registro, autorização e despacho); packages/geometry-registry/src/providers/ (parâmetros); packages/appearance-binding/src/ (mapas); docs/SCRIPT_RUNTIME_0026A.md e docs/project/PROCEDURAL_LLM_P2.md.

**Nota:** Manutenção: esta edição é uma documentação técnica derivada da leitura do código, não uma enumeração automática e exaustiva de toda a CLI. A versão Markdown, os exemplos e o teste reproduzível acompanham o PDF. Não foi alterado o gerador de PDF existente, AGENTS.md ou repositório Git. A integração ao livro oficial deve ser feita em uma etapa versionada sobre o checkout real.

Fontes: AGENTS.md; docs/COMMAND_ARCHITECTURE.md; docs/ARCHITECTURE.md; manifesto do snapshot e pacote P2/M4.
