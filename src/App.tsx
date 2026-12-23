import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig } from "framer-motion";
import SplashScreen from "./pages/SplashScreen";
import { ZineProvider } from "./context/ZineContext";
import DownloadScreen from "./pages/DownloadScreen";
import UploadScreen from "./pages/UploadScreen";

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <div className="stage">
      <AnimatePresence initial={false}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<SplashScreen />} />
          <Route path="/upload" element={<UploadScreen />} />
          <Route path="/download" element={<DownloadScreen />} />
        </Routes>
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ZineProvider>
        <BrowserRouter>
          <AnimatedRoutes />
        </BrowserRouter>
      </ZineProvider>
    </MotionConfig>
  );
}
