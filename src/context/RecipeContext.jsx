import { createContext, useContext, useMemo } from "react";
import usePersistentState from "../hooks/usePersistentState";
import { mealToRecipe } from "../mealdb_API";

const RecipeContext = createContext(null);

export const days = [
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
];
export const mealTypes = ["Breakfast", "Lunch", "Dinner"];

function createEmptyPlanner() {
  return Object.fromEntries(
    days.map((day) => [day, Object.fromEntries(mealTypes.map((type) => [type, null]))])
  );
}

export function normalizeRecipe(meal) {
  if (!meal) return null;
  if (meal.strMeal) return mealToRecipe(meal);

  const title = meal.title || meal.name || "Untitled recipe";
  const id = String(meal.id || meal.idMeal || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));

  return {
    id,
    title,
    area: meal.area || "",
    category: meal.category || "",
    photo: meal.photo || meal.strMealThumb || "",
    youtube: meal.youtube || meal.strYoutube || "",
    ingredients: Array.isArray(meal.ingredients) ? meal.ingredients : [],
    steps: Array.isArray(meal.steps) ? meal.steps : [],
    prepTime: Number(meal.prepTime) || 0,
    cookTime: Number(meal.cookTime) || 0,
  };
}

export function RecipeProvider({ children }) {
  const [planner, setPlanner] = usePersistentState("weeklyPlanner", createEmptyPlanner());
  const [likedRecipes, setLikedRecipes] = usePersistentState("likedRecipes", []);
  const [shoppingRecipes, setShoppingRecipes] = usePersistentState("shoppingRecipes", []);

  function addMeal(day, mealType, meal) {
    if (!days.includes(day) || !mealTypes.includes(mealType)) return;
    const recipe = normalizeRecipe(meal);
    setPlanner((current) => ({
      ...current,
      [day]: { ...(current[day] || {}), [mealType]: recipe },
    }));
  }

  function removeMeal(day, mealType) {
    addMeal(day, mealType, null);
  }

  function toggleFavorite(meal) {
    const recipe = normalizeRecipe(meal);
    if (!recipe) return;
    setLikedRecipes((current) =>
      current.some((item) => String(item.id) === String(recipe.id))
        ? current.filter((item) => String(item.id) !== String(recipe.id))
        : [...current, recipe]
    );
  }

  function addToShoppingList(meal) {
    const recipe = normalizeRecipe(meal);
    if (!recipe) return;
    setShoppingRecipes((current) =>
      current.some((item) => String(item.id) === String(recipe.id))
        ? current
        : [...current, recipe]
    );
  }

  function removeShoppingRecipe(recipeId) {
    setShoppingRecipes((current) => current.filter((item) => String(item.id) !== String(recipeId)));
  }

  const value = useMemo(() => ({
    planner,
    days,
    mealTypes,
    addMeal,
    removeMeal,
    likedRecipes,
    toggleFavorite,
    shoppingRecipes,
    addToShoppingList,
    removeShoppingRecipe,
  }), [planner, likedRecipes, shoppingRecipes]);

  return <RecipeContext.Provider value={value}>{children}</RecipeContext.Provider>;
}

export function useRecipes() {
  const context = useContext(RecipeContext);
  if (!context) throw new Error("useRecipes must be used inside RecipeProvider");
  return context;
}

// Kept as a compatibility alias for the existing Planner and Shopping pages.
export function usePlanner() {
  return useRecipes();
}