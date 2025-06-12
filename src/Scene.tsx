import React, { useRef, useState, useEffect } from "react";
import { OrbitControls as DreiOrbitControls } from "@react-three/drei";
import { OrbitControls as ThreeOrbitControls } from "three-stdlib";
import { Sphere } from "./Sphere.tsx";
import { Section } from "./constants.ts";

type SceneProps = {
  setActiveNav: React.Dispatch<React.SetStateAction<Section>>;
  setCoords: React.Dispatch<React.SetStateAction<string>>;
  setLoaded: React.Dispatch<React.SetStateAction<boolean>>;
  scrollAngle: number;
  setScrollAngle: React.Dispatch<React.SetStateAction<number>>;
  setIsUserInteracting: React.Dispatch<React.SetStateAction<boolean>>;
  isUserInteracting: boolean;
};

export function Scene({ setActiveNav, setCoords, setLoaded, scrollAngle, setScrollAngle, setIsUserInteracting, isUserInteracting}: SceneProps) {
  const controlsRef = useRef<ThreeOrbitControls>(null);

  // Set loaded state to true when the component mounts
  useEffect(() => {
    setLoaded(true);
  }, [setLoaded]);

  // Update the azimuthal angle of the controls when scrollAngle changes
  useEffect(() => {
    if (!isUserInteracting && controlsRef.current) {
      controlsRef.current.setAzimuthalAngle(scrollAngle);
      controlsRef.current.update();
    }
  }, [scrollAngle, isUserInteracting]);

  // Handle user interaction events to update the interaction state and scroll angle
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
      <directionalLight color={0xf5cfad} intensity={3} position={[5, 10, 10]} castShadow />
      <directionalLight color={0xf5cfad} intensity={0.4} position={[-5, -2, -5]} />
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
