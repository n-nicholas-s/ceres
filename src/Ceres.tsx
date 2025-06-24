import React, { useState, useEffect, Suspense, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { Scene } from "./Scene.tsx";
import { ResponsiveCamera } from "./ResponsiveCamera.tsx";
import { sectionIds, sections, Section } from "./constants.ts";
import { motion, AnimatePresence } from "framer-motion";
import LoadingScreen from "./Preloader.tsx";
import "./App.css";

export default function Ceres() {
  const [activeNav, setActiveNav] = useState<Section>("");
  const [coords, setCoords] = useState("1.2874° N, 103.84899° E");
  const [loaded, setLoaded] = useState(false);
  const [fov, setFov] = useState(100);
  const [scrollAngle, setScrollAngle] = useState(0);
  const [navVisible, setNavVisible] = useState(false);
  const params = new URLSearchParams(window.location.search);
  const hideNav = params.get("hideNav") === "true";
  const [isUserInteracting, setIsUserInteracting] = useState(false);
  const navTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [showHint, setShowHint] = useState(true);
  const [hasInteracted, setHasInteracted] = useState(false);


  // Set initial FOV based on window width
  useEffect(() => {
    const width = window.innerWidth;
    if (width < 810) setFov(120);
    else setFov(100);
    const resize = () => setFov(window.innerWidth < 810 ? 120 : 95);
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  // Handle user activity to show/hide navigation
  useEffect(() => {
    const handleActivity = () => {
      setNavVisible(true);
      if (navTimeoutRef.current) clearTimeout(navTimeoutRef.current);
      navTimeoutRef.current = setTimeout(() => setNavVisible(false), 4000);
    };
    window.addEventListener("mousemove", handleActivity);
    window.addEventListener("touchstart", handleActivity);
    window.addEventListener("wheel", handleActivity, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleActivity);
      window.removeEventListener("touchstart", handleActivity);
      window.removeEventListener("wheel", handleActivity);
      if (navTimeoutRef.current) clearTimeout(navTimeoutRef.current);
    };
  }, []);

  // Show hint if user has not interacted
  useEffect(() => {
    if (isUserInteracting && !hasInteracted) {
      setHasInteracted(true);
      setShowHint(false);
    }
  }, [isUserInteracting, hasInteracted]);

  // Handle scroll events to update scroll angle
  useEffect(() => {
    let ticking = false;
    const handleScroll = (e: WheelEvent) => {
      if (!hasInteracted) {
        setHasInteracted(true);
        setShowHint(false);
      }
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollAngle((prev) => prev + e.deltaY * 0.002);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("wheel", handleScroll, { passive: true });
    return () => window.removeEventListener("wheel", handleScroll,);
  }, []);

  useEffect(() => {
    if (!navVisible && hasInteracted) {
      const timeout = setTimeout(() => {
        setShowHint(true);
        setHasInteracted(false); // allow future interactions to hide it again
      }, 500); // delay to avoid flashing immediately

      return () => clearTimeout(timeout);
    }
  }, [navVisible, hasInteracted]);

  // Redirect to active navigation section after 3 seconds of inactivity
  useEffect(() => {
    if (isUserInteracting || activeNav === "") return;
    const timeout = setTimeout(() => {
      window.parent.postMessage(
        { type: "ceresRedirect", payload: { section: activeNav } },
        "*"
      );
    }, 3000);

    return () => clearTimeout(timeout);
  }, [activeNav, isUserInteracting]);

  // Post message to parent window with updated coordinates and active navigation
  useEffect(() => {
    const timeout = setTimeout(() => {
      window.parent.postMessage(
        { type: "ceresUpdate", payload: { coords, activeNav } },
        "*"
      );
    });

    return () => clearTimeout(timeout);
  }, [coords, activeNav]);

  // Redirect when user presses pointer down anywhere on the screen and nav is visible
  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      if (!activeNav || !navVisible) return;
      console.log(`Redirecting to ${activeNav} section`);
      window.parent.postMessage(
        { type: "ceresRedirect", payload: { section: activeNav } },
        "*"
      );
    };

    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, [activeNav, navVisible]);



  return (
    <div id="app-container">
      <Canvas camera={{ position: [0, 0, 5], fov }} style={{ width: "100%", height: "100%" }}>
        <Suspense fallback={null}>
          <ResponsiveCamera fov={fov} />
          <Scene
            setActiveNav={setActiveNav}
            setCoords={setCoords}
            setLoaded={setLoaded}
            scrollAngle={scrollAngle}
            setScrollAngle={setScrollAngle}
            setIsUserInteracting={setIsUserInteracting}
            isUserInteracting={isUserInteracting}
          />
        </Suspense>
      </Canvas>

      {loaded && !hideNav && (
        <>
          <nav className={`main-nav ${!navVisible ? "hidden" : ""}`}>
            <div className="nav-left">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeNav}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.2 }}
                >
                  {sectionIds[sections.indexOf(activeNav)]}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="nav-right">
              <AnimatePresence mode="wait">
                <motion.button
                  key={activeNav}
                  onClick={(e) => {
                    e.preventDefault()
                    window.parent.postMessage(
                      { type: "ceresRedirect", payload: { section: activeNav } },
                      "*"
                    )
                  }}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.2 }}
                  className="nav-button"
                >
                  {activeNav}
                </motion.button>
              </AnimatePresence>
            </div>
          </nav>

          <AnimatePresence>
            {showHint && (
              <motion.div
                key="scroll-hint"
                className="scroll-hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.4 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
              >
                Drag / Scroll to explore
              </motion.div>
            )}
          </AnimatePresence>

        </>
      )}

    </div>
  );
}