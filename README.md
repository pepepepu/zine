<p align="center"><img src="docs/banner.png" alt="Rabisque o mundo. Dobre o resto." width="100%" /></p>

<h1 align="center">zine</h1>

<p align="center">
  <strong>Rabisque o mundo. Dobre o resto.</strong><br />
  <sub>Transforme até 8 fotos em um PDF A4 pronto para imprimir, recortar e dobrar em um mini-zine.</sub>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-F6F4EF?style=flat-square&logo=react&logoColor=F6F4EF&labelColor=0038A8" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-6-F6F4EF?style=flat-square&logo=typescript&logoColor=F6F4EF&labelColor=0038A8" alt="TypeScript 6" />
  <img src="https://img.shields.io/badge/Vite-8-F6F4EF?style=flat-square&logo=vite&logoColor=F6F4EF&labelColor=0038A8" alt="Vite 8" />
  <img src="https://img.shields.io/badge/React_Router-7-F6F4EF?style=flat-square&logo=reactrouter&logoColor=F6F4EF&labelColor=0038A8" alt="React Router 7" />
  <img src="https://img.shields.io/badge/Framer_Motion-12-F6F4EF?style=flat-square&logo=framer&logoColor=F6F4EF&labelColor=0038A8" alt="Framer Motion 12" />
  <img src="https://img.shields.io/badge/jsPDF-4-F6F4EF?style=flat-square&labelColor=0038A8" alt="jsPDF 4" />
  <img src="https://img.shields.io/badge/Canvas-2D-F6F4EF?style=flat-square&labelColor=0038A8" alt="Canvas 2D" />
</p>

---

## A história

Todo mundo tem foto parada no celular que merecia virar papel. O problema é o caminho: abrir um diagramador, descobrir qual página fica de cabeça para baixo, errar a ordem e desistir na terceira impressão. O Zine nasceu para pular essa parte. Você escolhe as fotos, ele encaixa tudo em uma única folha A4 e, com um corte e algumas dobras, a folha vira uma revistinha de 8 páginas, sem cola e sem grampos. A cara é a de um caderno de escola: caneta esferográfica azul sobre papel creme, com traço torto, rabiscos feitos à mão e um rostinho de língua para fora no rodapé.

## O que ele faz

| | |
| --- | --- |
| **Montagem das 8 páginas** | Encaixa tudo em uma folha A4 e gira a fileira superior em 180°, para nenhuma página sair de ponta-cabeça. |
| **Upload múltiplo e arraste** | Envie várias fotos de uma vez ou arraste os arquivos para a grade. Elas entram na ordem de leitura, com até 5 MB cada. |
| **Reordenação livre** | Arraste as páginas no desktop ou use o modo "trocar ordem" no celular e no teclado. |
| **Ajuste não destrutivo** | Zoom de até 3×, enquadramento sem bordas vazias, girar, espelhar, resetar e trocar foto. O original fica guardado enquanto você edita. |
| **Páginas em branco** | Dá para gerar com menos de 8 fotos e desenhar o resto à mão depois de imprimir. |
| **Guia de dobra ilustrado** | Cinco passos desenhados dentro do app, que entram em cena em stop-motion. |
| **Prévia antes de baixar** | Alterne entre a capa e a folha A4 completa. |
| **PDF pronto para impressão** | A4 em paisagem, fotos em 314 dpi e guias só em azul esferográfico: recorte, dobra e corte central têm traços diferentes, com tesoura em vetor e passo a passo no topo. |

## Feito para o celular

O editor e a tela de download cabem inteiros em `100dvh`, sem rolar a página. Os botões têm pelo menos 44 px de altura de toque, e o ajuste da foto acompanha o dedo mesmo quando ele sai do quadro, com imagem nítida em tela retina.

O PDF começa a ser montado assim que a última tela abre. Quando você toca em "baixar meu zine", o arquivo já existe e o download sai direto do toque. Se o link foi aberto dentro do Instagram ou do Facebook, o app avisa e explica como continuar no navegador.

Tudo usa só duas cores: papel creme `#F6F4EF` e azul esferográfico `#0038A8`. O nome, os rabiscos e o rostinho foram desenhados à mão e escaneados.

## Privacidade e cuidado técnico

- **Tudo no navegador:** nenhuma foto sai do aparelho. Não tem servidor, não tem conta, e recarregar a página apaga tudo.
- **Memória sob controle:** cada página é exportada em 680×1020 px, o equivalente a 314 dpi no papel, para respeitar os limites de Canvas do celular.
- **Limpeza automática:** as URLs `blob:` são revogadas ao ajustar, trocar ou remover uma foto, ao começar um novo zine e ao sair da tela de download.
- **Carregamento leve:** o `jsPDF` só é baixado na tela final.
- **Erros sem surpresa:** arquivos inválidos, acima de 5 MB ou ilegíveis geram um aviso claro, sem derrubar o resto do zine.
- **Acessibilidade e movimento:** os modais fecham com Esc, prendem o foco e o devolvem ao sair. As animações respeitam `prefers-reduced-motion`.

## Por baixo do capô

| Interface & Render | Ferramentas & Deploy |
| --- | --- |
| React 19 + TypeScript 6 | Vite 8 |
| CSS com tokens e molduras SVG geradas de forma determinística | ESLint + typescript-eslint |
| Framer Motion 12 nas transições de tela | Martian Mono via Google Fonts |
| React Router 7 | Web App Manifest |
| Canvas 2D no editor e na exportação | Vercel: [make-my-zine.vercel.app](https://make-my-zine.vercel.app/) |
| jsPDF 4 sob demanda | |

---

<p align="center"><sub>Feito por <a href="https://ippod.vercel.app">Pedro Paulo</a>, com caneta azul, papel dobrado e uma tesoura sempre por perto.</sub></p>
