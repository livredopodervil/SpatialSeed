# Gamebras S1.64 — Menu contextual recursivo

Pré-requisito: S1.63, ativada com `scene163=1`. Não modifica física, câmera, renderizador, cena, links ou transporte.

## Uso

Toque Ação para abrir a primeira coluna. Toque um ramo para abrir a próxima coluna à esquerda, empilhada para cima desde o botão de origem. Alternativamente, pressione Ação, arraste para um ramo, permaneça sobre ele brevemente (90 ms) e avance ao próximo ramo; soltar sobre uma folha executa uma única ação. Soltar em área vazia não executa. Toque Ação de novo, toque fora ou pressione Esc para fechar. E também abre/fecha. As colunas são animadas em 160 ms, respeitando prefers-reduced-motion. Em telas estreitas, o menu preserva a profundidade lógica e oferece Voltar quando não couberem todas as colunas; perto do direcional, as colunas sobem para evitar sobreposição. Listas longas possuem rolagem; navegação por toque continua disponível.

Ações existentes são alimentadas pelo snapshot de proximidade da S1.63. Saltos revalidam o alvo no controlador original. Menu da sala mantém o painel anterior acessível. Cena > Editar / console mantém o editor multiescala e o acesso ao console/procedimentos nativos. Cena > Salvar JSON exporta a descrição multiescala pelo mecanismo existente. Nenhum comando novo é introduzido no runtime.

## API de extensão (no documento pai Gamebras, console JavaScript)

```js
window.gbActionMenu164.setExtensions([
  {id:'editar',label:'Editar',children:[
    {id:'transformar',label:'Transformar',children:[
      {id:'girar-mesa',label:'Girar mesa 15°',command:{type:'scene',args:{op:'rotate',id:'mesa',degrees:15}}}
    ]}
  ]}
]);
```

Também é possível definir extensões pelo editor **Cena > Editar / console**, sem ferramentas de desenvolvedor. Digite `menu` seguido de uma árvore JSON (a árvore pode ocupar várias linhas):

```text
menu [{"id":"editar","label":"Editar","children":[{"id":"girar","label":"Girar mesa","command":{"type":"scene","args":{"op":"rotate","id":"mesa","degrees":15}}}]}]
```

`menu listar` mostra a árvore, `menu limpar` remove as extensões, `menu ajuda` mostra a sintaxe.

O ID `mesa` deve existir na sala de apoio. Folhas podem utilizar `{type:'scene',args:{...}}` para operações existentes da S1.63, `{type:'jump',direction:'in'|'out',linkId:null|id}`, `{type:'console'}` ou `{type:'room'}`. A interface não interpreta JavaScript arbitrário. `snapshot()` devolve a árvore corrente, `open()` e `close()` controlam o menu. `setExtensions([])` remove extensões. IDs únicos entre irmãos; IDs da raiz reservados: in/out/objects/scene/room/busy. Limites defensivos: até 256 itens por ramo e 32 níveis recursivos; sem ciclos. Extensões são locais à sessão, não persistem no JSON da cena. Não há integração declarativa com scripts nativos persistentes nesta versão.

## Instalação e reversão

`python instalar.py` é preflight (somente leitura do checkout); `python instalar.py --apply` aplica. `python instalar.py --rollback` restaura somente os arquivos da S1.64, verificando hashes. Não sobrescreve alterações divergentes da base. Sem commit/push. Os arquivos alterados são author-ui-s163.mjs, scale-jump-ui-s157.mjs e index.html; novos módulos action-tree-s164.mjs, action-flyout-s164.mjs e este README.

## Validação

Teste Node de árvore recursiva com 21 colunas lógicas, ramos contextuais, vínculos, ciclo, transporte e caminho obsoleto. Chromium em fixture local: toque, arraste por três níveis com mouse, navegação estreita, Esc e ausência de chamada ao handler anterior. Fixture não é o Gamebras integral; Android/WebGL, gestos simultâneos no joystick, visibilidade de listas extensas em paisagem e integração com HUD nativo permanecem a validar. Teste Node também é executado pelo instalador. O menu não altera o modelo da cena, e as extensões não são salvas automaticamente.
