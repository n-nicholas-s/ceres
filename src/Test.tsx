import React, { useRef, useState, useEffect, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, useTexture } from "@react-three/drei";
import { Mesh, Spherical } from "three";

const ceresTextureSrc =
  "https://raw.githubusercontent.com/n-nicholas-s/RAW/main/moon.jpg";
const ceresDisplacementSrc =
  "https://raw.githubusercontent.com/n-nicholas-s/RAW/main/moon-displacement.jpg";


function Moon({ }) {
  const meshRef = useRef<Mesh>(null);

  const [texture, displacementMap] = useTexture([
    ceresTextureSrc,
    ceresDisplacementSrc,
  ]);
  

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.0002;
    }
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


function Scene({}) {
  const { camera } = useThree();

  useEffect(() => {
    const updateCameraZ = () => {
      const width = window.innerWidth;
      camera.position.z = width <= 600 ? 40 : width <= 1024 ? 25 : 20;
    };

    updateCameraZ();
    window.addEventListener("resize", updateCameraZ);
    return () => window.removeEventListener("resize", updateCameraZ);
  }, [camera]);

  return (
    <>
      <hemisphereLight args={[0xf5cfad, 0x201b17, 4]} />
      <directionalLight
        color={0xf5cfad}
        intensity={5}
        position={[5, 10, 10]}
        castShadow
      />
      <Moon />
      <OrbitControls
        enableDamping
        enableZoom={false}
        enablePan={false}
        rotateSpeed={0.5}
      />
    </>
  );
}

export default function Ceres() {
  useEffect(() => {
    // Set body styles globally to eliminate scroll
    document.body.style.margin = "0";
    document.body.style.padding = "0";
    document.body.style.overflow = "hidden";
  }, []);

  return (
    <div id="app-container">
      <Canvas
        camera={{ position: [0, 0, 20], fov: 25 }}
        style={{ position: "absolute", width: "100%", height: "100%" }}
      >
        <Scene/>
      </Canvas>
      <nav className="main-nav">
        <ul>
        </ul>
      </nav>
    </div>
  );
}
