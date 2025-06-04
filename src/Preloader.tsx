import { Html, useProgress } from "@react-three/drei";

export default function LoadingScreen() {
  const { progress } = useProgress();

  return (
    <Html fullscreen>
      <div style={styles.overlay}>
        <div style={styles.text}>{Math.floor(progress)}%</div>
      </div>
    </Html>
  );
}

const styles = {
  overlay: {
    position: "absolute" as const,
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    backgroundColor: "black",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10000,
  },
  text: {
    fontSize: "1rem",
    fontFamily: "monospace",
    color: "white",
    opacity: 0.9,
  },
};
