import { useEffect, useState } from "react";
import { api, mealToRecipe } from "../mealdb_API";
import { Link, useParams } from "react-router-dom";
import { useRecipes } from "../context/RecipeContext";

export default function RecipeDetails() {
    const { recipeId } = useParams();
    const { customRecipes } = useRecipes();

    const [recipe, setRecipe] = useState(null);
    const [status, setStatus] = useState("loading");

    useEffect(() => {
        let active = true;

        setStatus("loading");

        // Check locally created recipes first
        const customRecipe = customRecipes.find(
            item => String(item.id) === String(recipeId)
        );

        if (customRecipe) {
            setRecipe(customRecipe);
            setStatus("done");
            return;
        }

        // Do not search the API for missing custom recipes
        if (recipeId.startsWith("custom-")) {
            setRecipe(null);
            setStatus("missing");
            return;
        }

        // Fetch normal recipes from TheMealDB
        api("lookup.php?i=" + encodeURIComponent(recipeId))
            .then(data => {
                if (!active) return;

                const meal = data.meals?.[0];

                setRecipe(meal ? mealToRecipe(meal) : null);
                setStatus(meal ? "done" : "missing");
            })
            .catch(error => {
                console.error(error);

                if (active) {
                    setStatus("error");
                }
            });

        return () => {
            active = false;
        };

    }, [recipeId, customRecipes]);

    if (status === "loading") {
        return (
            <p className="status-row">
                Loading recipe details...
            </p>
        );
    }

    if (status === "error") {
        return (
            <p className="error-box" role="alert">
                Couldn't load this recipe. Please try again.
            </p>
        );
    }

    if (!recipe) {
        return (
            <div className="saved-empty">
                <h2>Recipe not found</h2>
                <Link to="/liked">Back to Saved Recipes</Link>
            </div>
        );
    }

    return (
        <section className="recipe-details-page">

            <Link
                className="back-link"
                to={recipe.isCustom ? "/liked" : "/discover"}
            >
                {recipe.isCustom
                    ? "← Back to Saved Recipes"
                    : "← Back to Discover"}
            </Link>

            <div className="recipe-detail-hero">

                {recipe.photo && (
                    <img
                        src={recipe.photo}
                        alt={recipe.title}
                    />
                )}

                <div>
                    <span className="discover-badge">
                        {[recipe.area, recipe.category]
                            .filter(Boolean)
                            .join(" · ") || "Recipe"}
                    </span>

                    <h1 className="font-serif-editorial">
                        {recipe.title}
                    </h1>

                    <p>{recipe.ingredients.length} ingredients</p>
                </div>

            </div>

            <div className="recipe-detail-columns">

                <section className="recipe-detail-panel">
                    <h2>Ingredients</h2>

                    <ul>
                        {recipe.ingredients.map((ingredient, index) => (
                            <li key={index}>
                                {ingredient}
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="recipe-detail-panel">
                    <h2>Instructions</h2>

                    <ol>
                        {recipe.steps.map((step, index) => (
                            <li key={index}>
                                {step}
                            </li>
                        ))}
                    </ol>
                </section>

            </div>


        </section>
    );
}