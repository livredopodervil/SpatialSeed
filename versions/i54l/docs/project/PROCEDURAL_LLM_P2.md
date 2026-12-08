# P2 / M4 — Mapas em lote e contexto de cena para LLMs

Base: snapshot `spatialseed-procedimentos-base-20261201-174512.zip`, HEAD 02fb80c481acf7e712c1811284855f7fb5a04ff4, branch experiment/gamebras-3d-s1. Preservar as alterações locais que compõem o snapshot. O patch não altera GameRuntime, física, animação, scattering S2/P1, formato dos documentos, nem HUD UI7.

## Contratos existentes e novos

`appearance.maps.m2.set` conserva o contrato unitário (`id`, `expectedAppearanceId`, `slot`, `descriptor`, `factors`). Também aceita `targetIds`, `expandDescendants` (default false), `expectedRevision`, `expectedAppearanceRevision`. A GUI M4 oferece expansão marcada de grupos; IDs das folhas são explícitos. O serviço `MaterialMapBatch` usa filhos do Sandbox (inclusive ocorrências), resolve e valida todas as operações antes de internar materiais, publica um único `selection.properties.set` e preserva cor, textura base, binding e outros mapas. `descriptor:null` remove o mapa selecionado. Geometrias incompatíveis são informadas em `ignored`. IDs inexistentes e lotes obsoletos são rejeitados. Uma família instanciada recebe o material compartilhado da família, não override por membro virtual. Uma ocorrência hierárquica recebe override local, sem modificar a definição ou suas outras instâncias. Normal tem precedência sobre bump no Three.js; aplicar um não remove o outro. Mapas internos de GLB não estão incluídos.

`appearance.maps.m4.inspect` aceita seleção implícita para GUI, ou `id`/`targetIds` explícitos; retorna alvos deduplicados, contagem, primeiro material, campos mistos e ignorados. CLI e scripts usam IDs explícitos.

Consultas de leitura:

```
runtime query scene.context.contracts {"prefix":"appearance.","limit":50}
runtime query scene.context.inspect {"scope":"roots","fields":["identity","hierarchy","transform"],"limit":30}
runtime query scene.context.inspect {"scope":"selection","expandDescendants":true,"fields":["identity","hierarchy","transform","geometry","appearance"],"limit":30}
runtime query scene.context.inspect {"scope":"ids","ids":["ID_REAL"],"fields":["identity","appearance"],"limit":10}
```

Use `kind` e `name` como filtros opcionais, `offset`/`nextOffset` com `expectedRevision` para paginação consistente. A consulta entrega uma projeção, não o documento: campos permitidos, no máximo 200 objetos, 64 KiB, limite de visita e omissão de buffers/strings extensas. `truncated`, `scanLimitReached`, `missing` e `nextOffset` informam limites. `scene.context.diff` recebe `{"before":<resultado JSON anterior>}` e compara exatamente os IDs observados e campos selecionados; não prova que outros objetos não mudaram. Acesso a toda a cena, dados de agentes e estado físico transitório não foi implementado neste contrato.

## Scripts e procedimentos nativos

Exemplo de procedimento persistível para objetos existentes (substituir `ID_REAL` pela consulta):

```
procedure define revestir ({ids,tiling=3}) => spatial.map({targetIds:ids,expandDescendants:true,slot:"normal",descriptor:{procedural:{family:"stone",output:"normal",resolution:256},repeat:[tiling,tiling]},factors:{normalScale:[0.6,0.6]}})
procedure run revestir {"ids":["ID_REAL"],"tiling":4}
plan status
plan commit
```

O plano de mapas pode conter diversas operações sobre objetos existentes, mas não pode misturar criação ou câmera. Commit único, revisional. Criação com mapas utiliza a mesma operação de domínio durante a compilação do plano de criação existente:

```
program for (let i=0;i<5;i++) spatial.create('box',{size:[2,3+i,2],position:[3*i,(3+i)/2,0],color:'#aa9670',materialMaps:[{slot:'normal',descriptor:{procedural:{family:'stone',output:'normal',resolution:256},repeat:[2,3]},factors:{normalScale:[0.6,0.6]}}]})
plan status
plan commit
```

A capacidade `spatial.map` é exposta somente na sessão de programa principal. Experimentos e programas de animação não recebem a permissão. `program.plan.prepare` permite fonte e contexto limitado: `runtime command program.plan.prepare {"source":"for (const o of snapshot.scene.items) spatial.map({targetIds:[o.id],slot:'bump',descriptor:null})","context":{"scope":"selection","fields":["identity"],"limit":20}}`. A CLI guarda o plano para revisão; `plan commit` aplica. `procedure.plan.prepare` aceita o mesmo `context` opcional. A projeção é um dado clonado de entrada, sem acesso vivo ao documento. Revisão é verificada antes de commit. O escopo da consulta não constitui por si só autorização de edição; os alvos do plano devem ser revisados pelo usuário.

## Console e colaboração

Botões no console existente: Abrir script (texto `.ss`, `.seed`, `.txt`; `.js` ganha prefixo `program`), Colar (fallback teclado), Copiar contexto da seleção (JSON, primeira página), Consulta da cena (preenche comando editável). Importação e colagem não executam. Arquivos `.js` são código para o Worker SES, nunca executados no contexto da página. Não há integração remota automática nem transmissão de dados. Prefira comandos `program` ou `procedure` com `plan commit` separado. A CLI tradicional pode executar comandos mutadores imediatamente; revise antes de clicar Executar.

## Próximas fatias (não implementadas aqui)

- Preparação/commit por procedimentos das regras S2 de distribuição (a CLI já aceita alvos explícitos desde P1), composição atômica entre criação e alterações em existentes, agrupamento, definição/instanciação, importação de subdocumentos.
- Consultas específicas de agentes, eventos e domínios temporais; generalização de agentes mantendo o Gamebras compatível. Sem permissão genérica de executar comandos arbitrários pelo Worker.
- Testes reais do renderizador, UI Android, salvamento/reabertura e campanha Gamebras; pacote snapshot não inclui bibliotecas vendor ou GLB. O instalador deve executar o gate nativo no checkout real antes de qualquer escrita. Não afirmar validação visual.
