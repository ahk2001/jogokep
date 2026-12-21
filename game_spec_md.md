# GAME_SPEC.md — Portal de Jogos da Família (Kennedy, Eloa e Pietro)

## 1. Visão Geral do Projeto
Criar um site arcade web divertido, colorido, responsivo (funciona bem em **PC, tablet e celular**) e super fácil de usar por crianças de **6 e 10 anos**.
- **Público:**
  - **Kennedy** (10 anos) — gosta de desafios, velocidade e recordes.
  - **Eloa** (6 anos) — gosta de **Barbie, Stitch**, temas fofos/coloridos e jogabilidade acessível.
  - **Pietro** (6 anos) — gosta de heróis, ação e controles simples.
- **Estilo Visual:** Cartoon / Adesivo vibrante (contorno branco suave nos rostos e personagens para unificar fotos reais e personagens famosos). Botões grandes, arredondados, fontes divertidas e legíveis (ex.: `Fredoka` ou `Baloo 2` do Google Fonts).
- **Persistência:** 100% local via `localStorage` (sem login nem banco de dados). Salva:
  - Moedas totais ganhas
  - Personagens desbloqueados
  - Recordes individuais (melhor pontuação por jogo e por jogador)
  - Último jogador/personagem selecionado

---

## 2. Estrutura de Pastas Esperada
O código deve carregar os assets a partir de `public/assets/`. Caso algum arquivo ainda não exista na pasta, o jogo **não deve quebrar**: usar um fallback visual bonito (avatar/sprite estilizado com Canvas/SVG + cor do tema).

```text
public/
  assets/
    rostos/          # kennedy.png, eloa.png, pietro.png
    personagens/     # steve.png, cr7.png, sonic.png, spiderman.png, barbie.png, stitch.png, elsa.png
    cenarios/        # bg_minecraft.png, bg_campo.png, bg_cidade.png, bg_praia_stitch.png, bg_rosa.png
    itens/           # moeda.png, anel.png, bola.png, fruta.png, bloco.png
    sons/            # pulo.mp3, corte.mp3, moeda.mp3, gameover.mp3, musica_bg.mp3
```

---

## 3. Elenco de Personagens (Seleção Livre no Hub)
Antes de iniciar qualquer jogo, a criança escolhe **Quem está jogando?** (para o ranking) e **Qual personagem/rosto usar**.

### Jogadores da Família (sempre desbloqueados)
- `kennedy` — Rosto: `/assets/rostos/kennedy.png` | Cor tema: Azul Elétrico / Verde
- `eloa` — Rosto: `/assets/rostos/eloa.png` | Cor tema: Rosa Pink / Azul Tropical
- `pietro` — Rosto: `/assets/rostos/pietro.png` | Cor tema: Vermelho / Azul Herói

### Personagens Especiais (desbloqueáveis com moedas ganhas jogando — ou botão secreto dos adultos "Liberar Tudo")
- `steve` — **Steve (Minecraft)** | Arquivo: `/assets/personagens/steve.png` | Tema: Verde/Marrom Pixel
- `cr7` — **Cristiano Ronaldo (CR7)** | Arquivo: `/assets/personagens/cr7.png` | Tema: Branco/Dourado/Campo
- `sonic` — **Sonic** | Arquivo: `/assets/personagens/sonic.png` | Tema: Azul Velocidade
- `spiderman` — **Homem-Aranha** | Arquivo: `/assets/personagens/spiderman.png` | Tema: Vermelho/Teia
- `barbie` — **Barbie** | Arquivo: `/assets/personagens/barbie.png` | Tema: Rosa Brilhante
- `stitch` — **Stitch** | Arquivo: `/assets/personagens/stitch.png` | Tema: Azul Havai / Tropical
- `elsa` — **Elsa (Frozen)** *(extra menina)* | Arquivo: `/assets/personagens/elsa.png` | Tema: Azul Gelo / Neve

---

## 4. Dificuldade & Acessibilidade (Crucial para 6 e 10 anos)
No topo da tela ou antes de dar *Play*, exibir um seletor grande e visual:
- **Modo Fácil (6 anos — Estrela Verde):**
  - Velocidade mais lenta (`0.7x`)
  - Espaços maiores entre obstáculos
  - Mais tolerância a erros (ex.: 3 corações no Flappy/Corrida em vez de morte instantânea)
- **Modo Desafio (10 anos — Fogo Laranja):**
  - Velocidade normal/rápida (`1.0x` a `1.3x` progressiva)
  - Mais obstáculos e combos de pontuação (multiplicador `2x` moedas)

**Controles Híbridos (Obrigatório):**
- Funcionar tanto com **mouse/teclado** no PC quanto com **toque (touch)** no celular/tablet.
- Botão grande de **Mutar/Ativar Som** sempre visível no canto superior direito.
- Botão grande de **Voltar ao Menu** em todas as telas.

