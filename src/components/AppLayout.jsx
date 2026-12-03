import { useRef } from "react";

import ScrollHideHeader from "./useScrollHideHeader";
import Discover from "../pages/Discover";
import Liked from "../pages/Liked";
import Planner from "../pages/Planner";
import Shopping from "../pages/Shopping";
import RecipeDetails from "../pages/RecipeDetails";
import AddRecipe from "../pages/AddRecipe";

import useRoute from "../hooks/useRoute";
import { useGravityScroll } from "../hooks/useGravityScroll";

export default function AppLayout() {
    const route = useRoute();
    const mainRef = useRef(null);

    useGravityScroll(mainRef);

    function renderPage() {
        const detailMatch = route.match(/^\/recipe\/([^/]+)$/);

        if (detailMatch) {
            return (
                <RecipeDetails
                    recipeId={decodeURIComponent(detailMatch[1])}
                />
            );
        }

        switch (route) {
            case "/liked":
                return <Liked />;

            case "/planner":
                return <Planner />;

            case "/shopping":
                return <Shopping />;
            
            case "/add-recipe":
                return <AddRecipe />;

            default:
                return <Discover />;
        }
    }

    return (
        <div className="app-shell">

            <ScrollHideHeader route={route} />

            <main
                className="app-main"
                ref={mainRef}
                key={route}
            >
                {renderPage()}
            </main>


        </div>
    );
}