
import { useState } from "react";
import usePersistentState from "../hooks/usePersistentState";
import { useRecipes } from "../context/RecipeContext";

function Planner() {
  const { planner, days, mealTypes, addMeal, removeMeal } = useRecipes();
  const [checkedItems, setCheckedItems] = usePersistentState(
  "checkedMealIngredients",
  []
);
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [selectedMeal, setSelectedMeal] = useState("Breakfast");
  const [recipeName, setRecipeName] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [prepTime, setPrepTime] = useState("");
  const [cookTime, setCookTime] = useState("");
  const [notification, setNotification] = useState("");

  function handleAddMeal(event) {
    event.preventDefault();

    if (recipeName.trim() === "") {
      return;
    }

    const recipe = {
      name: recipeName.trim(),
      ingredients: ingredients
        .split(",")
        .map((item) => item.trim())
        .filter((item) => item !== ""),
      prepTime: Number(prepTime) || 0,
      cookTime: Number(cookTime) || 0
    };

    addMeal(selectedDay, selectedMeal, recipe);

    setNotification(
      `${recipe.name} added to ${selectedDay} ${selectedMeal}!`
    );

    setTimeout(() => {
      setNotification("");
    }, 3000);

    setRecipeName("");
    setIngredients("");
    setPrepTime("");
    setCookTime("");
  }
    function handleRemoveMeal(day, meal) {
    const recipe = planner[day]?.[meal];

    if (recipe?.ingredients) {
      const groupId = `${day}-${meal}-${recipe.id || recipe.title || recipe.name}`;

      const ingredientIds = recipe.ingredients.map(
        (ingredient, index) =>
          `${groupId}-${index}-${ingredient.toLowerCase()}`
      );

      setCheckedItems((current) =>
        current.filter((id) => !ingredientIds.includes(id))
      );
    }

    removeMeal(day, meal);
  }

  return (
    <div className="planner-page">
      {notification && (
        <div className="planner-notification">
          ✓ {notification}
        </div>
      )}

      <div className="planner-header">
        <h1>Weekly Meal Planner</h1>
        <p>Plan your meals and organize your week.</p>
      </div>

      <form className="planner-form" onSubmit={handleAddMeal}>
        <h2>Add a Meal</h2>

        <label>Select Day</label>
        <select
          value={selectedDay}
          onChange={(event) => setSelectedDay(event.target.value)}
        >
          {days.map((day) => (
            <option key={day} value={day}>
              {day}
            </option>
          ))}
        </select>

        <label>Meal Type</label>
        <select
          value={selectedMeal}
          onChange={(event) => setSelectedMeal(event.target.value)}
        >
          {mealTypes.map((meal) => (
            <option key={meal} value={meal}>
              {meal}
            </option>
          ))}
        </select>

        <label>Recipe Name</label>
        <input
          type="text"
          placeholder="Enter recipe name"
          value={recipeName}
          onChange={(event) => setRecipeName(event.target.value)}
          required
        />

        <label>Ingredients</label>
        <input
          type="text"
          placeholder="Chicken, rice, onion"
          value={ingredients}
          onChange={(event) => setIngredients(event.target.value)}
        />

        <label>Preparation Time (minutes)</label>
        <input
          type="number"
          min="0"
          placeholder="e.g. 10"
          value={prepTime}
          onChange={(event) => setPrepTime(event.target.value)}
        />

        <label>Cooking Time (minutes)</label>
        <input
          type="number"
          min="0"
          placeholder="e.g. 20"
          value={cookTime}
          onChange={(event) => setCookTime(event.target.value)}
        />

        <button type="submit">Add to Planner</button>
      </form>

      <div className="weekly-plan">
        <h2>Your Weekly Meals</h2>

        <div className="days-grid">
          {days.map((day) => (
            <div className="day-card" key={day}>
              <h3>{day}</h3>

              {mealTypes.map((meal) => (
                <div className="meal-slot" key={meal}>
                  <h4>{meal}</h4>

                  {planner[day]?.[meal] ? (
                    <div className="planned-recipe">
                      <p>
                          {planner[day][meal].id ? (
                            <a className="planner-recipe-link" href={`#/recipe/${encodeURIComponent(planner[day][meal].id)}`}>
                              {planner[day][meal].title || planner[day][meal].name}
                            </a>
                          ) : (
                              planner[day][meal].title || planner[day][meal].name
                          )}
                      </p>

                      <div className="recipe-details">
                        {planner[day][meal].prepTime > 0 && (
                          <span>
                            Prep: {planner[day][meal].prepTime} min
                          </span>
                        )}

                        {planner[day][meal].cookTime > 0 && (
                          <span>
                            Cook: {planner[day][meal].cookTime} min
                          </span>
                        )}

                        {(planner[day][meal].prepTime > 0 ||
                          planner[day][meal].cookTime > 0) && (
                          <span>
                            Total: {
                              (planner[day][meal].prepTime || 0) +
                              (planner[day][meal].cookTime || 0)
                            } min
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        className="remove-recipe-btn"
                        onClick={() => handleRemoveMeal(day, meal)}
                        title="Remove planned meal"
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <p className="empty-meal">No meal planned</p>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Planner;
