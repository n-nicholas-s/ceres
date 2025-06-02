// import { useRef, useState, Suspense } from "react"
// import { addPropertyControls, ControlType } from "framer"
// import { motion } from "framer-motion"
// import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber"

import React, { useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, ScrollControls, useTexture, useScroll, Scroll } from "@react-three/drei";
import moonTextureSrc from "./moon-texture.jpg";
import moonDisplacementSrc from "./moon-displacement.jpg";
import * as THREE from "three";
import "./App.css";

const sections = ["About", "Menu", "Wareishaus", "Keepsakes", "Collaborations"];

function Moon({ setActiveNav }) {
    const meshRef = useRef();
    const texture = useTexture(moonTextureSrc);
    const displacementMap = useTexture(moonDisplacementSrc);
    const { camera } = useThree();



    useFrame(() => {
        // Rotate the moon slightly
        if (meshRef.current) meshRef.current.rotation.y += 0.0005;


        const spherical = new THREE.Spherical();
        spherical.setFromVector3(camera.position.clone());

        let theta = spherical.theta;
        if (theta < 0) theta += 2 * Math.PI;

        const segmentAngle = (2 * Math.PI) / sections.length;
        const indexFromTheta = Math.floor(theta / segmentAngle);

        // Prefer scroll if it's moving, otherwise use drag
        const index = indexFromTheta;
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

function Scene({ setActiveNav }) {
    const { size, camera } = useThree();

    // Responsive camera Z distance
    React.useEffect(() => {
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
            <hemisphereLight args={[0xf5cfad, 0x201B17, 5]} />
            <Moon setActiveNav={setActiveNav} />
            <OrbitControls enableDamping enableZoom={false} enablePan={false} rotateSpeed={0.5} />
        </>
    );
}

export default function App() {
    const [activeNav, setActiveNav] = useState("About");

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
                            className={activeNav === section ? "active" : "hidden"}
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
