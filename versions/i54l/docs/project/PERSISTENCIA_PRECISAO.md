# SpatialSeed — Política de precisão e persistência (proposta P1)

Estado: especificação proposta; laboratório externo validado em documento schemaVersion 4. Não constitui alteração do formato oficial nem do núcleo. Base informada pelo diagnóstico anterior: `43ebd2c3b7f61e84cde5b90346880c53183e65af`, branch `experiment/distributed-worlds-p4b3`. Checkout real não acessível neste ambiente.

## Objetivos preservados

1. Nenhuma quantização destrutiva automática sem tolerância explicitamente definida.
2. Promoção de precisão quando a operação matemática exigir; não confundir conversão de Float64 para mais bits com recuperação de informação já perdida.
3. Possibilidade de representação exata e multiprecisão, sem limite global fixo de dígitos (sujeita aos recursos disponíveis).
4. Codificação binária independente da representação matemática interna.
5. Compressão independente por blocos.
6. Reconstrução incremental e carregamento seletivo.
7. Preservação de instanciamento, compactação e compartilhamento de geometrias.
8. Persistência de valores e relações matemáticas exatas: inteiros, racionais, expressões algébricas e construções simbólicas, incluindo referências entre entidades geométricas. Avaliação aproximada apenas quando necessária e explicitamente distinguida do valor autoritativo.

## Modelo conceitual futuro

O referencial local possui origem, escala e, quando aplicável, transformação de orientação. O ponto é definido no referencial, não pela projeção em GPU. Composição de referenciais deve preservar a precisão requerida. Para quantização uniforme com arredondamento ao mais próximo, erro por eixo <= passo/2. Uma grade inteira pode ser exata se origem, passo e coordenada forem definidos exatamente. Se houver erro, este deve ser contabilizado no referencial de destino, inclusive sob escalas e transformações compostas.

Um bloco pode usar uma codificação principal econômica, com exceções esparsas endereçadas por identidades estáveis. Não introduzir quantização na primeira etapa. O Float64 preserva os valores atuais, não representa precisão arbitrária. Persistir valores de alta precisão em inteiros textuais ou binários de comprimento variável, e racionais com numerador e denominador inteiros (denominador não nulo). Para expressões exatas, preferir árvores de operações tipadas e versionadas a código executável. Exemplo ilustrativo, não schema oficial:

```json
{
  "frameRef": "frame-local",
  "coordinates": [
    {"op":"rational","numerator":"1","denominator":"3"},
    {"op":"sqrt","arg":{"op":"integer","value":"2"}},
    {"op":"div","args":[{"op":"constant","name":"pi"},{"op":"integer","value":"6"}]}
  ]
}
```

A árvore acima guarda (1/3, sqrt(2), pi/6) sem substituí-los por decimais. Relações com outros pontos, distâncias e restrições devem referenciar entidades estáveis e o referencial apropriado, com validação de dependências, unidades, domínio e ciclos. A expressão é exata como descrição; igualdade, simplificação e comparação de expressões arbitrárias não são garantidamente decidíveis. Predicados topológicos requerem algoritmos robustos, com avaliação certificada ou resultado indeterminado quando necessário. Não usar `eval`, `Function` ou interpretar código arbitrário. Limites de complexidade e recursos são necessários.

Separar: valor autoritativo; codificação persistente; avaliação numérica (precisão e erro explícitos); projeção visual descartável. Não substituir o valor autoritativo por aproximação de renderer. O armazenamento de relações não implica implementação de um solucionador simbólico ou de restrições.

## Entregas incrementais

- P1a: laboratório externo. Transformar somente arrays XYZ de `stroke-bundle` de schema 4 em Float64 little endian. Preservar demais campos em JSON. Comparar bloco único e blocos por definição em ZIP/DEFLATE com SHA-256 dos blocos e metadados. Restaurar documento e verificar igualdade semântica e identidade binária dos pontos. Não alterar editor nem usar extensão oficial para arquivo experimental.
- P1b: testar mais documentos (malhas, famílias compactas, assets, duplicações, referências) e medir memória, tamanho, tempo de ida e volta e corrupção. Resolver compartilhamento de conteúdo sem fundir identidades. Definir índice de blocos e compatibilidade antes de integrar.
- P1c: leitor/escritor integrado opcional, preservando leitura legada e exportação JSON. Validar no navegador real e offline, verificar roundtrip completo, preservar documentos anteriores; só depois considerar padrão.
- P2: especificar escala/origem exatas, codificação adaptativa por bloco, tolerâncias e exceções. Validar erro local e composto; comparar desempenho e tamanho.
- P3: persistir AST tipada, inteiros/racionais/multiprecisão e relações com identidades estáveis. Avaliar separadamente a execução matemática e a projeção. Manter fallback de visualização sem descartar a expressão. Nenhum novo interpretador paralelo sem auditoria dos mecanismos existentes.

## Gates

- Sem alteração do original; nenhum overwrite automático; nenhuma mudança Git na fase de laboratório.
- Preservar número, ordem, IDs e conectividade dos pontos e demais propriedades.
- Rejeitar corrupção, referências inválidas, versões desconhecidas e codificações não representáveis; limites de tamanho.
- Medir com o mesmo conteúdo e mesma configuração de compressão; distinguir custo de codificação de reconstrução, GPU e tempo total do editor.
- Compatibilidade de leitura legada e equivalência semântica do roundtrip após integração; validação real em Android/PWA antes de promover a versão.
- Não converter automaticamente geometrias paramétricas em malhas livres; não comprometer batching, instâncias ou desempenho incremental.

P1a é um experimento de armazenamento externo; ainda não implementa AST, BigInt, quantização, acesso parcial no editor, deduplicação, precisão arbitrária no núcleo ou recuperação transacional da PWA.


