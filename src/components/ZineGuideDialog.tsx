import { AUTHOR_URL, TUTORIAL_URL } from "../lib/links";
import HowToSteps from "./HowToSteps";
import InkButton from "./InkButton";
import InkDialog from "./InkDialog";

interface ZineGuideDialogProps {
  title?: string;
  onClose: () => void;
}

export default function ZineGuideDialog({
  title = "como dobrar seu zine",
  onClose,
}: ZineGuideDialogProps) {
  return (
    <InkDialog title={title} onClose={onClose} wide closable scrapbook>
      <p className="dialog__text">
        um zine é uma revistinha de 8 páginas feita dobrando uma única folha A4,
        sem cola e sem grampos.
      </p>
      <HowToSteps />
      <InkButton strong seed={71} onClick={onClose}>
        entendi
      </InkButton>
      <div className="guide__links">
        <a
          className="ink-link"
          href={TUTORIAL_URL}
          target="_blank"
          rel="noreferrer"
        >
          prefere ver em vídeo? abrir no tiktok{"\u00a0"}↗
        </a>
        <a
          className="ink-link"
          href={AUTHOR_URL}
          target="_blank"
          rel="noreferrer"
        >
          pepe
        </a>
      </div>
    </InkDialog>
  );
}
