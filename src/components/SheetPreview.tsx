import type { ZineSlots } from "../context/zineStore";
import { SCISSORS, SHEET, SHEET_CELLS } from "../lib/sheetGeometry";
import { ZineFace } from "./InkArt";
import InkFrame from "./InkFrame";

const percent = (value: number, total: number) => `${(value / total) * 100}%`;

export default function SheetPreview({ slots }: { slots: ZineSlots }) {
  const { width, height, left, right, top, bottom, middle, columns } = SHEET;
  const [cutStart, , cutEnd] = columns;

  return (
    <div
      className="ink-framed sheet-preview"
      role="img"
      aria-label="folha A4 com as 8 páginas, fileira de cima girada em 180 graus e corte no centro"
    >
      <InkFrame variant="box" fill="paper" strokeWidth={1.8} seed={23} />
      {SHEET_CELLS.map((cell) => {
        const slot = slots[cell.index];
        return (
          slot && (
            <img
              key={cell.index}
              src={slot.previewUrl}
              alt=""
              className={cell.upsideDown ? "sheet-preview__flipped" : undefined}
              style={{
                left: percent(cell.x, width),
                top: percent(cell.y, height),
                width: percent(cell.width, width),
                height: percent(cell.height, height),
              }}
            />
          )
        );
      })}
      <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
        <path className="sheet-preview__text" d="M76 10H221M66 14H231" />
        <path
          className="sheet-preview__trim"
          d={`M${left} ${top}H${right}V${bottom}H${left}Z`}
        />
        <path
          className="sheet-preview__fold"
          d={`${columns.map((x) => `M${x} ${top}V${bottom}`).join("")}M${left} ${middle}H${cutStart}M${cutEnd} ${middle}H${right}`}
        />
        <path
          className="sheet-preview__cut"
          d={`M${cutStart} ${middle}H${cutEnd}`}
        />
        <g className="sheet-preview__scissors">
          {SCISSORS.handles.map(([x, y]) => (
            <circle key={y} cx={x} cy={y} r={SCISSORS.radius} />
          ))}
          {SCISSORS.blades.map(([x1, y1, x2, y2]) => (
            <path key={y1} d={`M${x1} ${y1}L${x2} ${y2}`} />
          ))}
        </g>
      </svg>
      <div className="sheet-preview__face">
        <ZineFace />
      </div>
    </div>
  );
}
