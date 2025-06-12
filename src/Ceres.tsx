import React, { useState, useEffect, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Scene } from "./Scene.tsx";
import { ResponsiveCamera } from "./ResponsiveCamera.tsx";
import { sectionIds, sections, Section } from "./constants.ts";
import { motion, AnimatePresence } from "framer-motion";
import "./App.css";

export default function Ceres() {
  const [activeNav, setActiveNav] = useState<Section>("About Us");
  const [coords, setCoords] = useState("1.2874° N, 103.84899° E");
  const [loaded, setLoaded] = useState(false);
  const [fov, setFov] = useState(100);
  const [scrollAngle, setScrollAngle] = useState(0);
  const [navVisible, setNavVisible] = useState(true);
  const params = new URLSearchParams(window.location.search);
  const hideNav = params.get("hideNav") === "true";
  const [isUserInteracting, setIsUserInteracting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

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
    let timeout: NodeJS.Timeout;
    const handleActivity = () => {
      setNavVisible(true);
      clearTimeout(timeout);
      timeout = setTimeout(() => setNavVisible(false), 4000);
    };
    window.addEventListener("mousemove", handleActivity);
    window.addEventListener("touchstart", handleActivity);
    window.addEventListener("wheel", handleActivity);
    return () => {
      window.removeEventListener("mousemove", handleActivity);
      window.removeEventListener("touchstart", handleActivity);
      window.removeEventListener("wheel", handleActivity);
      clearTimeout(timeout);
    };
  }, []);

  // Handle scroll events to update scroll angle
  useEffect(() => {
    const handleScroll = (e: WheelEvent) => {
      setScrollAngle((prev) => prev + e.deltaY * 0.002);
    };
    window.addEventListener("wheel", handleScroll);
    return () => window.removeEventListener("wheel", handleScroll);
  }, []);

  // // Redirect after 3 seconds if not interacting with the app
  // useEffect(() => {
  //   if (isUserInteracting || activeNav === "") return;

  //   const timeout = setTimeout(() => {
  //     setRedirecting(true);
  //     setTimeout(() => {
  //       const slug = activeNav.toLowerCase().replace(/\s+/g, '-');
  //       window.location.href = `https://cereshaus.framer.website/${slug}`;
  //     }, 1000); // allow 1s for fade-out transition
  //   }, 3000);

  //   return () => clearTimeout(timeout);
  // }, [activeNav, isUserInteracting]);

  // // Dynamic prefetch for current and next section
  // useEffect(() => {
  //   const index = sections.indexOf(activeNav);
  //   const slugsToPrefetch = [activeNav];

  //   if (index < sections.length - 1) {
  //     slugsToPrefetch.push(sections[index + 1]);
  //   }

  //   const links: HTMLLinkElement[] = [];

  //   for (const name of slugsToPrefetch) {
  //     const slug = name.toLowerCase().replace(/\s+/g, '-');
  //     const link = document.createElement("link");
  //     link.rel = "prefetch";
  //     link.href = `https://cereshaus.framer.website/${slug}`;
  //     link.as = "document";
  //     document.head.appendChild(link);
  //     links.push(link);
  //   }

  //   return () => {
  //     for (const link of links) {
  //       document.head.removeChild(link);
  //     }
  //   };
  // }, [activeNav]);

  // Post message to parent window with updated coordinates and active navigation
  useEffect(() => {
    const timeout = setTimeout(() => {
      window.parent.postMessage(
        { type: "ceresUpdate", payload: { coords, activeNav } },
        "*"
      );
    }, 100); // debounce by 100ms

    return () => clearTimeout(timeout);
  }, [coords, activeNav]);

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
                <motion.a
                  key={activeNav}
                  href="#"
                  onClick={() => {
                    window.parent.postMessage(
                      { type: "ceresLinkClick", payload: { section: activeNav } },
                      "*"
                    );
                  }}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.2 }}
                >
                  {activeNav}
                </motion.a>
              </AnimatePresence>
            </div>
          </nav>

        </>
      )}
      <div className={`fade-overlay ${redirecting ? "fade-out" : ""}`} />
    </div>
  );
}