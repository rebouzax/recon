# Recon · Boca Juninhos

Primeiro capítulo jogável do Recon. Marcos lidera uma equipe que desenvolve um jogo sobre
acessibilidade. Ele recebe o pedido do cliente, escolhe com os devs o nível do puzzle,
testa a demo de investigação **A cópia desaparecida** e volta à sala para ouvir o relato de teste.

## Executar

Com Node.js 20.19+ da série 20, ou 22.12+:

```powershell
cd C:\projetos\webjogos\recon
npm ci
npm run dev
```

Abra <http://127.0.0.1:5173/>. Use `npm test` para verificar os fluxos e `npm run build`
para gerar a distribuição em `dist/`. Use `npm run preview` para servir a distribuição pelo Vite.

## Jogar por voz

Selecione **Ativar voz** e conceda ao navegador a permissão do microfone. Use **Comandos**
para consultar as frases de cada tela ou configurar um sinônimo. Alguns exemplos são
“Abrir e-mail”, “Chamar equipe”, “Escolher opção dois”, “Abrir jogo demo 1” e “Examinar bilhete”.
O áudio pode ser processado pelo serviço de reconhecimento do navegador. O Recon salva o
progresso e os sinônimos localmente. Os botões oferecem as mesmas ações por teclado, mouse ou toque.

## Publicar no GitHub Pages

No GitHub, abra **Settings → Pages** e escolha **GitHub Actions** em **Source**. O workflow
em `.github/workflows/deploy-pages.yml` executa os testes e publica `dist/` a cada push em
`main`. Também é possível iniciar o workflow manualmente pela aba **Actions**.

## Estrutura

- `src/models/` guarda o estado do capítulo.
- `src/viewmodels/` aplica as ações e determina quais estão disponíveis a cada etapa.
- `src/views/` contém a interface, o escritório em Three.js e a investigação em Canvas 2D.
- `src/services/` integra a voz e mapeia as modalidades de entrada para as mesmas ações do jogo.
