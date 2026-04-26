# Petisquinha Adventure — Fase 1: A Cidade Esquecida

**Versão v4 com assets verificados no ZIP.**

> Para funcionar corretamente, mantenha `index.html`, `assets/`, `css/` e `js/` juntos na mesma pasta.

Versão refinada com introdução narrativa, jornada da heroína, efeitos sonoros e polimento fino da primeira fase.

## Controles
- A/D ou setas: mover
- Espaço/W/seta para cima: pular
- Enter/Espaço: avançar história, iniciar ou reiniciar
- Clique/toque na tela: também avança telas iniciais

## O que foi ajustado
- Nova tela de introdução da história antes da fase 1.
- História mais emocional: Petisquinha começa sozinha na cidade suja e abandonada, atravessando a primeira provação rumo à adoção.
- Fluxo de estados corrigido: título → introdução → jogo, sem pular telas ao segurar tecla.
- Efeitos sonoros via WebAudio, sem precisar de arquivos externos:
  - início/avanço de tela
  - pulo
  - coleta de peixe
  - pisão em inimigo
  - dano
  - derrota do boss
  - vitória/game over
- Ambiência sonora discreta na fase 1.
- HUD refinado com labels de vida e peixes.
- Banner inicial da fase 1.
- Texto de missão contextual durante a fase.
- Iluminação, névoa leve, sombra nos personagens e brilho nos peixes.
- Mantida a lógica correta: o fundo é estático e repetido no mundo; a câmera acompanha o personagem para dar sensação de avanço.
- Não foi desenhada calçada nova sobre a imagem; a calçada continua sendo a do cenário original.
- Pequeno ajuste na velocidade/aceleração para deixar a movimentação mais controlada.
- Sprite da Petisquinha levemente estabilizada no tamanho visual para reduzir sensação de “crescer e diminuir”.

## Arquivos principais
- `index.html`
- `css/style.css`
- `js/config.js`
- `js/assets.js`
- `js/input.js`
- `js/audio.js`
- `js/level.js`
- `js/entities.js`
- `js/renderer.js`
- `js/game.js`
- `assets/`


## Verificação desta versão
- A pasta `assets/` está no mesmo nível de `index.html`.
- Todos os assets da versão funcional foram preservados.
- O ZIP foi gerado com `assets/`, `css/`, `js/`, `index.html`, `README.md` e `VERIFICACAO_ASSETS.md` na raiz do pacote.
- Arquivos JavaScript verificados com `node --check`.

## Refinos adicionais desta entrega
- Introdução expandida em 3 páginas com jornada da heroína.
- Peixes agora também reforçam a sobrevivência: a cada 4 peixes, Petisquinha recupera 1 ponto de vida se estiver ferida.
- Movimentação refinada com tolerância de pulo para reduzir frustração.
- Renderização otimizada para desenhar somente elementos próximos da câmera.
- Boss com aura visual e identificação de "Guardião do Beco".
- Mensagem de missão contextual revisada.
