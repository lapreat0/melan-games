# Melan Games

Hub de jogos rápidos para a turma, cada um no seu celular (Android e iPhone). Instala pelo navegador e funciona sem internet.

**15 jogos:** Guerra em Casa (tiro com a câmera), Cidade Dorme (o app narra), Caçada, Batatinha Frita, Impostor, Rabisco sem Fio, Casal Alinhado, Manada, Sintonia, De 1 a 100, Relâmpago, Lorota, Bomba, Na Testa e Stop.

**Instalar:** no Android, [baixe o aplicativo](https://github.com/lapreat0/melan-games/releases/latest/download/melan-games.apk). No iPhone, abra https://lapreat0.github.io/melan-games/ no Safari e use Compartilhar, Adicionar à Tela de Início.

## Como funciona
- Um celular cria a sala e vira o "servidor". Os outros ligam direto nele por WebRTC.
- **Com internet:** código de 4 letras ou QR com o link. O serviço do PeerJS só apresenta os aparelhos.
- **Sem internet:** pareamento por dois QR Codes, com todos no mesmo Wi-Fi ou hotspot.
- **Câmera:** o reconhecimento de pessoas (MediaPipe) roda no próprio celular. Nenhuma imagem sai do aparelho, só uma assinatura de cor da camisa.

## Desenvolvimento
```
npm install
npm run dev
npm run build
npm run publicar   # envia dist/ para a branch gh-pages
```
Perguntas, palavras e temas ficam em `src/jogos/banco.ts`.

Arte 3D: `blender -b -P arte/render.py -- <pasta>` e depois `node arte/otimizar.cjs <pasta>`.

Testes (com `npx vite preview --port 4173` aberto): `node testes/jogos.mjs impostor,casal`, `node testes/offline.mjs`, `node testes/queda.mjs`, `node testes/tiro.mjs <pasta com bus.jpg>`.

O APK (`android/`) é montado pelo GitHub Actions a cada push na main. Sons: créditos em `public/som/CREDITOS.md`.
