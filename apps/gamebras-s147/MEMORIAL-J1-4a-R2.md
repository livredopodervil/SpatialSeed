# J1.4a-R2 — Catálogo e ergonomia da prévia
Base J1.4a instalada, S1.91. Não altera o núcleo físico, geometria, campanha ou os assets existentes. Preserva o índice espacial J1.4a.

- Painel Experimentos: limite de altura, rolagem vertical, fechamento fixo, grupo de gravidades recolhido. Diagnóstico de movimento/colisão copia ou exporta JSON sem imprimir seu conteúdo. Diagnóstico geral limitado à metade da tela.
- Animações: controle independente no cabeçalho; lista os clipes pela API existente; inicia a prévia em repouso e fecha o painel após sucesso; Parar devolve controle automático. Não implementa sentar fisicamente.
- Catálogo 3D: bancada independente em nova aba, com metadados do inventário enviado em 30/11/2026. 166 arquivos, 99 clipes (incluindo variantes). Reutiliza Three.js, GLTFLoader, OrbitControls do checkout; carrega apenas o modelo escolhido; reprodução, pausa, timeline, velocidade, órbita, zoom e esqueleto. Sem importação automática para a cena, retargeting ou conversão de licença. Não há cópia de assets no pacote; arquivos e dependências externos devem existir no Termux.
- O catálogo é um snapshot, não é um registro autoritativo de recursos; divergências locais de tamanho/presença são reportadas. A prévia usa os clipes realmente carregados. Nenhuma licença de redistribuição nova foi verificada.
- Instalação local por guardas SHA-256 e reversão, sem commit/push; abertura pelo servidor nativo. Validação da renderização dos modelos reais e da jogabilidade depende do Android.
