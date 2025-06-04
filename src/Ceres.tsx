import React, { useRef, useState, useEffect, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, useTexture } from "@react-three/drei";
import { Mesh, Spherical, MathUtils} from "three";
import Preloader from "./Preloader.tsx";
import "./App.css";

const backgroundImage = "https://raw.githubusercontent.com/n-nicholas-s/RAW/main/Background_compressed_2.jpg";

const ceresTextureSrc =
  "https://raw.githubusercontent.com/n-nicholas-s/RAW/main/moon.jpg";
const ceresDisplacementSrc =
  "https://raw.githubusercontent.com/n-nicholas-s/RAW/main/moon-displacement.jpg";

const sections = ["About", "Menu", "Wareishaus", "Keepsakes", "Collaborations"] as const;
type Section = typeof sections[number];

type MoonProps = {
  setActiveNav: React.Dispatch<React.SetStateAction<Section>>;
  setCoords: React.Dispatch<React.SetStateAction<string>>;
};

function Moon({ setActiveNav, setCoords }: MoonProps) {
  const meshRef = useRef<Mesh>(null);
  const { camera } = useThree();
  const prevCoordsRef = useRef<string>("");

  const [texture, displacementMap] = useTexture([
    ceresTextureSrc,
    ceresDisplacementSrc,
  ]);

  const [angleOffset, setAngleOffset] = useState<{ theta: number, phi: number } | null>(null);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.0002;
    }

    const spherical = new Spherical().setFromVector3(camera.position.clone());

    // Compute offset only once
    if (!angleOffset) {
      const currentTheta = spherical.theta;
      const currentPhi = spherical.phi;

      // Desired Ceres values
      const targetLat = 1.2874;
      const targetLon = 103.84899;
      const targetTheta = MathUtils.degToRad(targetLon);
      const targetPhi = MathUtils.degToRad(90 - targetLat);

      setAngleOffset({
        theta: currentTheta - targetTheta,
        phi: currentPhi - targetPhi,
      });

      return; // skip first frame update
    }

    // Apply correction
    const correctedTheta = spherical.theta - angleOffset.theta;
    const correctedPhi = spherical.phi - angleOffset.phi;

    // Ensure range is [-π, π]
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

    // Section switching uses uncorrected theta (real camera azimuth)
    let theta = spherical.theta % (2 * Math.PI);
    if (theta < 0) theta += 2 * Math.PI;
    const segmentAngle = (2 * Math.PI) / sections.length;
    const index = Math.floor((theta + segmentAngle / 2) / segmentAngle) % sections.length;
    const newActive = sections[index];
    setActiveNav((prev) => (prev !== newActive ? newActive : prev));
  });


  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[3, 64, 64]} />
      <meshStandardMaterial
        map={texture}
        displacementMap={displacementMap}
        displacementScale={0.07}
        bumpMap={displacementMap}
        bumpScale={0.05}
      />
    </mesh>
  );
}

type SceneProps = {
  setActiveNav: React.Dispatch<React.SetStateAction<Section>>;
  setCoords: React.Dispatch<React.SetStateAction<string>>;
  setLoaded: React.Dispatch<React.SetStateAction<boolean>>;
};

function Scene({ setActiveNav, setCoords, setLoaded }: SceneProps) {
  useEffect(() => {
    setLoaded(true);
  }, [setLoaded]);

  return (
    <>
      <hemisphereLight args={[0xf5cfad, 0x201b17, 10]} />
      <Moon setActiveNav={setActiveNav} setCoords={setCoords} />
      <OrbitControls enableDamping enableZoom={false} enablePan={false} rotateSpeed={0.5} />
    </>
  );
}

export default function Ceres() {
  const [activeNav, setActiveNav] = useState<Section>("About");
  const [coords, setCoords] = useState("1.2874° N, 103.84899° E"); // default to ceres coordinates
  const [loaded, setLoaded] = useState(false);


  return (
    <div id="app-container">
      <Canvas

        camera={{ position: [0, 0, 20], fov: 25 }}
        style={{ position: "absolute", width: "100%", height: "100%" }}
      >
        <Suspense fallback={<Preloader />}>
          <Scene setActiveNav={setActiveNav} setCoords={setCoords} setLoaded={setLoaded} />
        </Suspense>
      </Canvas>
      {loaded && (
        <>
          {/* Top bar with coords */}
          <div className="info-bar">
            <div className="info-left">
              <div className="label">Ceres Haus</div>
              <div className="coords">{coords}</div>
            </div>
            <div className="info-right">
              <div className="timezone">SGT {new Date().toLocaleTimeString()}</div>
            </div>
          </div>

          {/* Bottom bar with section nav */}
          <nav className="main-nav">
            <ul>
              {sections.map((section) => (
                <li
                  key={section}
                  className={activeNav === section ? "active" : "hidden"}
                  aria-current={activeNav === section ? "page" : undefined}
                >
                  <a href={`#${section}`}>
                    {section.charAt(0).toUpperCase() + section.slice(1)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}

    </div>

  );
}

