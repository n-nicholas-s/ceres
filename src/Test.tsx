import { useRef} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useTexture } from "@react-three/drei";
import { Mesh, RepeatWrapping } from "three";
import { Suspense } from "react";
import LoadingScreen from "./Preloader.tsx";

const ceresTextureSrc =
  "https://raw.githubusercontent.com/n-nicholas-s/RAW/main/moon.jpg";
const ceresDisplacementSrc =
  "https://raw.githubusercontent.com/n-nicholas-s/RAW/main/moon-displacement.jpg";


  // Define the Moon component
function Moon({ }) {
  // Create a ref for the mesh
  const meshRef = useRef<Mesh>(null);
  // Load textures for the moon
  const [texture, displacementMap] = useTexture([
    ceresTextureSrc,
    ceresDisplacementSrc,
  ]);
  
  texture.wrapS = texture.wrapT = RepeatWrapping;
  displacementMap.wrapS = displacementMap.wrapT = RepeatWrapping;
  
  // Use the useFrame hook to rotate the mesh
  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.0002;
    }
  });

  return (
    // Create a mesh with a sphere geometry and standard material
    <mesh ref={meshRef}>
      <sphereGeometry args={[3, 64, 64]} />
      <meshStandardMaterial
        map={texture}
        displacementMap={displacementMap}
        displacementScale={0.07}
        bumpMap={texture}
        bumpScale={0.05}
      />
    </mesh>
  );
}

// Define the Scene component
function Scene({}) {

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
        target={[0, 0, 0]}
        enableDamping
        enableZoom={false}
        enablePan={false}
        rotateSpeed={0.5}
      />
    </>
  );
}

// Define the main Ceres component
export default function Ceres() {
  return (

      <Canvas
        camera={{ position: [0, 0, 20], fov: 25 }}
        style={{ position: "fixed", top: 0, left: 0,  width: "100%", height: "100%"}}
      >
        <Suspense fallback={<LoadingScreen />}>
          <Scene/>
        </Suspense>
      </Canvas>

  );
}
