# Gamebras S1.88 — Continuidade de câmera, apoio e diagnóstico

Patch incremental para S1.87, sem commit/push. Preserva a campanha S1.86 e a correção visual S1.87. O instalador confere hashes da base, executa regressões e gate nativo antes de gravar, guarda backup no diretório Git e suporta `--rollback` se os arquivos não tiverem sido modificados posteriormente.

## Alterações
- Câmera regional: mantém heading do referencial atual antes de girar; adaptação com giro limitado a 90 graus/s, amortecimento máximo 4 s⁻¹, tempo medido pelos passos efetivos do relógio. Não altera o zoom configurado. A câmera exterior conserva seu algoritmo existente.
- Apoio regional: folga proporcional ao corpo sobre a face interna da parede. Não corrige por si só a origem/pés do GLB real.
- Transferência: preserva salto pendente na entrada; diagnóstico de passagem oblíqua, falta de espaço, borda e transação de escala. Não permite cruzar durante rebase exterior ativo e não remove a restrição dimensional de saída. A entrada já aceitava trajetórias aéreas geometricamente válidas; o teste novo verifica o algoritmo isolado, não a execução no aparelho.
- Interface: monitor integral no painel Experimentos, progresso no diálogo Missão; toast de escala oculto (texto ainda disponível no menu Ação). Nenhum painel persistente sobre os controles. Painéis abertos pelo usuário podem cobrir parte do jogo.
- Coletor opcional `apps/gamebras-s147/coletar-contratos-s188.py` exporta somente fontes de física/renderer e interfaces conhecidas, dependências relativas internas aos dois diretórios físicos e manifesto de hashes. Não inclui dados pessoais, cenas, assets, credenciais ou repositório Git. Necessário para planejar a migração para CharacterPhysics nativo.

## Testes
1. Caminhar e saltar no exterior, sem caixas.
2. Entrar na câmara B pelo vão, observar giro e testar zoom antes/depois.
3. Encolher no piso, comparar folga e régua. Se ainda flutuar, enviar captura e escala do painel.
4. Saltar através da abertura mantendo o direcional. Se não entrar, abrir Experimentos e copiar o diagnóstico. A transação exterior de escala ainda pode bloquear a travessia.
5. Conferir que os controles ficam livres, abrir Missão para ver progresso.

Local: regressões S181–S187 e S188 (2520 passos de câmera, 30/60/120 Hz; duas passagens oblíquas, rejeições, margem proporcional, estrutura de HUD). Não houve execução WebGL/GLB ou interação Android neste ambiente. O gate nativo é obrigatório no checkout real.

Reversão: execute `python instalar.py --rollback` no diretório extraído do pacote. Não desfaz alterações posteriores nem dados de navegador. Nenhum arquivo de autoria é apagado.
