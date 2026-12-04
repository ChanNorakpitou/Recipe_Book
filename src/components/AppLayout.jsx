import { useEffect } from "react";
import {Routes, Route, Navigate, useLocation} from "react-router-dom";

import ScrollHideHeader from "./useScrollHideHeader";
import Discover from "../pages/Discover";
import Liked from "../pages/Liked";
import Planner from "../pages/Planner";
import Shopping from "../pages/Shopping";
import RecipeDetails from "../pages/RecipeDetails";
import AddRecipe from "../pages/AddRecipe";

export default function AppLayout() {
    const { pathname } = useLocation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    return (
        <div className="app-shell">

            <ScrollHideHeader />

            <main className="app-main" key={pathname}>
                <Routes>
                    <Route
                        path="/"
                        element={<Navigate to="/discover" replace />}
                    />

                    <Route path="/discover" element={<Discover />} />

                    <Route path="/liked" element={<Liked />} />

                    <Route path="/planner" element={<Planner />} />

                    <Route path="/shopping" element={<Shopping />} />

                    <Route path="/add-recipe" element={<AddRecipe />} />

                    <Route
                        path="/recipe/:recipeId"
                        element={<RecipeDetails />}
                    />

                    <Route
                        path="*"
                        element={<Navigate to="/discover" replace />}
                    />
                </Routes>
            </main>

        </div>
    );
}