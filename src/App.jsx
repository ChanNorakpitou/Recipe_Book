import { useEffect, useRef, useState } from "react";
import Discover from "./pages/Discover";
import Planner from "./pages/Planner";
import { PlannerProvider } from "./context/PlannerContext";
import Shopping from "./pages/Shopping";
import Liked from "./pages/Liked";
import RecipeDetails from "./pages/RecipeDetails";
import ScrollHideHeader from "./components/useScrollHideHeader";
import { useGravityScroll } from "./hooks/useGravityScroll";
import { RecipeProvider } from "./context/RecipeContext";
import { ThemeProvider } from "./components/theme-provider";



function getCurrentRoute() {
  return window.location.hash.replace(/^#/, "") || "/discover";
}

function RoutedApp() {
  const mainRef = useRef(null);
  const [route, setRoute] = useState(getCurrentRoute);
  const [menuOpen, setMenuOpen] = useState(false);
  useGravityScroll(mainRef);

  useEffect(() => {
    const handleRouteChange = () => {
      setRoute(getCurrentRoute());
      setMenuOpen(false);
    };
    window.addEventListener("hashchange", handleRouteChange);
    return () => window.removeEventListener("hashchange", handleRouteChange);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route]);

  const detailMatch = route.match(/^\/recipe\/([^/]+)$/);
  let page;
  if (detailMatch) page = <RecipeDetails recipeId={decodeURIComponent(detailMatch[1])} />;
  else if (route === "/planner") page = <Planner />;
  else if (route === "/shopping") page = <Shopping />;
  else if (route === "/liked") page = <Liked />;
  else page = <Discover />;

  return (
    <div className="app-shell">
      
      <ScrollHideHeader onToggleMenu={() => setMenuOpen((prev) => !prev)} />
      <main className="app-main" ref={mainRef} key={route}>
        {page}
      </main>
      <footer className="app-footer">Made for everyday cooking · Recipe data from TheMealDB</footer>
    </div>
  );
}

// import { PlannerProvider } from "./context/PlannerContext";
// import Planner from "./pages/Planner";
// import Shopping from "./pages/Shopping";

function App() {
  return (
    <ThemeProvider>
    <RecipeProvider>
      <PlannerProvider>
        <RoutedApp />
      </PlannerProvider>
    </RecipeProvider>
    </ThemeProvider>
  );
}

export default App;
