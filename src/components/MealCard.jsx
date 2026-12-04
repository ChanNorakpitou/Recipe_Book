import { useState } from "react";
import { normalizeRecipe, useRecipes } from "../context/RecipeContext";

export default function MealCard({ meal }) {
  const {
    days,
    mealTypes,
    addMeal,
    likedRecipes,
    toggleFavorite,
    addToShoppingList,
    shoppingRecipes,
    removeCustomRecipe
  } = useRecipes();

  const [showPlanner, setShowPlanner] = useState(false);
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [selectedMeal, setSelectedMeal] = useState("Dinner");

  const recipe = normalizeRecipe(meal);

  const isLiked = likedRecipes.some(
    (item) => String(item.id) === String(recipe.id)
  );

  const isInShoppingList = shoppingRecipes.some(
    (item) => String(item.id) === String(recipe.id)
  );

  function handlePlan(event) {
    event.preventDefault();

    addMeal(selectedDay, selectedMeal, recipe);

    window.alert(
      `"${recipe.title}" has been added to your Weekly Planner!\n\nDay: ${selectedDay}\nMeal: ${selectedMeal}`
    );

    setShowPlanner(false);
  }

  function handleShopping() {
    if (isInShoppingList) {
      window.alert(
        `"${recipe.title}" is already in your Shopping List!`
      );
      return;
    }

    addToShoppingList(recipe);

    window.alert(
      `"${recipe.title}" has been added to your Shopping List!\n\nYou can now find its ingredients in the Shopping List page.`
    );
  }

  function handleDelete() {
    removeCustomRecipe(recipe.id);
  }

  return (
    <li className="card velocity-card">
      {recipe.isCustom && (
          <button
              type="button"
              className="delete-recipe-btn"
              onClick={handleDelete}
              aria-label="Delete recipe"
              title="Delete recipe"
          >
              ×
          </button>
        )}

      {/* Recipe Image */}
      <a
        className="meal-card-link"
        href={`#/recipe/${encodeURIComponent(recipe.id)}`}
        aria-label={`View ${recipe.title} details`}
      >
        <img
          className="card-img"
          src={recipe.photo}
          alt={recipe.title}
          loading="lazy"
        />
      </a>

      <div className="card-body">

        <div>
          <h3>
            <a
              className="card-title-link"
              href={`#/recipe/${encodeURIComponent(recipe.id)}`}
            >
              {recipe.title}
            </a>
          </h3>

          <p className="meal-card-meta">
            {[recipe.area, recipe.category]
              .filter(Boolean)
              .join(" · ") || "Recipe inspiration"}
          </p>
        </div>
        
        {/* Recipe Actions */}
        <div className="meal-card-actions">

          <button
            type="button"
            className={`recipe-action ${isLiked ? "is-liked" : ""}`}
            onClick={() => toggleFavorite(recipe)}
            aria-pressed={isLiked}
          >
            
            {isLiked ? "Liked" : "Like"}
          </button>

          <button
            type="button"
            className="recipe-action"
            onClick={() => setShowPlanner((open) => !open)}
          >
            <span aria-hidden="true">＋</span>
            Plan
          </button>

          <button
            type="button"
            className="recipe-action"
            onClick={handleShopping}
          >
            <span aria-hidden="true">🛒</span>
            {isInShoppingList ? "In shopping list" : "Ingredients"}
          </button>

        </div>

        {/* Planner Form */}
        {showPlanner && (
          <form
            className="card-planner-form"
            onSubmit={handlePlan}
          >

            <label>
              Day

              <select
                value={selectedDay}
                onChange={(event) =>
                  setSelectedDay(event.target.value)
                }
              >
                {days.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Meal

              <select
                value={selectedMeal}
                onChange={(event) =>
                  setSelectedMeal(event.target.value)
                }
              >
                {mealTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>

            <div className="card-planner-buttons">

              <button
                type="submit"
                className="discover-btn"
              >
                Add to planner
              </button>

              <button
                type="button"
                className="text-button"
                onClick={() => setShowPlanner(false)}
              >
                Cancel
              </button>

            </div>

          </form>
        )}

      </div>
    </li>
  );
}