import type { ReactNode } from "react";

interface Step {
  title: string;
  detail: string;
  drawing: ReactNode;
}

function Scissors({ transform }: { transform: string }) {
  return (
    <g transform={transform}>
      <circle className="line-art__paper" cx="-13" cy="-5" r="3.6" />
      <circle className="line-art__paper" cx="-13" cy="5" r="3.6" />
      <path className="line-art__line" d="M-9.8 -3.4L4 3.2M-9.8 3.4L4 -3.2" />
    </g>
  );
}

const STEPS: Step[] = [
  {
    title: "recorte as margens da folha",
    detail: "siga o tracejado de fora e guarde só o miolo com as 8 páginas.",
    drawing: (
      <>
        <path
          className="line-art__shade"
          d="M14 6.4L126.4 5L127 82.6L13.4 83.4Z"
        />
        <path className="line-art__paper" d="M27 17H113V71.6H27Z" />
        <path
          className="line-art__fold"
          d="M48.5 18V71M70 18V71M91.5 18V71M28 44.3H112"
        />
        <path className="line-art__cut" d="M27 17H113V71.6H27Z" />
        <Scissors transform="translate(47 17)" />
      </>
    ),
  },
  {
    title: "dobre ao meio na horizontal",
    detail: "junte a borda de cima com a de baixo e vinque bem.",
    drawing: (
      <>
        <path
          className="line-art__shade"
          d="M22 46L34 15.4L123.6 14.6L112 46Z"
        />
        <path
          className="line-art__fold"
          d="M44.5 45.4L56.4 15.4M67 45.4L78.8 15.2M89.5 45.4L101.2 15"
        />
        <path className="line-art__paper" d="M22 46H112L112.4 79L21.6 79.6Z" />
        <path className="line-art__fold" d="M44.5 47V79M67 47V79M89.5 47V79" />
        <path className="line-art__cut" d="M16 46H118" />
        <path
          className="line-art__line"
          d="M121 26C134 34 135 52 122 63M129.4 61.6L121.4 63.6L121.8 55.4"
        />
      </>
    ),
  },
  {
    title: "dobre as 4 colunas em sanfona",
    detail: "uma dobra para frente, outra para trás, como um leque.",
    drawing: (
      <>
        <path className="line-art__paper" d="M22 28L46 16V58L22 70Z" />
        <path className="line-art__shade" d="M46 16L70 28V70L46 58Z" />
        <path className="line-art__paper" d="M70 28L94 16V58L70 70Z" />
        <path className="line-art__shade" d="M94 16L118 28V70L94 58Z" />
        <path
          className="line-art__line"
          d="M3 46H15M10.6 41.8L15.4 46L10.6 50.4M137 46H125M129.4 41.8L124.6 46L129.4 50.4"
        />
      </>
    ),
  },
  {
    title: "corte apenas o pontilhado central",
    detail:
      "abra a folha. o corte fica só entre as duas colunas do meio: as pontas continuam inteiras.",
    drawing: (
      <>
        <path
          className="line-art__paper"
          d="M12 14.6L128 13.6L128.4 74.4L11.6 75Z"
        />
        <path className="line-art__wash" d="M41 14.6H99V74.4H41Z" />
        <path
          className="line-art__fold"
          d="M41 15V74M70 15V74M99 15V74M13 44.4H41M99 44.4H127"
        />
        <path className="line-art__strong" d="M41 44.4H99" />
        <path className="line-art__line" d="M41 38.6V50.2M99 38.6V50.2" />
        <Scissors transform="translate(74 44.4) scale(1.2)" />
      </>
    ),
  },
  {
    title: "dobre de novo, abra em cruz e feche",
    detail:
      "dobre na horizontal outra vez, empurre as pontas até o centro abrir em cruz e feche como um livrinho.",
    drawing: (
      <>
        <path className="line-art__shade" d="M21 34L38 19V45L21 60Z" />
        <path className="line-art__shade" d="M38 19L55 34V60L38 45Z" />
        <path className="line-art__paper" d="M11 34H21V60H11Z" />
        <path className="line-art__paper" d="M55 34H65V60H55Z" />
        <path className="line-art__paper" d="M21 34L38 49V75L21 60Z" />
        <path className="line-art__paper" d="M38 49L55 34V60L38 75Z" />
        <path
          className="line-art__line"
          d="M1 47H8M4.6 43.4L8.2 47L4.6 50.6M75 47H68M71.4 43.4L67.8 47L71.4 50.6"
        />
        <path
          className="line-art__line"
          d="M50 16C62 3 84 3 97 13.4M91.4 13.8L97.4 13.8L96.6 7.8"
        />
        <path className="line-art__shade" d="M98 22L103.4 17H138V67L133 72Z" />
        <path
          className="line-art__fold"
          d="M134.4 69.6L135.2 20.6M136.4 67.6L136.8 18.8"
        />
        <path className="line-art__paper" d="M98 22L133 21.4V72L98 72.6Z" />
        <path
          className="line-art__line"
          d="M106 33H124L106.6 49H125M106 59H118"
        />
      </>
    ),
  },
];

export default function HowToSteps() {
  return (
    <ol className="how-to">
      {STEPS.map(({ title, detail, drawing }, index) => (
        <li key={title} className="how-to__step">
          <svg
            viewBox="0 0 140 88"
            className="line-art how-to__drawing"
            aria-hidden="true"
            focusable="false"
          >
            {drawing}
          </svg>
          <div>
            <h3 className="how-to__title">
              {index + 1}. {title}
            </h3>
            <p className="how-to__detail">{detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
