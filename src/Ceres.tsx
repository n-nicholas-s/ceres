import React, { useRef, useState, useEffect, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, useTexture } from "@react-three/drei";
import { Mesh, Spherical } from "three";
import "./App.css";

const ceresTextureSrc =
  "https://raw.githubusercontent.com/n-nicholas-s/RAW/main/moon.jpg";
const ceresDisplacementSrc =
  "https://raw.githubusercontent.com/n-nicholas-s/RAW/main/moon-displacement.jpg";

const sections = ["About", "Menu", "Wareishaus", "Keepsakes", "Collaborations"] as const;
type Section = typeof sections[number];

type MoonProps = {
  setActiveNav: React.Dispatch<React.SetStateAction<Section>>;
};

function Moon({ setActiveNav }: MoonProps) {
  const meshRef = useRef<Mesh>(null);
  const { camera } = useThree();

  const [texture, displacementMap] = useTexture([
    ceresTextureSrc,
    ceresDisplacementSrc,
  ]);
  

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.0002;
    }

    const spherical = new Spherical().setFromVector3(camera.position.clone());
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
        displacementScale={0.05}
        bumpMap={displacementMap}
        bumpScale={0.04}
      />
    </mesh>
  );
}

type SceneProps = {
  setActiveNav: React.Dispatch<React.SetStateAction<Section>>;
};

function Scene({ setActiveNav }: SceneProps) {
  const { camera } = useThree();

  useEffect(() => {
    let timeout: NodeJS.Timeout;

    const updateCameraZ = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        const width = window.innerWidth;
        camera.position.z = width <= 600 ? 40 : width <= 1024 ? 25 : 20;
      }, 150);
    };

    updateCameraZ();
    window.addEventListener("resize", updateCameraZ);
    return () => window.removeEventListener("resize", updateCameraZ);
  }, [camera]);

  return (
    <>
      <hemisphereLight args={[0xf5cfad, 0x201b17, 10]} />
      <Moon setActiveNav={setActiveNav} />
      <OrbitControls enableDamping enableZoom={false} enablePan={false} rotateSpeed={0.5} />
    </>
  );
}

export default function Ceres() {
  const [activeNav, setActiveNav] = useState<Section>("About");

  return (
    <div id="app-container">
      <Canvas
        camera={{ position: [0, 0, 20], fov: 25 }}
        style={{ position: "absolute", width: "100%", height: "100%" }}
      >
        <Scene setActiveNav={setActiveNav} />
      </Canvas>

      <nav className="main-nav">
        <ul>
          {sections.map((section) => (
            <li
              key={section}
              className={activeNav === section ? "active" : ""}
              aria-current={activeNav === section ? "page" : undefined}
            >
              <a href={`#${section}`}>
                {section.charAt(0).toUpperCase() + section.slice(1)}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
