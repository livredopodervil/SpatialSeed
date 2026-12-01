# Gamebras J2.1b — Demo Estação: ações e HUD

Base: S1.91 + J2.1a-R3, branch e HEAD definidos no manifesto. Patch experimental, sem alteração remota.

## Escopo
- HUD de jogo no documento externo, independente da regra de ocultação de painéis do iframe. Ação abre um menu curto: Encolher, Crescer, Sentar/levantar; botões Soco e Agachar disponíveis diretamente. Direcional, corrida e pulo nativos preservados. Ferramentas antigas acessíveis pelo botão ☰.
- Viewport ocupa a área disponível desde a inicialização; depois do carregamento, o botão Jogar em tela cheia solicita Fullscreen API por gesto explícito. A recusa do navegador não impede jogar.
- Reutiliza o comando físico J2.1a-R3 de escala local (0,125× a 2×). Escala durante assento, soco ou agachamento recusada. Nenhuma mudança nas salas recursivas.
- Assento: cinco móveis com âncoras aproximadas declaradas na receita. Validação de proximidade, nível do piso, obstáculos não pertencentes ao assento, segmento de aproximação e saída. Tamanho normal 1×. Guarda a pose física de saída, mantém estado sentado e toca Sit uma vez com pose terminal mantida. O proxy inteiro do móvel é excluído somente do teste de entrada no próprio assento; não se remove o colisor da cena. Enquanto sentado, o avatar não integra locomocão; levanta mediante ação explícita, quando a posição de retorno estiver livre. A âncora é aproximada; não há validação anatômica de contato da pelve com o assento real.
- Soco: Melee_Hook, ação temporizada sem sobreposição com locomoção, evento character.attack. Não implementa dano, alvos ou combate entre NPCs. Requer apoio no chão. Não altera o catálogo de 52 clipes.
- Agachamento: altura do colisor 76%, velocidade 40%, salto e corrida bloqueados. A pose visual é procedural, não é um clipe de crouch original. Aplica redução de altura da pelve e IK analítica de dois segmentos nas pernas sobre Idle/Walk, restaura as transformações antes da próxima avaliação do mixer. Rejeita rig sem hierarquia necessária. Levantar exige volume livre. Ainda necessita calibração da pose no modelo real; não é marcha de joelhos.
- Não modifica a receita do personagem, materiais, sombras ou as regras gerais do solver. As ações novas estão restritas à Estação pela API.

## Validação
Local: testes de prontidão (API simulada), escala física e bloqueio de entrada (núcleo físico real), regressões J1.3b exteriores e em dois domínios, ações demo com backend visual simulado. A cópia de teste local importou SimulationClock diretamente porque a coleta parcial não possui todas as dependências do barrel original; o payload mantém o import original. Sintaxe JS/Python/Bash e manifesto conferidos. O teste de IK com Three.js instalado e rig sintético é gate adicional no Termux, não executado localmente por falta do vendor. WebGL, fullscreen, encaixe do assento, orientação do mobiliário e marcha agachada no modelo real pendentes.

## Reversão
`python instalar.py --rollback` no diretório extraído. Backup Git local exclusivo; rollback verifica HEAD, branch e hashes posteriores e não altera outras mudanças locais. Sem commit/push. Não usar opção experimental de módulos Node.
