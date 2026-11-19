
import { useRef } from "react";
import Discover from "./pages/Discover";
import ScrollHideHeader from "./components/useScrollHideHeader";
import { useGravityScroll } from "./hooks/useGravityScroll";

export default function App() {
  const mainRef = useRef(null);

  // Activate gravity scrolling
  useGravityScroll(mainRef);

  return (
    <div className="app-shell">

      {/* Animated header */}
      <ScrollHideHeader />

      {/* Main content */}
      <main className="app-main" ref={mainRef}>
        <Discover />
      </main>

    </div>
  );
}
