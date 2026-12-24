import { Link } from "react-router-dom";
import { ZineScribble } from "./InkArt";
import InkIcon from "./InkIcon";

interface ScreenNavProps {
  backTo: string;
  backLabel: string;
  onGuide: () => void;
}

export default function ScreenNav({
  backTo,
  backLabel,
  onGuide,
}: ScreenNavProps) {
  return (
    <nav className="screen-nav" aria-label="navegação">
      <Link to={backTo} className="ink-link screen-nav__item">
        <InkIcon name="back" size={16} />
        {backLabel}
      </Link>
      <Link
        to="/"
        className="screen-nav__scribble"
        aria-label="Voltar para o início"
      >
        <ZineScribble alive />
      </Link>
      <button
        type="button"
        className="ink-link screen-nav__item"
        onClick={onGuide}
      >
        <InkIcon name="fold" size={16} />
        como dobrar?
      </button>
    </nav>
  );
}
