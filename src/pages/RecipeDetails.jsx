import { useEffect, useState } from "react";
import { api, mealToRecipe } from "../mealdb_API";

export default function RecipeDetails({ recipeId }) {
  const [recipe, setRecipe] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let active = true;
    setStatus("loading");
    api(`lookup.php?i=${encodeURIComponent(recipeId)}`)
      .then((data) => {
        if (!active) return;
        const meal = data.meals?.[0];
        setRecipe(meal || null);
        setStatus(meal ? "done" : "missing");
      })
      .catch((error) => {
        console.error(error);
        if (active) setStatus("error");
      });
    return () => { active = false; };
  }, [recipeId]);

  if (status === "loading") return <p className="status-row">Loading recipe details...</p>;
  if (status === "error") return <p className="error-box" role="alert">Couldn't load this recipe. Please try again.</p>;
  if (!recipe) return <div className="saved-empty"><h2>Recipe not found</h2><a href="#/discover">Back to Discover</a></div>;

  const details = mealToRecipe(recipe);
  return (
    <section className="recipe-details-page">
      <a className="back-link" href="#/discover">← Back to Discover</a>
      <div className="recipe-detail-hero">
        <img src={details.photo} alt={details.title} />
        <div>
          <span className="discover-badge">{[details.area, details.category].filter(Boolean).join(" · ") || "RECIPE"}</span>
          <h1 className="font-serif-editorial">{details.title}</h1>
          <p>{details.ingredients.length} ingredients</p>
        </div>
      </div>
      <div className="recipe-detail-columns">
        <section className="recipe-detail-panel">
          <h2>Ingredients</h2>
          <ul>{details.ingredients.map((ingredient, index) => <li key={`${index}-${ingredient}`}>{ingredient}</li>)}</ul>
        </section>
        <section className="recipe-detail-panel">
          <h2>Instructions</h2>
          <ol>{details.steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
        </section>
      </div>
      {details.youtube && <a className="discover-btn" href={details.youtube} target="_blank" rel="noreferrer">Watch preparation video</a>}
    </section>
  );
}