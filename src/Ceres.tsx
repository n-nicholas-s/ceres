import React, { useState, useEffect, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Scene } from "./Scene.tsx";
import { ResponsiveCamera } from "./ResponsiveCamera.tsx";
import Preloader from "./Preloader.tsx";
import { sectionIds, sections, Section } from "./constants.ts";
import "./App.css";

export default function Ceres() {
  const [activeNav, setActiveNav] = useState<Section>("About Us");
  const [coords, setCoords] = useState("1.2874° N, 103.84899° E");
  const [loaded, setLoaded] = useState(false);
  const [fov, setFov] = useState(100);
  const [scrollAngle, setScrollAngle] = useState(0);
  const [navVisible, setNavVisible] = useState(true);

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
      timeout = setTimeout(() => setNavVisible(false), 2000);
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
      setScrollAngle((prev) => prev + e.deltaY * 0.001);
    };
    window.addEventListener("wheel", handleScroll);
    return () => window.removeEventListener("wheel", handleScroll);
  }, []);

  // Post message to parent window with updated coordinates and active navigation
  useEffect(() => {
    window.parent.postMessage(
      { type: "ceresUpdate", payload: { coords, activeNav } },
      "*"
    );
  }, [coords, activeNav]);

  return (
    <div id="app-container">
      <Canvas camera={{ position: [0, 0, 5], fov }} style={{ width: "100%", height: "100%" }}>
        <Suspense fallback={<Preloader />}>
          <ResponsiveCamera fov={fov} />
          <Scene
            setActiveNav={setActiveNav}
            setCoords={setCoords}
            setLoaded={setLoaded}
            scrollAngle={scrollAngle}
            setScrollAngle={setScrollAngle}
          />
        </Suspense>
      </Canvas>

      {loaded && (
        <>
          <div className="info-bar">
            <div className="info-left">
              <div className="coords">{coords}</div>
            </div>
          </div>

          <nav className={`main-nav ${!navVisible ? "hidden" : ""}`}>
            <div className="nav-left">{sectionIds[sections.indexOf(activeNav)]}</div>
            <div className="nav-right">
              <a href={`https://cereshaus.framer.website/${activeNav.replace(/\s+/g, '')}`}>
                {activeNav}
              </a>
            </div>
          </nav>
        </>
      )}
    </div>
  );
}