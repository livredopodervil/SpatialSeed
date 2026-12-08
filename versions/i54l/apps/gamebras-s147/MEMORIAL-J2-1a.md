# J2.1a — Sombras locais e Estação Demo 0.1
Base: S1.91 + J2.0a-R2. Checkpoint anterior e todas as animações preservados. Não altera os solvers físicos.

## Sombras
O mapa direcional anterior usava posição/target e extent fixos. Os lotes procedurais, os objetos de autoria S163 e tubos S167 não configuravam castShadow/receiveShadow. A camada regional S186 usava MeshBasicMaterial, não iluminado.
Aproveita a única luz direcional existente, com centro no avatar ativo (fallback: alvo orbital), direção acima da vertical da câmera com inclinação lateral de 0,4, e extensão max(6 vezes o fator corporal, 1,6 vezes a distância câmera-centro). Altura da luz 2,5 extensões, planos near/far proporcionais. Aplica antes de render/capture; ao sair do modo jogo restaura os parâmetros estáticos. Limitado ao sandbox gamebras-s147. O shader não cobre a extensão inteira de um universo recursivo; objetos próximos têm prioridade. Habilita sombras nos lotes diretos e material iluminado no domínio S186. Marcadores de interface continuam MeshBasicMaterial. Preset inicial 1024 PCF suave; 2048 opcional no diagnóstico. Não cria luzes adicionais. Ainda sem estabilização por texel ou medição de FPS.

## Demo
Sala independente demo:estacao, 18 x 12 unidades locais. Usa projeto UBS existente como fonte do avatar e estrutura documental. Nova receita de dez instâncias de mobiliário (nove arquivos GLB distintos), geometria física box, paredes, piso e três obstáculos. As malhas são carregadas pela API asset.visual.attach; falhas individuais conservam o proxy. Dimensões e encaixe são iniciais, não colisor detalhado, nem assento semântico. Sem plataformas recursivas e sem caixas automáticas (domains185=0). Preserva acesso ao ambiente multiescala. O organizador permanece disponível. Sem objetivos de missão ou NPCs ainda.

## Testes
84 combinações de escala/posição/vertical para o cálculo de sombra, 19 registros de cena e 10 associações de assets, com fixture sintética de projeto; conferência de nomes pelo inventário de assets enviado; sintaxe de 10 módulos JS/MJS, Python/Bash, hashes. O instalador testa também com o ubs.spatialseed real e cabeçalhos GLB locais antes da escrita. Não foi executado WebGL completo nem teste visual Android. Sem commit/push. Reversão: python instalar.py --rollback no diretório extraído (somente se não houver alterações posteriores nos arquivos modificados).