# P1c.1 — leitura por intervalos e residência hierárquica

Estado: implementação externa, sem patch ao checkout, sem mudança da PWA. Os oito objetivos de `politica-precisao.md` continuam vigentes. Não confundir código testado no Node com integração de editor. Referência do último diagnóstico disponível: 43ebd2c3b7f61e84cde5b90346880c53183e65af, experiment/distributed-worlds-p4b3; não temos acesso direto ao checkout Android atual. A fonte coletada de ProjectService coincide com SHA-256 do diagnóstico. Fontes de ScaleWindow, world-package-s165 e file-stream-s140 foram examinadas no pacote p4b anterior; não confirmadas contra HEAD atual.

## Execução
Node 22+ (Web Crypto, Blob, CompressionStream). `node teste-node.mjs` valida o codec anterior. `node teste-seletivo.mjs NOVO.ssreg NOVO.json` valida a leitura seletiva, escreve a amostra sintética e mede o acesso com FileHandle.read. Nomes novos: não sobrescreve arquivos. `cidade-teste.ssreg` é uma amostra de 8 regiões (não é uma cidade modelada). A página `laboratorio-regional.html` permite carregar o arquivo pelo seletor local e simular transições. Use servidor localhost em porta separada da PWA, 8916. A página `laboratorio.html` anterior agora importa o codec único, não uma segunda cópia inline. Nenhum arquivo experimental é reconhecido pelo editor atual.

## API / granularidade
- `openProject(File|Blob|Uint8Array|{size,read})`: lê cabeçalho e índice SSLAB2, valida referências e intervalos, não lê blocos numéricos. `readDefinition(id)` hidrata a definição; `readDocument()` restaura schema 4 completo e valida todos os blocos. `clearCache()` libera referências aos buffers do cache; não garante GC. LRU de bytes descomprimidos, padrão 8 MiB. Leitura simultânea do mesmo bloco é coalescida. Integridade verificada na leitura. Índice SSLAB2 ainda contém todos os metadados não numéricos daquele projeto. A granularidade depende de como os blocos foram empacotados; se há um só bloco, ler uma definição lê todo o bloco.
- `packRegions(records,{root,chunkBytes})`: cria contêiner experimental SSREG1 com diretório regional e payloads SSLAB2 independentes. Não particiona automaticamente um projeto plano. `openRegions(File|Blob|source)` lê apenas diretório: identidade, pai, limites locais no pai, referencial relativo e offsets/tamanhos. O índice JSON não é comprimido, possui SHA-256, limite de 16 MiB. Arquivo regional pode exceder 512 MiB, mas cada payload SSLAB2 permanece sujeito ao limite do codec. Não há garantia de uso do heap nem benchmark de arquivos gigantes. O escritor ainda empacota todos os payloads em memória/Blob; escrita incremental é futura. Não há deduplicação global entre regiões, somente dentro de cada payload.
- `openRegion(id)` retorna leitor SSLAB2 da subfonte; `readRegion(id)` restaura só aquele documento. `createObserverReader` é demonstrador de residência, não outro sistema espacial: recebe coordenadas do observador já no referencial do pai, checa AABB e adjacência em `enter`, faz commit da troca somente após leitura válida. `exit` lê o pai. Mantém referência apenas ao documento ativo; referências externas, cache de SO e GC fora do controle. Não decide se a fronteira é atravessável e não executa física. Frames são preservados no diretório; conversão de referenciais deve utilizar ScaleWindow/autoridade existente, não uma implementação duplicada. Documentos são read-only neste experimento, sem descarte de alterações do editor.

## Integração a seguir
Separar armazenamento persistente, catálogo de limites/portais e dependências, residência no modelo, e projeção visual. Um edifício pode ter uma casca no pai e interiores em regiões filhas. Não confundir contenção semântica com oclusão: interior pode ser visível através de janelas/portas ou transparência; oclusão de objetos no mesmo ambiente não basta para liberar dados necessários à física, IA, scripts ou simulação. O observador pode ser câmera, personagem ou outra demanda; múltiplos observadores exigem união de demandas. Cargas são assíncronas, transições atômicas, pré-carga opcional de fronteiras próximas, cancelamento de solicitações obsoletas, orçamento de memória e retenção temporária para evitar oscilação. Dados editados não podem ser descartados sem persistência; futuras regiões devem manter identidade, dependências e referências cruzadas por IDs. Compartilhamento global de protótipos/recursos por conteúdo, catálogo paginado, streaming de escrita e carregamento por HTTP Range validado são etapas posteriores. Não substituir ScaleWindow, scene hierarchy, scheduler ou renderer.

P1c.2: conexão opcional ao BrowserProjectFileGateway/ProjectService existente, com detecção por assinatura e exportação legada. Validar versão real e todos os gates, incluindo PWA offline. P1c.3: ligar residência aos mecanismos espaciais existentes, com projeção de cascas/portais, integração de colisão, transações de edição e dependências. P2/P3/P4: precisão adaptativa, exata e simbólica conforme política. Nenhuma quantização nem avaliação de expressões nesta etapa.


P1c.2: persistência híbrida opcional SSLAB2 (.ssbin), abertura por assinatura, JSON legado preservado; codec e leitura regional seletiva SSREG1 testados no Node. Aceitação Android/PWA pendente. Pausar expansão da persistência; priorizar regressão do Laboratório 3D (Falha não tratada no Worker). Retomar P1c.3: residência hierárquica ligada à autoridade espacial/ScaleWindow, dependências, carregamento seletivo e escrita incremental, deduplicação global; P2: quantização tolerada; P3: precisão arbitrária e expressões exatas; P4: operações adaptativas. Preservar geradores e relações, sem duplicar interpretadores.
