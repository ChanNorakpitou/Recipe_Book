
import { motion, useScroll, useMotionValueEvent } from "motion/react";
import { useState, useEffect } from "react";
import { Link, NavLink } from "react-router-dom";

export default function ScrollHideHeader() {
    const { scrollY } = useScroll();
    const [hidden, setHidden] = useState(false);

    // Theme preference
    const [theme, setTheme] = useState(() => {
        const saved = localStorage.getItem("recipe-theme");

        if (saved === "light" || saved === "dark") {
            return saved;
        }

        return window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light";
    });

    // Apply theme to the entire website
    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("recipe-theme", theme);
    }, [theme]);

    function toggleTheme() {
        setTheme(previous =>
            previous === "light" ? "dark" : "light"
        );
    }

    // Original scroll-hide animation
    useMotionValueEvent(scrollY, "change", (current) => {
        const previous = scrollY.getPrevious() ?? 0;

        if (current > previous && current > 150) {
            setHidden(true);
        } else {
            setHidden(false);
        }
    });

    const links = [
        { path: "/discover", label: "Discover" },
        { path: "/liked", label: "Saved Recipes" },
        { path: "/planner", label: "Planner" },
        { path: "/shopping", label: "Shopping List" },
        { path: "/add-recipe", label: "Add Recipe" },
    ];

    return (
        <motion.header
            className="scroll-header"
            initial={false}
            animate={{ y: hidden ? "-100%" : "0%" }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
        >
            <div className="scroll-header-inner">

                <Link to="/discover" className="brand-link">
                    Make-A-Meal
                </Link>

                <nav className="header-nav" aria-label="Main navigation">
                    {links.map(link => (
                        <NavLink
                            key={link.path}
                            to={link.path}
                            className={({ isActive }) =>
                                isActive ? "active" : ""
                        }
                        >
                            {link.label}
                        </NavLink>
                        ))}
                </nav>

                <button
                    type="button"
                    className="theme-toggle"
                    onClick={toggleTheme}
                    aria-label={theme === "light"
                        ? "Switch to dark mode"
                        : "Switch to light mode"}
                    title={theme === "light" ? "Dark mode" : "Light mode"}
                >
                    <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        {theme === "light" ? (
                            <path d="M20.9 13.35A9 9 0 0 1 10.65 3.1 9 9 0 1 0 20.9 13.35Z" />
                        ) : (
                            <>
                                <circle cx="12" cy="12" r="4" />
                                <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42" />
                            </>
                        )}
                    </svg>
                </button>

            </div>
        </motion.header>
    );
}