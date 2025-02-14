import React, { useEffect } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import moonTexture from "./moon-texture.jpg";
import moonDisplacement from "./moon-displacement.jpg";
import "./App.css";

function App() {
  useEffect(() => {
    // Scene
    const scene = new THREE.Scene();

    // Load Textures
    const textureLoader = new THREE.TextureLoader();
    const texture = textureLoader.load(moonTexture);
    const displacementMap = textureLoader.load(moonDisplacement);

    // Sphere Geometry
    const geometry = new THREE.SphereGeometry(3, 64, 64);
    const material = new THREE.MeshStandardMaterial({
      map: texture,
      displacementMap: displacementMap,
      displacementScale: 0.05,
      bumpMap: displacementMap,
      bumpScale: 0.04,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    // Light
    const light = new THREE.HemisphereLight(0xf5cfad, 0x002244, 3);
    scene.add(light);


    // Camera - Adjust Z position based on screen width
    const camera = new THREE.PerspectiveCamera(
      25,
      window.innerWidth / window.innerHeight 
    );

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.getElementById("canvas-container").appendChild(renderer.domElement);

    // Update camera position based on screen width
    function updateCameraPosition() {
      if (window.innerWidth <= 375) {
        camera.position.z = 40;
      } else if (window.innerWidth < 768) {
        camera.position.z = 30;
      } else if (window.innerWidth < 1024) {
        camera.position.z = 20;
      }
      else {
        camera.position.z = 18;
      }
    }

    // Run once on load
    updateCameraPosition();
    scene.add(camera);
  
    // Update dynamically on resize
    window.addEventListener('resize', () => {
        updateCameraPosition();
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.enableZoom = false;

    // Animation Loop
    const loop = () => {
      mesh.rotation.y += 0.001;
      renderer.render(scene, camera);
      controls.update();
      requestAnimationFrame(loop);
    };
    loop();

    // Cleanup
    return () => {
      document.getElementById("canvas-container").removeChild(renderer.domElement);
    };
  }, []);

  return <div id="canvas-container" />;
}

export default App;
