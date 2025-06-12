import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { PerspectiveCamera } from "three";

export function ResponsiveCamera({ fov }: { fov: number }) {
  const { camera } = useThree();
  useEffect(() => {
    if ("fov" in camera) {
      (camera as PerspectiveCamera).fov = fov;
      camera.updateProjectionMatrix();
    }
  }, [fov, camera]);
  return null;
}