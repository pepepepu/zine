import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import CoverPreview from "../components/CoverPreview";
import { ZineFace } from "../components/InkArt";
import InkButton from "../components/InkButton";
import InkDialog from "../components/InkDialog";
import InkFrame from "../components/InkFrame";
import InkIcon from "../components/InkIcon";
import ScreenNav from "../components/ScreenNav";
import SheetPreview from "../components/SheetPreview";
import ZineGuideDialog from "../components/ZineGuideDialog";
import { useZine, type ZineSlots } from "../context/zineStore";
import { downloadFile, isInAppBrowser } from "../lib/download";
import { pageVariants } from "../lib/motion";
import { useZinePdf } from "../lib/useZinePdf";
import { PDF_FILE_NAME } from "../lib/zinePdf";

type View = "cover" | "sheet";
type Dialog = "guide" | "browser" | "restart";

const VIEWS: { id: View; label: string }[] = [
  { id: "cover", label: "capa" },
  { id: "sheet", label: "folha A4" },
];

const HEADINGS = {
  working: "rabiscando...",
  ready: "seu zine está pronto!",
  error: "seu zine não ficou pronto",
};

function DownloadStage({ slots }: { slots: ZineSlots }) {
  const navigate = useNavigate();
  const { clearZine } = useZine();
  const { state, retry } = useZinePdf(slots);
  const [view, setView] = useState<View>("cover");
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const closeDialog = () => setDialog(null);

  const download = () => {
    if (state.status !== "ready") return;
    if (isInAppBrowser()) setDialog("browser");
    else downloadFile(state.url, PDF_FILE_NAME);
  };

  const restart = () => {
    clearZine();
    navigate("/upload");
  };

  return (
    <motion.main
      className="screen download"
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <ScreenNav
        backTo="/upload"
        backLabel="voltar e editar"
        onGuide={() => setDialog("guide")}
      />

      <h1 className="download__title" role="status">
        {HEADINGS[state.status]}
      </h1>

      <section className="download__stage" aria-label="prévia do zine">
        {state.status === "working" && (
          <div className="ink-framed cover-preview">
            <InkFrame variant="box" fill="paper" strokeWidth={1.8} seed={21} />
            <svg
              viewBox="0 0 100 150"
              className="download__scribble"
              aria-hidden="true"
            >
              <path
                pathLength="1"
                d="M 5,20 L 95,10 L 15,40 L 90,30 L 10,60 L 85,50 L 15,80 L 90,75 L 10,100 L 80,90 L 20,120 L 85,115 L 30,140 L 70,130 L 40,145 L 60,140"
              />
            </svg>
          </div>
        )}
        {state.status === "ready" &&
          (view === "cover" ? (
            <CoverPreview slot={slots[0]} />
          ) : (
            <SheetPreview slots={slots} />
          ))}
        {state.status === "error" && (
          <p role="alert" className="ink-framed download__error">
            <InkFrame variant="box" fill="paper" strokeWidth={1.8} seed={25} />
            {state.message}
          </p>
        )}
      </section>

      <section className="download__actions" aria-label="ações">
        {state.status === "error" ? (
          <>
            <InkButton strong seed={81} onClick={retry}>
              tentar novamente
            </InkButton>
            <Link to="/upload" className="ink-link">
              <InkIcon name="back" size={16} />
              voltar e editar
            </Link>
          </>
        ) : (
          <>
            <div
              className="download__views"
              role="group"
              aria-label="escolher prévia"
            >
              {VIEWS.map(({ id, label }, position) => (
                <InkButton
                  key={id}
                  seed={82 + position}
                  disabled={state.status !== "ready"}
                  aria-pressed={view === id}
                  onClick={() => setView(id)}
                >
                  {label}
                </InkButton>
              ))}
            </div>
            <InkButton
              strong
              seed={84}
              className="download__main"
              disabled={state.status !== "ready"}
              onClick={download}
            >
              baixar meu zine
            </InkButton>
            <button
              type="button"
              className="ink-link download__restart"
              onClick={() => setDialog("restart")}
            >
              gerar um novo zine
            </button>
          </>
        )}
      </section>

      <footer className="download__face">
        <ZineFace alive />
      </footer>

      <AnimatePresence>
        {dialog === "guide" && (
          <ZineGuideDialog key="guide" onClose={closeDialog} />
        )}
        {dialog === "browser" && (
          <InkDialog
            key="browser"
            title="abra no navegador"
            scrapbook
            onClose={closeDialog}
          >
            <p className="dialog__text">
              o navegador de dentro do instagram e do facebook bloqueia
              downloads. toque nos 3 pontinhos no canto da tela e escolha
              &ldquo;abrir no navegador&rdquo;. lá, envie as fotos de novo para
              baixar seu zine.
            </p>
            <InkButton strong seed={85} onClick={closeDialog}>
              entendi
            </InkButton>
          </InkDialog>
        )}
        {dialog === "restart" && (
          <InkDialog
            key="restart"
            title="começar de novo?"
            onClose={closeDialog}
          >
            <p className="dialog__text">
              isso vai apagar as fotos atuais para começar um novo zine.
              continuar?
            </p>
            <div className="dialog__actions">
              <button type="button" className="ink-link" onClick={closeDialog}>
                cancelar
              </button>
              <InkButton strong seed={86} onClick={restart}>
                começar novo
              </InkButton>
            </div>
          </InkDialog>
        )}
      </AnimatePresence>
    </motion.main>
  );
}

export default function DownloadScreen() {
  const { slots } = useZine();
  const [snapshot] = useState(slots);

  return snapshot.some((slot) => slot !== null) ? (
    <DownloadStage slots={snapshot} />
  ) : (
    <Navigate to="/upload" replace />
  );
}
