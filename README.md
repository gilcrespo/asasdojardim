# Asas do Jardim

Jogo relaxante de exploração em Three.js, para computador. Seu beija-flor voa por um bairro low poly com seis casas, duas mansões e cinco bebedouros. Depois de descobrir os cinco, volte ao círculo dourado na praça do lago. Você pode continuar explorando após concluir.

## Executar

Requer Node.js 20.19+ ou 22.12+.

```sh
npm install
npm run dev
```

Abra o endereço informado pelo Vite. Para produção: `npm run build`. A pasta `dist` contém o jogo estático; sirva-a por HTTP, não por duplo clique no HTML. `npm run preview` abre a compilação localmente.

## Controles

| Tecla | Ação |
|---|---|
| W / S | Avançar / recuar |
| A / D | Virar à esquerda / direita |
| Espaço | Subir |
| Shift | Descer |
| E, segurado | Beber néctar quando próximo |
| Esc | Pausar / continuar |
| Arrastar o mouse | Ajustar a direção e a câmera |
| Roda do mouse | Aproximar / afastar a câmera da ave |

Soltar as teclas permite pairar. O voo consome 4,5 pontos de fôlego por segundo (cerca de 22 segundos do cheio ao vazio); pairar consome 0,5 ponto por segundo. Beber recupera 32 pontos por segundo. Abaixo de 25%, o voo desacelera gradualmente, mas nunca fica bloqueado. Não há derrota nem limite de tempo. O progresso dura a sessão atual; recarregar começa um novo passeio. Sons sintetizados são opcionais.

## Modelo e código

O modelo fornecido pelo usuário foi convertido de Blender para `public/models/hummingbird.glb`, com esqueleto, animação e texturas reduzidas a 1024 px. Os arquivos originais foram preservados. O cenário é procedural e não usa imagens externas. As fontes de interface usam Google Fonts com alternativas locais do sistema.

`src/main.js`: cenário, voo, colisões, interação, som e mapa. `src/feeder.js`: modelo procedural inspirado nas fotos fornecidas, com reservatório transparente, líquido vermelho, flores, poleiros, gancho e variantes azul/verde. `src/style.css`: interface. `tests/game.test.mjs`: teste do ciclo real de atualização com renderizador e DOM simulados.

```sh
node tests/game.test.mjs
```

Verificação no navegador: renderização do GLB, voo, aproximação, coleta de néctar, contagem, pausa, reinício e botão de som. O percurso de cinco descobertas e retorno ao jardim é verificado pelo teste automatizado.

Implementação inicial: colisões simplificadas e animação adaptada do arquivo original. Não inclui salvamento persistente nem controles de celular.

Referência técnica: [Three.js GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html).

## Bairro atualizado

Casas ampliadas 3× em relação à primeira versão, jardins murados e bebedouros dentro das varandas. Duas mansões com sacadas e fachadas distintas. Os oito jardins incluem leitura, brinquedos, escultura, piscina, horta, mesa de chá, fonte e piquenique. A praça do lago tem caminhos, seis bancos, canteiros e postes. O voo tem velocidade máxima de 30 unidades por segundo, zoom suave e colisões de câmera.
