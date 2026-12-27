import InkButton from "./InkButton";
import InkDialog from "./InkDialog";

interface RestartDialogProps {
  onClose: () => void;
  onRestart: () => void;
}

export default function RestartDialog({
  onClose,
  onRestart,
}: RestartDialogProps) {
  return (
    <InkDialog title="recomeçar?" onClose={onClose}>
      <p className="dialog__text">
        isso apaga deste aparelho as fotos, a ordem e os ajustes do zine atual.
        não dá para desfazer.
      </p>
      <div className="dialog__actions">
        <button type="button" className="ink-link" onClick={onClose}>
          cancelar
        </button>
        <InkButton strong seed={86} onClick={onRestart}>
          recomeçar
        </InkButton>
      </div>
    </InkDialog>
  );
}
