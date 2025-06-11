import React, { useRef, useState, useEffect, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls as DreiOrbitControls, useTexture } from "@react-three/drei";
import {
  Mesh,
  Spherical,
  MathUtils,
  RepeatWrapping,
  PerspectiveCamera,
} from "three";
import { OrbitControls as ThreeOrbitControls } from "three-stdlib";
import Preloader from "./Preloader.tsx";
import "./App.css";

const ceresTextureSrc = "https://raw.githubusercontent.com/n-nicholas-s/RAW/main/moon_final.jpg";
const ceresDisplacementSrc = "https://raw.githubusercontent.com/n-nicholas-s/RAW/main/moon_final.jpg";
const sectionIds = ["I.", "II.", "III.", "IV.", "V."] as const;
const sections = [
  "About Us",
  "Our Menu",
  "Wareisthehaus",
  "Our Keepsakes",
  "Collaborations",
] as const;
type Section = typeof sections[number];

type MoonProps = {
  setActiveNav: React.Dispatch<React.SetStateAction<Section>>;
  setCoords: React.Dispatch<React.SetStateAction<string>>;
};

function Sphere({ setActiveNav, setCoords }: MoonProps) {
  const meshRef = useRef<Mesh>(null);
  const { camera } = useThree();
  const prevCoordsRef = useRef<string>("");
  const prevSectionRef = useRef<Section | null>(null);

  const [texture, displacementMap] = useTexture([
    ceresTextureSrc,
    ceresDisplacementSrc,
  ]);

  texture.wrapS = texture.wrapT = RepeatWrapping;
  displacementMap.wrapS = displacementMap.wrapT = RepeatWrapping;

  const [angleOffset, setAngleOffset] = useState<{ theta: number; phi: number } | null>(null);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.0002;
    }

    const spherical = new Spherical().setFromVector3(camera.position.clone());

    if (!angleOffset) {
      const targetLat = 1.2874;
      const targetLon = 103.84899;
      const targetTheta = MathUtils.degToRad(targetLon);
      const targetPhi = MathUtils.degToRad(90 - targetLat);
      setAngleOffset({
        theta: spherical.theta - targetTheta,
        phi: spherical.phi - targetPhi,
      });
      return;
    }

    const correctedTheta = spherical.theta - angleOffset.theta;
    const correctedPhi = spherical.phi - angleOffset.phi;

    let rawLon = MathUtils.radToDeg(correctedTheta);
    if (rawLon > 180) rawLon -= 360;
    const rawLat = 90 - MathUtils.radToDeg(correctedPhi);

    const lat = (Math.abs(rawLat) > 89.999 ? 90 : Math.abs(rawLat)).toFixed(4);
    const lon = Math.abs(rawLon).toFixed(4);
    const latDir = rawLat >= 0 ? "N" : "S";
    const lonDir = rawLon >= 0 ? "E" : "W";
    const formatted = `${lat}° ${latDir}, ${lon}° ${lonDir}`;

    if (formatted !== prevCoordsRef.current) {
      setCoords(formatted);
      prevCoordsRef.current = formatted;
    }

    let thetaNormalized = spherical.theta % (2 * Math.PI);
    if (thetaNormalized < 0) thetaNormalized += 2 * Math.PI;
    const segmentAngle = (2 * Math.PI) / sections.length;
    const index = Math.floor((thetaNormalized + segmentAngle / 2) / segmentAngle) % sections.length;
    const newActive = sections[index];

    if (prevSectionRef.current !== newActive) {
      prevSectionRef.current = newActive;
      setActiveNav(newActive);
    }
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[3, 64, 64]} />
      <meshStandardMaterial
        map={texture}
        displacementMap={displacementMap}
        displacementScale={0}
        bumpMap={displacementMap}
        bumpScale={1}
      />
    </mesh>
  );
}

type SceneProps = {
  setActiveNav: React.Dispatch<React.SetStateAction<Section>>;
  setCoords: React.Dispatch<React.SetStateAction<string>>;
  setLoaded: React.Dispatch<React.SetStateAction<boolean>>;
  scrollAngle: number;
  setScrollAngle: React.Dispatch<React.SetStateAction<number>>;
};

function Scene({ setActiveNav, setCoords, setLoaded, scrollAngle, setScrollAngle }: SceneProps) {
  const controlsRef = useRef<ThreeOrbitControls>(null);
  const [isUserInteracting, setIsUserInteracting] = useState(false);

  useEffect(() => {
    setLoaded(true);
  }, [setLoaded]);

  useEffect(() => {
    if (!isUserInteracting && controlsRef.current) {
      controlsRef.current.setAzimuthalAngle(scrollAngle);
      controlsRef.current.update();
    }
  }, [scrollAngle, isUserInteracting]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const handleStart = () => setIsUserInteracting(true);
    const handleEnd = () => {
      setIsUserInteracting(false);
      setScrollAngle(controls.getAzimuthalAngle());
    };

    controls.addEventListener("start", handleStart);
    controls.addEventListener("end", handleEnd);

    return () => {
      controls.removeEventListener("start", handleStart);
      controls.removeEventListener("end", handleEnd);
    };
  }, [setScrollAngle]);

  return (
    <>
      <hemisphereLight args={[0xf5cfad, 0x201b17, 2.5]} />
      <directionalLight
        color={0xf5cfad}
        intensity={3}
        position={[5, 10, 10]}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.001} />
      <directionalLight
        color={0xf5cfad}
        intensity={0.4}
        position={[-5, -2, -5]}
      />
      <Sphere setActiveNav={setActiveNav} setCoords={setCoords} />
      <DreiOrbitControls
        ref={controlsRef}
        enableDamping
        enableZoom={false}
        enablePan={false}
        rotateSpeed={1}
        minPolarAngle={Math.PI / 2}
        maxPolarAngle={Math.PI / 2}
      />
    </>
  );
}

function ResponsiveCamera({ fov }: { fov: number }) {
  const { camera } = useThree();
  useEffect(() => {
    if ("fov" in camera) {
      (camera as PerspectiveCamera).fov = fov;
      camera.updateProjectionMatrix();
    }
  }, [fov, camera]);
  return null;
}

export default function Ceres() {
  const [activeNav, setActiveNav] = useState<Section>("About Us");
  const [coords, setCoords] = useState("1.2874° N, 103.84899° E");
  const [loaded, setLoaded] = useState(false);
  const [fov, setFov] = useState(100);
  const [scrollAngle, setScrollAngle] = useState(0);
  const [navVisible, setNavVisible] = useState(true);

  useEffect(() => {
    const width = window.innerWidth;
    if (width >= 1920) setFov(100);
    else if (width >= 1680) setFov(100);
    else if (width >= 1400) setFov(100);
    else if (width >= 810) setFov(100);
    else setFov(120);
    const resize = () => setFov(window.innerWidth < 810 ? 120 : 95);
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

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

  useEffect(() => {
    const handleScroll = (e: WheelEvent) => {
      setScrollAngle((prev) => prev + e.deltaY * 0.001);
    };
    window.addEventListener("wheel", handleScroll);
    return () => window.removeEventListener("wheel", handleScroll);
  }, []);

  useEffect(() => {
    window.parent.postMessage(
      { type: "coords", payload: coords },
      "*"
    );
  }, [coords])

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