import { useEffect, useRef, useState } from "react";
import Discover from "./pages/Discover";
import Planner from "./pages/Planner";
import { PlannerProvider } from "./context/PlannerContext";
import Shopping from "./pages/Shopping";
import Liked from "./pages/Liked";
import RecipeDetails from "./pages/RecipeDetails";
import ScrollHideHeader from "./components/useScrollHideHeader";
import ThemeProvider from "./components/theme-provider";
import { useGravityScroll } from "./hooks/useGravityScroll";
import { RecipeProvider } from "./context/RecipeContext";
import { ThemeProvider } from "./components/theme-provider";

const NAV_ITEMS = [
  { path: "/discover", label: "Discover" },
  { path: "/liked", label: "Liked Recipes" },
  { path: "/planner", label: "Weekly Planner" },
  { path: "/shopping", label: "Shopping List" },
];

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
      <button
        type="button"
        className="burger-trigger"
        aria-label="Open navigation menu"
        aria-expanded={menuOpen}
        aria-controls="main-nav-drawer"
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        >
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
        <span>Menu</span>
      </button>

      {menuOpen && (
        <div
          className="burger-backdrop"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        id="main-nav-drawer"
        className={`burger-drawer ${menuOpen ? "open" : ""}`}
        aria-label="Site navigation"
      >
        <div className="drawer-head">
          <strong>Menu</strong>
          <button
            type="button"
            className="drawer-close"
            aria-label="Close navigation menu"
            onClick={() => setMenuOpen(false)}
          >
            &times;
          </button>
        </div>

        <nav className="drawer-nav">
          {NAV_ITEMS.map((item) => {
            const isActive =
              route === item.path ||
              (item.path === "/discover" && route === "/");
            return (
              <a
                key={item.path}
                href={`#${item.path}`}
                className={`drawer-link ${isActive ? "active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      </aside>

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
