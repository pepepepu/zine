import { motion, AnimatePresence } from "framer-motion";
import { useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { ZineZ } from "../components/InkArt";
import InkFrame from "../components/InkFrame";
import InkIcon from "../components/InkIcon";
import { pageVariants } from "../lib/motion";

const randomOffset = () => Math.floor(Math.random() * 41) + 110;

const createZPosition = (): CSSProperties => {
  const vertical = `-${randomOffset()}px`;
  const horizontal = `-${randomOffset()}px`;
  return Math.random() > 0.5
    ? { top: vertical, left: horizontal, bottom: "0px", right: "0px" }
    : { bottom: vertical, right: horizontal, top: "0px", left: "0px" };
};

export default function SplashScreen() {
  const navigate = useNavigate();
  const [showInfo, setShowInfo] = useState(false);
  const [zPosition] = useState(createZPosition);

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{
        width: "100%",
        height: "100dvh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: "flex-start",
        padding: "60px 30px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <header style={{ zIndex: 1 }}>
        <h1
          style={{
            fontSize: "48px",
            color: "var(--ink)",
            fontWeight: "800",
            lineHeight: 1,
            marginBottom: "8px",
            textTransform: "uppercase",
            backgroundColor: "var(--paper)",
          }}
        >
          Zine
        </h1>
        <p
          style={{
            fontSize: "12px",
            backgroundColor: "var(--paper)",
            color: "var(--ink)",
            fontWeight: 700,
          }}
        >
          rabisque o mundo. dobre o resto.
        </p>
      </header>

      <div
        style={{
          position: "absolute",
          width: "200%",
          height: "auto",
          zIndex: 0,
          ...zPosition,
        }}
      >
        <ZineZ style={{ height: "auto" }} />
      </div>

      <footer
        style={{
          zIndex: 1,
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          alignItems: "flex-start",
        }}
      >
        <button
          onClick={() => navigate("/upload")}
          style={{
            fontSize: "18px",
            color: "var(--ink)",
            backgroundColor: "var(--paper)",
            fontWeight: "700",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            textTransform: "uppercase",
            border: "none",
            cursor: "pointer",
            padding: 0,
          }}
        >
          Criar meu zine
          <InkIcon name="arrow" size={24} />
        </button>

        <button
          onClick={() => setShowInfo(true)}
          style={{
            fontSize: "12px",
            color: "var(--ink)",
            backgroundColor: "var(--paper)",
            fontWeight: "700",
            textDecoration: "underline",
            border: "none",
            cursor: "pointer",
            padding: 0,
          }}
        >
          o que é um zine?
        </button>
      </footer>

      <AnimatePresence>
        {showInfo && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 50, x: "-50%" }}
            className="ink-framed"
            style={{
              position: "absolute",
              bottom: "40px",
              left: "50%",
              width: "300px",
              padding: "24px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 100,
            }}
          >
            <InkFrame variant="box" fill="paper" seed={3} />

            <button
              onClick={() => setShowInfo(false)}
              style={{
                position: "absolute",
                top: "12px",
                right: "12px",
                width: "24px",
                height: "24px",
                background: "transparent",
                border: "none",
                cursor: "pointer",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                zIndex: 2,
              }}
            >
              <InkIcon name="close" />
            </button>

            <p
              style={{
                color: "var(--ink)",
                fontWeight: 600,
                fontSize: "12px",
                lineHeight: "1.6",
                textAlign: "left",
                zIndex: 1,
                margin: 0,
              }}
            >
              Um zine (ou fanzine) é uma publicação independente, criativa e
              cheia de personalidade. Pense como uma mini revista dobrável feita
              do seu jeito, com imagens, colagens e criatividade.
              <br />
              <br />
              Este site foi criado para te ajudar a montar e organizar as
              páginas do seu zine de forma simples e divertida.
              <br />
              <br />
              <button
                onClick={() =>
                  window.open("https://cornucopeiac.vercel.app/home", "_blank")
                }
                style={{
                  color: "var(--ink)",
                  fontWeight: 800,
                  fontSize: "12px",
                  lineHeight: "1.6",
                  textAlign: "left",
                  zIndex: 1,
                  margin: 0,
                }}
              >
                pepe
              </button>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
