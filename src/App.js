import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import moonTexture from "./moon-texture.jpg";
import moonDisplacement from "./moon-displacement.jpg";
import { FaInstagram } from "react-icons/fa";
import { FaLocationDot } from "react-icons/fa6";
import "./App.css";

function App() {
  const canvasRef = useRef(null);
  const animationFrameId = useRef(null);
  // Set an initial active section (optional)
  const [activeNav, setActiveNav] = useState("whereishaus");
  const sections = ["whereishaus", "about", "gallery", "notifications", "pop-ups"];

  useEffect(() => {
    const scene = new THREE.Scene();
    const textureLoader = new THREE.TextureLoader();
    const texture = textureLoader.load(moonTexture);
    const displacementMap = textureLoader.load(moonDisplacement);

    const c_width = document.documentElement.clientWidth;
    const c_height = document.documentElement.clientHeight;

    // Sphere Geometry & Material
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

    // Lighting
    const light = new THREE.HemisphereLight(0xf5cfad, 0x201B17, 3);
    scene.add(light);

    // Camera Setup
    const camera = new THREE.PerspectiveCamera(25, c_width / c_height, 0.1, 100);
    camera.position.z = c_width <= 600 ? 40 : c_width <= 1024 ? 25 : 20;
    scene.add(camera);

    // Renderer Setup
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.domElement.style.position = "absolute";
    if (canvasRef.current) {
      canvasRef.current.appendChild(renderer.domElement);
    }

    // Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.enableZoom = false;

    // Function to track camera position and update the active navigation link.
    const trackCameraPosition = () => {
      // Get the current camera position.
      const cameraPosition = new THREE.Vector3();
      camera.getWorldPosition(cameraPosition);

      // Convert the camera's position to spherical coordinates.
      const spherical = new THREE.Spherical();
      spherical.setFromVector3(cameraPosition);

      // The azimuthal angle (theta) tells us the camera's rotation around the y-axis.
      // Ensure theta is within [0, 2π]:
      let theta = spherical.theta;
      if (theta < 0) theta += 2 * Math.PI;

      // Divide the full circle into equal segments based on the number of sections.
      const segmentAngle = (2 * Math.PI) / sections.length;
      const sectionIndex = Math.floor(theta / segmentAngle);
      const newActiveNav = sections[sectionIndex];

      // Update the state only if the active section has changed.
      setActiveNav((prev) => (prev !== newActiveNav ? newActiveNav : prev));
    };

    // Animation Loop
    const animate = () => {
      // Optionally, you can rotate the moon slightly for effect.
      mesh.rotation.y += 0.0005;

      // Track camera position each frame.
      trackCameraPosition();

      // Render the scene.
      renderer.render(scene, camera);
      controls.update();
      animationFrameId.current = requestAnimationFrame(animate);
    };
    animate();

    // Update Camera on Resize
    const updateCameraPosition = () => {
      camera.position.z = c_width <= 600 ? 40 : c_width <= 1024 ? 25 : 20;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    updateCameraPosition();
    window.addEventListener("resize", updateCameraPosition);

    // Cleanup Function
    return () => {
      window.removeEventListener("resize", updateCameraPosition);
      cancelAnimationFrame(animationFrameId.current);
      controls.dispose();
      renderer.dispose();
      texture.dispose();
      displacementMap.dispose();
      if (canvasRef.current) {
        canvasRef.current.removeChild(renderer.domElement);
      }
    };
  }, []); // Run only once on mount

  return (
    <div id="app-container">
      {/* Canvas */}
      <div id="canvas-container" ref={canvasRef}></div>

      {/* Navigation */}
      <nav className="main-nav">
        <ul>
          {sections.map((section) =>
            activeNav === section ? (
              <li key={section} className="active">
                <a href={`#${section}`}>
                  {section.charAt(0).toUpperCase() + section.slice(1)}
                </a>
              </li>
            ) : null
          )}
        </ul>
      </nav>

      {/* Footer Section */}
      <footer className="footer">
        <nav className="footer-links">
          <ul>
            <li><a href="#">FAQ</a></li>
            <li><a href="#">Terms</a></li>
            <li><a href="#">Privacy</a></li>
          </ul>
        </nav>

        {/* Social Media Icons */}
        <div className="social-icons">
          <a href="https://instagram.com/ceres.haus" target="_blank" rel="noopener noreferrer">
            <FaInstagram />
          </a>
          <a href="https://maps.app.goo.gl/tm4k3XsFypBg2GTD7" target="_blank" rel="noopener noreferrer">
            <FaLocationDot />
          </a>
        </div>
      </footer>
    </div>
  );
}

export default App;
