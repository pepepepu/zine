import { AnimatePresence, motion } from "framer-motion";
import { useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import CtaButton from "../components/CtaButton";
import { ZineZ } from "../components/InkArt";
import RestartDialog from "../components/RestartDialog";
import ZineGuideDialog from "../components/ZineGuideDialog";
import { useZine } from "../context/zineStore";
import { pageVariants } from "../lib/motion";
import { SLOT_COUNT } from "../lib/zineLayout";

const randomOffset = () => Math.floor(Math.random() * 41) + 110;

const createZPosition = (): CSSProperties => {
  const vertical = `-${randomOffset()}px`;
  const horizontal = `-${randomOffset()}px`;
  return Math.random() > 0.5
    ? { top: vertical, left: horizontal }
    : { bottom: vertical, right: horizontal };
};

export default function SplashScreen() {
  const navigate = useNavigate();
  const { slots, clearZine } = useZine();
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isRestarting, setIsRestarting] = useState(false);
  const [zPosition] = useState(createZPosition);
  const filledCount = slots.filter((slot) => slot !== null).length;

  return (
    <motion.main
      className="splash"
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <div className="splash__art" aria-hidden="true">
        <div className="splash__z" style={zPosition}>
          <ZineZ style={{ height: "auto" }} />
        </div>
      </div>

      <header className="splash__header">
        <h1 className="splash__title">zine</h1>
        <p className="splash__tagline">rabisque o mundo. dobre o resto.</p>
      </header>

      <nav className="splash__actions" aria-label="começar">
        <CtaButton onClick={() => navigate("/upload")}>
          {filledCount > 0
            ? `continuar meu zine (${filledCount}/${SLOT_COUNT})`
            : "criar meu zine"}
        </CtaButton>
        {filledCount > 0 && (
          <button
            type="button"
            className="ink-link splash__about"
            onClick={() => setIsRestarting(true)}
          >
            recomeçar
          </button>
        )}
        <button
          type="button"
          className="ink-link splash__about"
          onClick={() => setIsGuideOpen(true)}
        >
          o que é um zine?
        </button>
      </nav>

      <AnimatePresence>
        {isGuideOpen && (
          <ZineGuideDialog
            key="guide"
            title="o que é um zine?"
            onClose={() => setIsGuideOpen(false)}
          />
        )}
        {isRestarting && (
          <RestartDialog
            key="restart"
            onClose={() => setIsRestarting(false)}
            onRestart={() => {
              clearZine();
              navigate("/upload");
            }}
          />
        )}
      </AnimatePresence>
    </motion.main>
  );
}
