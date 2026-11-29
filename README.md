# Recon · Boca Juninhos

Primeiro capítulo jogável do Recon. Marcos recebe e responde à proposta do Instituto Reconhecer
antes de decidir com a equipe o formato da investigação. Em **O roubo da Estrela de Âmbar**,
Marlote Golmes reúne pistas e depoimentos na Casa Velloria para recuperar a joia. A demo tem menu próprio, abertura em cinco quadros e personagens desenhados em sprites de 32 × 32 pixels.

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

No menu, **Start** inicia ou retoma o capítulo. Abra **Configurações → Ativar voz** e
conceda ao navegador a permissão do microfone. Use **Comandos**
para consultar as frases de cada tela ou configurar um sinônimo. Alguns exemplos são
"Abrir e-mail", "Enviar e-mail", "Chamar equipe", "Abrir jogo demo 1" e "Examinar vitrine".
O áudio pode ser processado pelo serviço de reconhecimento do navegador. O Recon salva o
progresso e os sinônimos localmente. Os botões oferecem as mesmas ações por teclado, mouse ou toque.

Na demo, diga **Bora investigar** para abrir a história, **Manda a próxima** para avançar ou
**Fala anterior** para rever um quadro. Experimente **Trocar uma ideia com a Célia** e
**Me dá uma luz** durante a investigação. A narração usa a síntese de fala do navegador em pt-BR.
O microfone volta a escutar ao fim de cada fala. **Silenciar narração** mantém as legendas e
os comandos falados. **Ouvir de novo** repete a fala atual. Durante a busca por pistas, **Menu do caso** permite rever a abertura e manter o caderno.

## Publicar no GitHub Pages

No GitHub, abra **Settings → Pages** e escolha **GitHub Actions** em **Source**. O workflow
em `.github/workflows/deploy-pages.yml` executa os testes e publica `dist/` a cada push em
`main`. Também é possível iniciar o workflow manualmente pela aba **Actions**.

## Estrutura

- `src/models/` guarda o estado do capítulo.
- `src/viewmodels/` aplica as ações e determina quais estão disponíveis a cada etapa.
- `src/views/` contém a interface, o escritório em Three.js e a investigação em Canvas 2D.
- `src/services/` integra a voz e mapeia as modalidades de entrada para as mesmas ações do jogo.

## Créditos

[Isometric office](https://sketchfab.com/3d-models/isometric-office-d31464eed8044190911b221648aca432)
de Companion_Cube, sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
O Recon usa a sala com personagens, animação da porta e tela do monitor adicionados no Three.js.
