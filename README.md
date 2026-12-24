# 📖 Zine 📖

<p align="center">
<img src="/src/assets/readme-images/0-zine-cover.png" alt="Capa do Projeto Zine" width="100%"/>
</p>

> Rabisque o mundo. Dobre o resto. Uma ferramenta web minimalista para transformar suas fotos em fanzines físicos de 8 páginas.

O **Zine** nasceu do amor pela cultura DIY (Do It Yourself) e pelas publicações independentes. Ele resolve o maior problema de quem quer criar um zine em casa: **a matemática da impressão**. Você escolhe as fotos, e o Zine posiciona, gira e monta tudo em uma única folha A4 pronta para imprimir, cortar e dobrar.

---

## ⚡ Recursos

- **Upload em ordem de leitura:** envie até 8 fotos de uma vez (5 MB cada), por seleção ou arrastando. A segunda foto vai para a página 1, não para o verso.
- **Ajuste não destrutivo:** zoom, enquadramento, giro e espelhamento ficam salvos como ajustes. A foto original é preservada e pode ser reeditada quantas vezes você quiser.
- **Troca de ordem:** arraste páginas com o mouse ou use o modo "trocar ordem" por toque e teclado.
- **PDF pronto para imprimir:** folha A4 em paisagem, fileira superior girada em 180°, dobras, recorte e corte central marcados.
- **Prévia antes de baixar:** veja a capa do livrinho ou a folha A4 completa.
- **Guia de dobra ilustrado:** 5 passos desenhados, acessíveis de qualquer tela.
- **Tudo no navegador:** as fotos não são enviadas para nenhum servidor. Elas ficam em memória e somem ao recarregar a página.

---

## ✂️ Como montar seu zine

1. Recorte as margens da folha.
2. Dobre ao meio na horizontal.
3. Dobre as 4 colunas em sanfona.
4. Abra a folha e corte apenas a linha com tesoura no centro.
5. Dobre na horizontal de novo, empurre as pontas até abrir em cruz e feche como um livrinho.

---

## 🖊️ Linguagem visual

Duas cores e suas opacidades: papel `#f6f4ef` e tinta `#0038a8`. A tipografia é a `Martian Mono`. Os desenhos autorais foram feitos à mão, escaneados e usados com o traço original. As molduras são geradas em SVG com pequenas irregularidades, e as animações respeitam a preferência por movimento reduzido.

---

## 🧱 Arquitetura

| Caminho                     | Responsabilidade                                     |
| --------------------------- | ---------------------------------------------------- |
| `src/pages`                 | Home, editor e download                              |
| `src/components`            | Molduras, botões, modais, slots, editor e prévias    |
| `src/context`               | Estado das 8 páginas e ciclo de vida das imagens     |
| `src/lib/imageTransform.ts` | Matemática de enquadramento, giro e espelhamento     |
| `src/lib/zineLayout.ts`     | Rótulos, ordem da folha e ordem de leitura           |
| `src/lib/sheetGeometry.ts`  | Medidas da folha A4, usadas no PDF e na prévia       |
| `src/lib/zinePdf.ts`        | Montagem do PDF, carregada sob demanda com o `jsPDF` |
| `src/svgData`               | Traços autorais                                      |

**Tecnologias:** React, TypeScript, Vite, React Router, Framer Motion, jsPDF e Canvas API.

---

## 🚀 Rodando localmente

```bash
npm install
npm run dev
```

Outros comandos: `npm run build`, `npm run lint` e `npm run preview`.

---

Nascido do atrito entre o analógico e o pixel, e de um amor pela estética crua e imperfeita do "faça você mesmo".
Rabiscado pelas mãos de Pedro Paulo (PP). Desenvolvedor, designer e um artesão digital que transforma a rigidez do código em recortes, dobras e texturas táteis.

- 📧 **E-mail:** [spedrobreno.2012@hotmail.com](mailto:spedrobreno.2012@hotmail.com)
- 💼 **LinkedIn:** [linkedin.com/in/pp-oliveira](https://www.linkedin.com/in/pp-oliveira/)
