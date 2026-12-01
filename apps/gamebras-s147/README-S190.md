# Gamebras S1.90 — Continuidade física, câmera orbital e animação

Patch incremental sobre S1.89. Mantém o solver nativo e os ambientes existentes. O instalador verifica hashes de origem, executa gates antes da escrita, salva os originais na área Git do worktree e não faz commit/push.

## Alterações

- `GameRuntime.js` e `avatar-policy-s190.mjs`: transporte de estado com tamanho alterado, escala corporal exterior explícita, normalização da velocidade da animação, janela de aterrissagem nominal de 160 ms, acompanhamento proporcional ao corpo e aproximação em primeira pessoa.
- `domain-physics-s189.mjs`, `boundary-s185.mjs`, `avatar-domain-s183.mjs`, `native-s186.mjs`: abertura não mais condicionada ao tamanho inicial; validar obstrução na saída. Se houver interseção legítima ao se orientar pelo exterior, a saída permanece recusada. A saída ocorre após a interpolação de tamanho. Não cria outro avatar.
- `camera-navigation-s168.mjs`, `ThreeRegionRenderer.js`, `domain-ui-s186.mjs`: arrasto, pinça/roda no acompanhamento, ocultação da malha esquelética na aproximação máxima e rótulos de câmera; manter modos de autoria separados.
- `mission-s186.mjs`: reposicionamento vertical do núcleo A e aumento moderado da margem de coleta, ainda com condição de escala.
- `createWebRuntime.js`, `index.js`, referências do app: versionamento das importações. Memorial cumulativo e testes S190.

## Instalação e reversão

Extraia o ZIP. Execute `python -u instalar.py --apply` (inclui preflight e testes). O modo sem `--apply` é somente verificação. Em caso de divergência de hash, não force o patch. Informe o erro ao assistente. Guarde o diretório extraído. Para reverter, pare o servidor e execute `python -u instalar.py --rollback` nesse diretório. O backup valida os hashes pós-instalação antes de restaurar; não sobrescreve trabalho subsequente.

## Teste na campanha

1. Caminhe no exterior, gire a câmera, faça pinça para afastar e aproximar até primeira pessoa; afaste para recuperar a visão do avatar. Não precisa trocar de modo.
2. Entre na Câmara A, diminua, aproxime-se do núcleo, retorne pela abertura **sem crescer**. Observe o tamanho no exterior. Se houver obstrução, Experimentos informa a recusa.
3. Pule mantendo o direcional pressionado; ao aterrissar deve haver uma pausa breve antes de retomar a marcha. Compare a cadência em duas escalas.
4. Entre na Câmara B; observe a adaptação da vertical e a continuidade de zoom.

## Validação e limites

Regressões S181–S188 e S189 (6484 passos) aprovadas. Teste S190 do runtime real com adaptador de documento e doubles de renderer/câmera/animação: sete escalas matemáticas, quatro travessias com tamanho alterado, rollback de obstrução, mudança de zoom/primeira pessoa, aterrissagem e retomada da marcha. Fontes de física reais dos contratos; álgebra afim auxiliar usada somente no ambiente local. Instalação repete os gates com as dependências do checkout. O serviço integral de animação da instalação atual não foi recebido; não foram validados seu GLB, os gestos Android ou a jogabilidade completa em WebGL. Escala exterior explicitamente armazenada, faixa experimental 1e-5..1e5; sem rebase adicional no momento da saída. Não declarar a missão resolvida até teste no dispositivo.
