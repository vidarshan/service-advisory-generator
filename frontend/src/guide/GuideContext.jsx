import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { usePersona } from "../context/Persona";
import GuideBanner from "./GuideBanner";
import { playScenario, SCENARIO_TOTAL } from "./scenario";
import { runTour } from "./tour";

const GuideContext = createContext(null);

export function GuideProvider({ children }) {
  const navigate = useNavigate();
  const { setPersona, authorEmail } = usePersona();
  const [demoEnabled, setDemoEnabled] = useState(false);
  const demoRef = useRef(false); // read at call time, so callers holding an older startTour still see the latest value
  const [banner, setBanner] = useState(null); // { kind: "progress" | "info" | "error", text, step?, total? }
  const tourRef = useRef(null);
  const abortRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    api.get("/demo/config").then((r) => { demoRef.current = !!r.data.enabled; setDemoEnabled(demoRef.current); }).catch(() => {});
  }, []);

  const flash = useCallback((kind, text) => {
    clearTimeout(timerRef.current);
    setBanner({ kind, text });
    timerRef.current = setTimeout(() => setBanner(null), 5000);
  }, []);

  const startTour = useCallback(async () => {
    tourRef.current?.destroy();
    tourRef.current = await runTour({ navigate, setPersona, demoEnabled: demoRef.current });
  }, [navigate, setPersona]);

  const cancelScenario = useCallback(() => abortRef.current?.abort(), []);

  const runScenario = useCallback(async () => {
    if (abortRef.current) return; // already running
    tourRef.current?.destroy();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      await playScenario({
        navigate,
        setPersona,
        authorEmail,
        signal: controller.signal,
        onStep: (step, text) => setBanner({ kind: "progress", text, step, total: SCENARIO_TOTAL }),
      });
      flash("info", "Scenario complete. Try it yourself: submit a new advisory or switch persona.");
    } catch (e) {
      if (e?.name === "AbortError" || e?.code === "ERR_CANCELED") flash("info", "Scenario stopped.");
      else flash("error", e?.response?.data?.detail || "The scenario could not run. Try again in a moment.");
    } finally {
      abortRef.current = null;
    }
  }, [navigate, setPersona, authorEmail, flash]);

  const resetDemo = useCallback(async () => {
    try {
      await api.post("/demo/reset");
      setPersona("author");
      // full reload so every page shows the restored data
      window.location.assign(`${import.meta.env.BASE_URL}advisories`);
    } catch (e) {
      flash("error", e?.response?.data?.detail || "Could not reset the demo data.");
    }
  }, [setPersona, flash]);

  return (
    <GuideContext.Provider value={{ demoEnabled, startTour, runScenario, resetDemo, scenarioRunning: banner?.kind === "progress" }}>
      {children}
      <GuideBanner banner={banner} onStop={cancelScenario} onClose={() => setBanner(null)} />
    </GuideContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useGuide = () => useContext(GuideContext);
