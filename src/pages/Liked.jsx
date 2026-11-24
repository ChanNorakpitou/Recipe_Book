import { useRecipes } from "../context/RecipeContext";
import MealCard from "../components/MealCard";

export default function Liked() {
  const { likedRecipes } = useRecipes();
  return (
    <section className="saved-page">
      <header className="saved-page-header">
        <span className="discover-badge">YOUR PERSONAL COLLECTION</span>
        <h1 className="font-serif-editorial">Liked Recipes</h1>
        <p>Keep the dishes you love close at hand.</p>
      </header>
      {likedRecipes.length ? (
        <ul className="cards">
          {likedRecipes.map((recipe) => <MealCard key={recipe.id} meal={recipe} />)}
        </ul>
      ) : (
        <div className="saved-empty">
          <span aria-hidden="true">♡</span>
          <h2>No liked recipes yet</h2>
          <p>Browse Discover and tap Like on a recipe to save it here.</p>
          <a className="discover-btn" href="#/discover">Explore recipes</a>
        </div>
      )}
    </section>
  );
}