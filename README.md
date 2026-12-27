<div align="center">
 
<img src="docs/banner.png" alt="Rabisque o mundo. Dobre o resto." width="100%" />
 
# zine: rabisque o mundo. dobre o resto
 
![Formato](https://img.shields.io/badge/FORMATO-A4_PAISAGEM-F6F4EF?style=for-the-badge&labelColor=0038A8)
![Páginas](https://img.shields.io/badge/P%C3%81GINAS-8-F6F4EF?style=for-the-badge&labelColor=0038A8)
![Impressão](https://img.shields.io/badge/IMPRESS%C3%83O-314_DPI-F6F4EF?style=for-the-badge&labelColor=0038A8)
![Engine](https://img.shields.io/badge/ENGINE-CANVAS_2D_%2B_JSPDF-F6F4EF?style=for-the-badge&labelColor=0038A8)
 
[Criar um zine](https://make-my-zine.vercel.app/) · [Portfólio](https://ippod.vercel.app)
 
<p align="center">
  <i>"Transforme até 8 fotos em um PDF A4 pronto para imprimir, recortar e dobrar em um mini-zine."</i>
</p>
 
</div>
 
---
 
## 📄 01. PAPEL & CANETA // O PROJETO
 
Todo mundo tem foto parada no celular que merecia virar papel. O problema é o caminho: abrir um diagramador, descobrir qual página fica de cabeça para baixo, errar a ordem e desistir na terceira impressão.
 
O **zine** nasceu para pular essa parte. Você escolhe as fotos, ele encaixa tudo em uma única folha A4 e, com um corte e algumas dobras, a folha vira uma revistinha de 8 páginas, sem cola e sem grampos.
 
A cara é a de um caderno de escola: caneta esferográfica azul `#0038A8` sobre papel creme `#F6F4EF`, e nenhuma outra cor. O nome, os rabiscos e o rostinho de língua para fora no rodapé foram desenhados à mão e escaneados.
 
---
 
## ⚡ 02. DA FOTO À DOBRA // FUNCIONALIDADES
 
* **Montagem das 8 Páginas:** Encaixa tudo em uma folha A4 e gira a fileira superior em 180°, para nenhuma página sair de ponta-cabeça.
* **Upload Múltiplo:** Várias fotos de uma vez, com até 30 MB e 50 megapixels cada, encaixadas na ordem de leitura. As maiores são reduzidas no próprio aparelho, sem perder nitidez na impressão.
* **Reordenação Livre:** As páginas trocam de lugar no desktop, no celular e no teclado.
* **Ajuste Não Destrutivo:** Zoom de até 3×, enquadramento sem bordas vazias, girar, espelhar, resetar e trocar foto. O ajuste pode ser refeito quantas vezes você quiser.
* **Zine Guardado:** Fotos, ordem e enquadramento ficam salvos no aparelho. Dá para fechar, voltar depois e continuar, ou recomeçar do zero.
* **Páginas em Branco:** Dá para gerar com menos de 8 fotos e desenhar o resto à mão depois de imprimir.
* **Guia de Dobra Ilustrado:** Cinco passos desenhados dentro do app, que entram em cena em stop-motion.
* **PDF Pronto para Impressão:** A4 em paisagem, fotos em 314 dpi e guias só em azul esferográfico. Recorte, dobra e corte central têm traços diferentes, com tesoura em vetor e passo a passo no topo.
* **Feito para o Celular:**
  * **Tela:** O editor e a tela de download cabem inteiros em `100dvh`, sem rolar a página, com botões de pelo menos 44 px de altura e imagem nítida em tela retina.
  * **Download:** O PDF começa a ser montado assim que a última tela abre, então o arquivo sai direto do toque.
  * **Instagram e Facebook:** Se o link foi aberto dentro desses apps, o zine avisa e explica como continuar no navegador.
 
---
 
## 🎛️ 03. CONTROLES & NAVEGAÇÃO
 
| Ação | Como fazer | O que acontece |
| :--- | :---: | :--- |
| **Adicionar fotos** | Escolher os arquivos ou arrastá-los para a grade | Entram na ordem de leitura |
| **Reordenar no desktop** | Arrastar a página | A página muda de posição |
| **Reordenar no celular e no teclado** | Modo *trocar ordem* | As páginas trocam de lugar sem arrastar |
| **Enquadrar a foto** | Arrastar dentro do quadro | O ajuste acompanha o dedo mesmo fora do quadro |
| **Conferir antes de baixar** | Alternar a prévia | Mostra a capa ou a folha A4 completa |
| **Fechar um modal** | `Esc` | O foco volta para onde estava |
| **Baixar** | Botão *baixar meu zine* | Salva o PDF pronto para imprimir |
| **Recomeçar** | Botão *recomeçar*, na tela inicial | Apaga o zine do aparelho, depois de confirmar |
 
---
 
## 🛡️ 04. PRIVACIDADE & CUIDADO TÉCNICO
 
1. **Tudo no navegador:** Nenhuma foto sai do aparelho. Não tem servidor nem conta: o zine fica no IndexedDB do navegador, que pode apagá-lo se você limpar os dados ou passar muito tempo sem abrir o site. Se não der para guardar, o app continua funcionando e avisa.
2. **Memória sob controle:** Cada página é exportada em 680×1020 px, o equivalente a 314 dpi no papel, para respeitar os limites de Canvas do celular. As fotos são abertas uma por vez e guardam pixels suficientes para manter essa resolução no zoom de 3×.
3. **Limpeza automática:** As URLs `blob:` são revogadas ao ajustar, trocar ou remover uma foto, ao começar um novo zine e ao sair da tela de download.
4. **Carregamento leve:** O `jsPDF` só é baixado na tela final.
5. **Erros sem surpresa:** Cada foto é aberta já no envio. A que o navegador não lê, como alguns HEIC, é recusada na hora, com a explicação do que fazer, e não ocupa página nem trava o PDF.
6. **Acessibilidade e movimento:** Os modais prendem o foco e o devolvem ao sair. As animações respeitam `prefers-reduced-motion`.
 
---
 
## 🛠️ 05. ESPECIFICAÇÕES TÉCNICAS // TECH STACK
 
* **Core:** React 19 + TypeScript 6 + Vite 8
* **Imagem & PDF:** Canvas 2D no editor e na exportação + jsPDF 4 sob demanda
* **Motion:** Framer Motion 12 nas transições de tela
* **Estilização:** CSS com tokens e molduras SVG geradas de forma determinística + Martian Mono via Google Fonts
* **Rotas:** React Router 7
* **Qualidade:** ESLint + typescript-eslint + Vitest + GitHub Actions
* **Instalação & Deploy:** Web App Manifest + Vercel
 
---
 
## ✏️ 06. DECISÕES // POR QUE É ASSIM
 
* **Duas cores:** Papel creme e azul esferográfico, como uma folha rabiscada na aula. A limitação dá unidade ao app e deixa a cor para as fotos.
* **Traço à mão:** O nome, os rabiscos e o rostinho saíram da caneta e foram escaneados. As molduras são tortas de propósito, para a tela parecer papel.
* **PDF gerado no navegador:** Suas fotos não precisam passar por servidor nenhum para virar zine.
 
---
 
## 🔒 07. LICENÇA & DIREITOS AUTORAIS
 
Este código e o projeto estão disponíveis apenas para visualização e avaliação de portfólio. **Todos os direitos são reservados a Pedro Paulo (2026).**
 
Sem autorização prévia e por escrito, **não é permitido**:
 
* Copiar, clonar, espelhar ou redistribuir o código, o layout, a direção de arte, os desenhos ou os assets;
* Modificar ou criar versões derivadas e templates a partir do projeto;
* Publicar ou hospedar o projeto, no todo ou em parte, para uso pessoal ou comercial.
 
**Pull Requests, issues e contribuições externas não são aceitos.**
 
---
 
<div align="center">
 
**Designed & Engineered by Pedro Paulo (Pepe) in Sergipe, Brazil**  
`Feito com caneta azul, papel dobrado e uma tesoura sempre por perto.`
 
[![GitHub](https://img.shields.io/badge/GITHUB-pepepepu-F6F4EF?style=flat-square&logo=github&logoColor=F6F4EF&labelColor=0038A8)](https://github.com/pepepepu)
[![LinkedIn](https://img.shields.io/badge/LINKEDIN-pp--oliveira-F6F4EF?style=flat-square&labelColor=0038A8)](https://www.linkedin.com/in/pp-oliveira/)
[![E-mail](https://img.shields.io/badge/EMAIL-pedropaulo127oliveira%40gmail.com-F6F4EF?style=flat-square&logo=gmail&logoColor=F6F4EF&labelColor=0038A8)](mailto:pedropaulo127oliveira@gmail.com)
 
</div>
 
