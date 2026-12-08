# UI6 — HUD mínimo e paletas independentes

Base obrigatória: UI5, preservando UI4, M3 e S2. O adaptador `MobileWorkspaceUi4.mjs` mantém a integração pública usada pelo bootstrap e a rolagem dos painéis. `CompactHudUi6.mjs` encapsula somente a composição visual compacta, preferências de interface e adaptadores para controles nativos. Não há mutação direta do documento, novo registro de comandos ou alteração do interpretador. A paridade GUI/CLI/scripts continua sendo invariante do AGENTS.md; a cobertura incompleta de procedimentos documentada na UI5 continua pendente.

## Uso

- O HUD fechado contém apenas a grade de ícones fixos e uma alça estreita. A abertura de uma categoria apresenta os próprios controles nativos do grupo em uma camada posicionada fora da grade, sem aumentar o retângulo do HUD. Toque ou arraste até a ferramenta. Esc ou toque fora recolhe. Botões indisponíveis continuam bloqueados.
- `⋯` abre as categorias restantes e atalhos, inclusive distribuição procedural. `⚙` abre a configuração já existente e a seção de JSON portátil. As dimensões, tamanho, orientação e grupos nativos continuam disponíveis. O modo grade original continua acessível.
- `▱` e `⊙` alternam as paletas flutuantes do plano ativo e da navegação. Cada uma tem alça independente, flags refletidas pelos controles nativos e fechamento. A paleta do plano usa XY/XZ/YZ/vista, helper, mover/girar/editar, definir/liberar, e acesso ao grupo completo. A paleta de navegação usa modo navegar, travas de plano e de ponto de órbita, reset, enquadrar seleção e configurações de câmera. São os controles reais disponíveis no snapshot: não se inventam novos modos de transformação da câmera.
- Ícones extras da grade são roláveis no sentido da orientação. O número de linhas e colunas define o limite da janela, não um tamanho obrigatório vazio quando há menos ícones. As paletas flutuantes são roláveis horizontalmente quando necessário. O gesto no grupo com excesso de ícones distingue a rolagem dentro da grade do arrasto até o submenu.

## Preferências

`spatialseed.hud.ui6.v1` guarda as preferências locais de pins, visibilidade e posição/dimensões das paletas. Dimensões do HUD raiz são as preferências já mantidas pelo EditHud. O JSON exportado inclui ambas. `@more` e `@config` são mantidos para evitar perder acesso às ferramentas/configuração. `group:<nome>` identifica categoria nativa; `tool:<nome>` identifica modo nativo; `id:<id>` referencia botão/flag do HUD (mais os atalhos de câmera explicitamente permitidos). Não há avaliação de código nem seleção CSS arbitrária. Use os IDs reais do HTML. Referências inexistentes ficam indisponíveis, nunca executam outra ação. `@plane`, `@camera`, `@scatter`, `@open`, `@help`, `@legacy` são atalhos de interface.

A nova porta do servidor isola cache E armazenamento de origem, inclusive preferências e projetos locais. Exporte projetos/preferências importantes antes de abrir uma nova origem. Use o arquivo de exemplo para importar/restaurar as preferências. O arquivo JSON não é um documento de cena nem um script SpatialSeed.

## Validação

Fixture isolada usa o HTML nativo de hash guardado com CSS de teste e handlers simulados (não o editor completo). Validar no Android: 4×2 compacta, configurações 26/32/42, trocar orientação, abrir grupo e arrastar, rolar, testar flags reais de navegação e plano ativo, criação/desenho no mesmo plano, fechar e reabrir paletas, modo somente cena, grade legada. Conferir também teclados e outros painéis. Não houve execução do runtime completo nem auditoria de paridade de scripts nesta fatia. Não há novo modo radial.
