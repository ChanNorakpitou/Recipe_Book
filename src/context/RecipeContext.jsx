
import { createContext, useContext } from "react";
import usePersistentState from "../hooks/usePersistentState";
import { mealToRecipe } from "../mealdb_API";

const RecipeContext = createContext(null);

export const days = [
  "Monday", "Tuesday", "Wednesday", "Thursday",
  "Friday", "Saturday", "Sunday"
];

export const mealTypes = ["Breakfast", "Lunch", "Dinner"];

function createEmptyPlanner() {
  return Object.fromEntries(
    days.map((day) => [
      day,
      Object.fromEntries(mealTypes.map((type) => [type, null]))
    ])
  );
}

export function normalizeRecipe(meal) {
  if (!meal) return null;

  if (meal.strMeal) return mealToRecipe(meal);

  const title = meal.title || meal.name || "Untitled recipe";

  const id = String(
    meal.id ||
    meal.idMeal ||
    title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
  );

  return {
    ...meal,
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
  // Weekly planner
  const [planner, setPlanner] = usePersistentState(
    "weeklyPlanner",
    createEmptyPlanner()
  );

  // Liked recipes
  const [likedRecipes, setLikedRecipes] = usePersistentState(
    "likedRecipes",
    []
  );

  // Shopping list
  const [shoppingRecipes, setShoppingRecipes] = usePersistentState(
    "shoppingRecipes",
    []
  );

  // User-created recipes
  const [customRecipes, setCustomRecipes] = usePersistentState(
    "customRecipes",
    []
  );

  // Add to weekly planner
  function addMeal(day, mealType, meal) {
    if (!days.includes(day) || !mealTypes.includes(mealType)) return;

    const recipe = normalizeRecipe(meal);

    setPlanner((current) => ({
      ...current,
      [day]: {
        ...(current[day] || {}),
        [mealType]: recipe,
      },
    }));
  }

  // Remove a planned meal
  function removeMeal(day, mealType) {
    addMeal(day, mealType, null);
  }

  // Like or unlike a recipe
  function toggleFavorite(meal) {
    const recipe = normalizeRecipe(meal);
    if (!recipe) return;

    setLikedRecipes((current) =>
      current.some((item) => String(item.id) === String(recipe.id))
        ? current.filter((item) => String(item.id) !== String(recipe.id))
        : [...current, recipe]
    );
  }

  // Add a custom recipe
  function addCustomRecipe(meal) {
    const recipe = normalizeRecipe(meal);

    if (!recipe) return;

    setCustomRecipes((current) => {
      const exists = current.some(
        (item) => String(item.id) === String(recipe.id)
      );

      if (exists) return current;

      return [...current, recipe];
    });
  }

  // Remove a custom recipe
  function removeCustomRecipe(recipeId) {
    setCustomRecipes((current) =>
      current.filter(
        (item) => String(item.id) !== String(recipeId)
      )
    );
  }

  // Add a recipe to the shopping list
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
    setShoppingRecipes((current) =>
      current.filter(
        (item) => String(item.id) !== String(recipeId)
      )
    );
  }

  // Share all application data and functions
  const value = {
    planner,
    days,
    mealTypes,
    addMeal,
    removeMeal,

    likedRecipes,
    toggleFavorite,

    customRecipes,
    addCustomRecipe,
    removeCustomRecipe,

    shoppingRecipes,
    addToShoppingList,
    removeShoppingRecipe,
  };

  return (
    <RecipeContext.Provider value={value}>
      {children}
    </RecipeContext.Provider>
  );
}

export function useRecipes() {
  const context = useContext(RecipeContext);

  if (!context) {
    throw new Error(
      "useRecipes must be used inside RecipeProvider"
    );
  }

  return context;
}


export function usePlanner() {
  return useRecipes();
}
