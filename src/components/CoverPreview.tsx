import type { ZineSlot } from "../context/zineStore";
import { ZineScript } from "./InkArt";
import InkFrame from "./InkFrame";

export default function CoverPreview({ slot }: { slot: ZineSlot | null }) {
  return (
    <div className="ink-framed cover-preview">
      <InkFrame variant="box" fill="paper" strokeWidth={1.8} seed={21} />
      {slot ? (
        <img src={slot.previewUrl} alt="capa do seu zine" />
      ) : (
        <div className="cover-preview__script">
          <ZineScript label="capa em branco com a palavra zine" />
        </div>
      )}
    </div>
  );
}
