import { useRecipes } from "../context/RecipeContext";
import MealCard from "../components/MealCard";

export default function Liked() {
  const { likedRecipes, customRecipes } = useRecipes();

  return (
    <section className="saved-page">

      <header className="saved-page-header">
        <h1 className="font-serif-editorial">Saved Recipes</h1>
        <p>Your favourite meals and personal creations.</p>
      </header>


      <section className="liked-section">
        <h2>Liked Recipes</h2>

        {likedRecipes.length ? (
          <ul className="cards">
            {likedRecipes.map((recipe) => (
              <MealCard key={recipe.id} meal={recipe} />
            ))}
          </ul>
        ) : (
          <div className="saved-empty">
            <h3>No liked recipes yet</h3>
            <p>Browse Discover and save your favourite recipes.</p>

            <a className="discover-btn" href="#/discover">
              Explore recipes
            </a>
          </div>
        )}
      </section>

      <section className="custom-recipes-section">
        <h2>Custom Recipes</h2>

        {customRecipes.length ? (
          <ul className="cards">
            {customRecipes.map((recipe) => (
              <MealCard key={recipe.id} meal={recipe} />
            ))}
          </ul>
        ) : (
          <div className="saved-empty">
            <h3>No custom recipes added</h3>
            <p>Create and save your own recipes.</p>

            <a className="discover-btn" href="#/add-recipe">
              Add a recipe
            </a>
          </div>
        )}
      </section>

    </section>
  );
}