---

## 5. Os 4 Jogos Estilizados

### Jogo 1: Pula-Nuvem (Estilo Flappy Bird)
- **Mecânica:** Tocar na tela / clicar / barra de espaço para dar um impulso para cima e desviar de obstáculos passando pelo meio.
- **Visual Estilizado:** O personagem escolhido voa com o rosto/sprite com uma pequena capa ou propulsor. Os obstáculos mudam conforme o tema (ex.: blocos de Minecraft, traves de futebol, coqueiros do Stitch, prédios da cidade, arcos cor-de-rosa).
- **Diferencial:** Coletar moedas/anéis flutuantes no meio do caminho. No Modo Fácil, a gravidade é mais suave e o personagem tem 3 vidas (corações) com invencibilidade curta ao bater.

### Jogo 2: Corrida Turbo (Estilo Endless Runner 3 Faixas)
- **Mecânica:** O personagem corre para a frente em 3 faixas (esquerda, centro, direita). Desviar de obstáculos, pular barreiras baixas e coletar moedas/bolas/anéis.
- **Controles:** Setas do teclado (`←`, `→`, `↑`) ou deslizar o dedo / botões grandes na parte inferior da tela (`←` `PULAR` `→`).
- **Temas Dinâmicos:** Pista muda conforme o personagem escolhido (Campo do CR7, Praia do Stitch, Estrada Rosa da Barbie, Cidade do Homem-Aranha, Mundo Pixel do Steve).

### Jogo 3: Corre-Corre Sônico (Estilo Sonic / Plataforma Rápida)
- **Mecânica:** Corrida lateral em alta velocidade. O personagem corre automaticamente e precisa **pular** buracos, espinhos e inimigos bobinhos, além de pegar **anéis dourados** e molas de impulso.
- **Controles:** Espaço / Clique / Toque na tela para pular (e duplo pulo opcional).
- **Diferencial:** Se tiver anéis e encostar num obstáculo, em vez de morrer direto, perde alguns anéis (igual ao Sonic clássico!), o que evita frustração nas crianças de 6 anos.

### Jogo 4: Corta-Tudo (Estilo Fruit Ninja)
- **Mecânica:** Itens voam de baixo para cima e o jogador desliza o dedo ou o mouse com rastro brilhante colorido para cortá-los e fazer combos.
- **Itens Temáticos:** Frutas tropicais (abacaxi/melancia), bolas de futebol, blocos do Minecraft, estrelas rosa, anéis dourados e bombas (se cortar bomba no Modo Desafio, perde vida; no Modo Fácil, apenas perde pontos ou tempo).
- **Efeito Visual:** Partículas de explosão colorida e som divertido de corte a cada acerto.

---

## 6. Telas e Fluxo de Navegação
1. **Tela Inicial (Hub):**
   - Logo divertida do portal (ex.: *Arcade do Kennedy, Eloa e Pietro*).
   - Cards grandes dos 3 sobrinhos para escolher quem está jogando agora.
   - Contador de moedas totais no topo.
   - Botão **Loja de Bonecos** (onde eles trocam moedas pelo Stitch, CR7, Barbie, Sonic, Steve, Homem-Aranha e Elsa).
   - 4 cards enormes e animados para entrar direto nos jogos.
2. **Tela do Jogo:**
   - Canvas responsivo ocupando o maior espaço possível (sem barra de rolagem).
   - HUD minimalista: Pontuação, Moedas da partida, Vidas (corações), Botão Pausa, Botão Som e Botão Voltar.
3. **Tela de Fim de Partida (Game Over Amigável):**
   - Nunca usar tom punitivo. Sempre celebrar: *"Mandou bem, [Nome]!"*
   - Mostrar pontuação atual, novo recorde (com confete se bater!) e quantas moedas ganhou.
   - Dois botões grandes: **Jogar de Novo** e **Trocar de Jogo**.
4. **Mini-Ranking da Família:**
   - Na tela inicial, uma aba/cartão simples mostrando o Top 3 de cada jogo com o rostinho de quem fez o recorde.

---

## 7. Diretrizes Técnicas para o Antigravity
- Usar **React + Vite + Tailwind CSS** (ou HTML/Canvas modular) com jogos feitos em **HTML5 Canvas 2D** a 60fps para leveza e fluidez máxima em celulares.
- Garantir `touch-action: none` no canvas durante a partida para a tela não ficar dando zoom ou rolando quando a criança deslizar o dedo.
- Usar efeitos sonoros leves gerados via **Web Audio API** como fallback imediato caso os arquivos `.mp3` ainda não estejam na pasta.