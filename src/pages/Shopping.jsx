
import { useRecipes } from "../context/RecipeContext";
import usePersistentState from "../hooks/usePersistentState";


function Shopping() {
  const {
  planner,
  shoppingRecipes,
  removeShoppingRecipe
} = useRecipes();

  const [checkedItems, setCheckedItems] = usePersistentState(
    "checkedMealIngredients",
    []
  );


  const recipeGroups = [];

  Object.entries(planner).forEach(([day, meals]) => {
    Object.entries(meals).forEach(([mealType, recipe]) => {
      if (recipe && recipe.ingredients) {
        const groupId = `${day}-${mealType}-${recipe.id || recipe.title || recipe.name}`;

        recipeGroups.push({
          id: groupId,
          name: recipe.title || recipe.name,
          day,
          mealType,
          ingredients: recipe.ingredients.map((ingredient, index) => ({
            id: `${groupId}-${index}-${ingredient.toLowerCase()}`,
            name: ingredient
          }))
        });
      }
    });
  });

  shoppingRecipes.forEach((recipe) => {
    if (recipe && recipe.ingredients) {
      const groupId = `shopping-${recipe.id}`;

      recipeGroups.push({
        id: groupId,
        name: recipe.title || recipe.name,
        day: "Saved recipe",
        mealType: "Shopping list",
        ingredients: recipe.ingredients.map((ingredient, index) => ({
          id: `${groupId}-${index}-${ingredient.toLowerCase()}`,
          name: ingredient
        }))
      });
    }
  });


  function toggleItem(itemId) {
    if (checkedItems.includes(itemId)) {
      setCheckedItems(checkedItems.filter((id) => id !== itemId));
    } else {
      setCheckedItems([...checkedItems, itemId]);
    }
  }

  function toggleRecipe(group) {
    const allChecked = group.ingredients.every((ingredient) =>
      checkedItems.includes(ingredient.id)
    );

    if (allChecked) {
      setCheckedItems(
        checkedItems.filter(
          (id) => !group.ingredients.some((ingredient) => ingredient.id === id)
        )
      );
    } else {
      const newItems = group.ingredients.map((ingredient) => ingredient.id);

      setCheckedItems([
        ...new Set([...checkedItems, ...newItems])
      ]);
    }
  }

  const totalIngredients = recipeGroups.reduce(
    (total, group) => total + group.ingredients.length,
    0
  );

  const purchasedCount = recipeGroups.reduce(
    (total, group) =>
      total +
      group.ingredients.filter((ingredient) =>
        checkedItems.includes(ingredient.id)
      ).length,
    0
  );

  return (
    <div className="shopping-page">
      <div className="shopping-header">
        <h1>Shopping List</h1>
        <p>Keep track of the ingredients you need for your meals.</p>
      </div>

      <div className="shopping-summary">
        <div>
          <h2>{totalIngredients}</h2>
          <p>Total Ingredients</p>
        </div>

        <div>
          <h2>{purchasedCount}</h2>
          <p>Purchased</p>
        </div>

        <div>
          <h2>{totalIngredients - purchasedCount}</h2>
          <p>Remaining</p>
        </div>
      </div>

      <div className="shopping-list">
        <div className="shopping-list-header">
          <h2>My Shopping List</h2>
          <span>{purchasedCount} / {totalIngredients} completed</span>
        </div>

        {recipeGroups.length > 0 ? (
          <div className="recipe-shopping-groups">
            {recipeGroups.map((group) => {
              const completedCount = group.ingredients.filter(
                (ingredient) => checkedItems.includes(ingredient.id)
              ).length;

              const isCompleted =
                group.ingredients.length > 0 &&
                completedCount === group.ingredients.length;

              return (
                <div className="recipe-shopping-card" key={group.id}>
                  <div className="recipe-shopping-header">
                    <label className="recipe-title">
                      <input
                        type="checkbox"
                        checked={isCompleted}
                        onChange={() => toggleRecipe(group)}
                        disabled={group.ingredients.length === 0}
                      />

                      <span className={isCompleted ? "item-purchased" : ""}>
                        {group.name}
                      </span>
                    </label>

                    <div className="recipe-header-actions">
                      <span className={isCompleted ? "recipe-completed" : "recipe-progress"}>
                        {completedCount}/{group.ingredients.length}
                        {isCompleted ? " Completed" : " Purchased"}
                      </span>

                      {group.day === "Saved recipe" && (
                        <button
                          type="button"
                          className="remove-recipe-btn"
                          onClick={() => {
                            setCheckedItems((current) =>
                              current.filter(
                                (id) => !group.ingredients.some((ingredient) => ingredient.id === id)
                              )
                            );

                            removeShoppingRecipe(group.id.replace("shopping-", ""));
                          }}
                          title="Remove recipe"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="recipe-meal-info">
                    {group.day} · {group.mealType}
                  </p>

                  <div className="recipe-ingredients">
                    {group.ingredients.map((ingredient) => {
                      const isChecked = checkedItems.includes(ingredient.id);

                      return (
                        <label
                          className="shopping-item"
                          key={ingredient.id}
                        >
                          <span>
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleItem(ingredient.id)}
                            />

                            <span className={isChecked ? "item-purchased" : ""}>
                              {ingredient.name}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-shopping">
            <h3>Your shopping list is empty</h3>
            <p>
              Add recipes through Discover or your Weekly Planner to see their ingredients here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Shopping;
