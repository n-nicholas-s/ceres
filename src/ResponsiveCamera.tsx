import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { PerspectiveCamera } from "three";

export function ResponsiveCamera({ fov, loaded }: { fov: number; loaded: boolean }) {
  const { camera, size, gl } = useThree();

  useEffect(() => {
    if ("fov" in camera) {
      const perspectiveCam = camera as PerspectiveCamera;
      perspectiveCam.fov = fov;
      perspectiveCam.aspect = size.width / size.height;
      perspectiveCam.updateProjectionMatrix();
    }
  }, [fov, size.width, size.height, camera]);

  useEffect(() => {
    if (loaded) {
      setTimeout(() => {
        gl.setSize(window.innerWidth, window.innerHeight);
      }, 50);
    }
  }, [loaded, gl]);

  return null;
}
