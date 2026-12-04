import { useRecipes } from "../context/RecipeContext";
import { useState } from "react";
import { Link } from "react-router-dom";
import usePersistentState from "../hooks/usePersistentState";

function Shopping() {
    const [showCompleted, setShowCompleted] = useState(false);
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

    // Get recipes from the Weekly Planner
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

    // Get recipes added directly to the Shopping List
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

    // Toggle an individual ingredient
    function toggleItem(itemId) {
        setCheckedItems(current =>
            current.includes(itemId)
                ? current.filter(id => id !== itemId)
                : [...current, itemId]
        );
    }

    // Toggle all ingredients belonging to a recipe
    function toggleRecipe(group) {
        const ids = group.ingredients.map(ingredient => ingredient.id);

        setCheckedItems(current => {
            const allChecked = ids.every(id => current.includes(id));

            return allChecked
                ? current.filter(id => !ids.includes(id))
                : [...new Set([...current, ...ids])];
        });
    }

    // Remove a saved shopping recipe
    function removeGroup(group) {
        setCheckedItems(current =>
            current.filter(id =>
                !group.ingredients.some(ingredient => ingredient.id === id)
            )
        );

        removeShoppingRecipe(group.id.replace("shopping-", ""));
    }

    // Shopping statistics
    const totalIngredients = recipeGroups.reduce(
        (total, group) => total + group.ingredients.length,
        0
    );

    const purchasedCount = recipeGroups.reduce(
        (total, group) =>
            total + group.ingredients.filter(
                ingredient => checkedItems.includes(ingredient.id)
            ).length,
        0
    );

    const remainingCount = totalIngredients - purchasedCount;
    const visibleRecipeGroups = recipeGroups.filter(group =>
    showCompleted ||
    group.ingredients.length === 0 ||
    group.ingredients.some(ingredient =>
        !checkedItems.includes(ingredient.id)
    )
);

    const progress = totalIngredients > 0
        ? Math.round((purchasedCount / totalIngredients) * 100)
        : 0;

    return (
        <section className="shopping-page">

            {/* Page heading */}
            <header className="shopping-header">
                <span className="shopping-eyebrow">
                    Your kitchen
                </span>

                <h1>Shopping List</h1>

                <p>
                    Everything you need for your upcoming meals.
                </p>
            </header>

            {/* Shopping statistics */}
            <div className="shopping-summary">

                <div className="shopping-stat">
                    <span className="shopping-stat-label">
                        Total ingredients
                    </span>
                    <strong>{totalIngredients}</strong>
                </div>

                <div className="shopping-stat">
                    <span className="shopping-stat-label">
                        Purchased
                    </span>
                    <strong>{purchasedCount}</strong>
                </div>

                <div className="shopping-stat">
                    <span className="shopping-stat-label">
                        Remaining
                    </span>
                    <strong>{remainingCount}</strong>
                </div>

            </div>

            {/* Shopping progress */}
            <section className="shopping-progress-panel">

                <div className="shopping-progress-heading">
                    <h2>Shopping progress</h2>
                    <strong>{progress}%</strong>
                </div>

                <div
                    className="shopping-progress-track"
                    role="progressbar"
                    aria-label="Shopping progress"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                >
                    <div
                        className="shopping-progress-fill"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                <p>
                    {purchasedCount} of {totalIngredients} ingredients purchased
                </p>

            </section>

            {/* Recipe groups */}
            <section className="shopping-list">

                <div className="shopping-list-header">
                    <h2>My shopping list</h2>
                    <button
                        type="button"
                        className="text-button"
                        onClick={() => setShowCompleted(current => !current)}
                    >
                        {showCompleted ? "Hide completed" : "Show completed"}
                    </button>
                    <span>
                        {visibleRecipeGroups.length}{" "}
                        {visibleRecipeGroups.length === 1 ? "recipe" : "recipes"}
                    </span>
                </div>

                {visibleRecipeGroups.length > 0 ? (

                    <div className="recipe-shopping-groups">

                        {visibleRecipeGroups.map(group => {

                            const completedCount = group.ingredients.filter(
                                ingredient => checkedItems.includes(ingredient.id)
                            ).length;

                            const isCompleted =
                                group.ingredients.length > 0 &&
                                completedCount === group.ingredients.length;

                            return (
                                <article
                                    className={`recipe-shopping-card ${
                                        isCompleted ? "recipe-group-completed" : ""
                                    }`}
                                    key={group.id}
                                >

                                    <div className="recipe-shopping-header">

                                        <div className="recipe-shopping-info">

                                            <label className="recipe-title">
                                                <input
                                                    type="checkbox"
                                                    checked={isCompleted}
                                                    disabled={group.ingredients.length === 0}
                                                    onChange={() => toggleRecipe(group)}
                                                />

                                                <span>{group.name}</span>
                                            </label>

                                            <p className="recipe-meal-info">
                                                {group.day} · {group.mealType}
                                            </p>

                                        </div>

                                        <div className="recipe-header-actions">

                                            <span className={
                                                isCompleted
                                                    ? "recipe-completed"
                                                    : "recipe-progress"
                                            }>
                                                {completedCount}/{group.ingredients.length}
                                                {isCompleted ? " Completed" : " Purchased"}
                                            </span>

                                            {group.day === "Saved recipe" && (
                                                <button
                                                    type="button"
                                                    className="remove-recipe-btn"
                                                    onClick={() => removeGroup(group)}
                                                    aria-label={`Remove ${group.name}`}
                                                    title="Remove recipe"
                                                >
                                                    ×
                                                </button>
                                            )}

                                        </div>

                                    </div>

                                    <div className="recipe-ingredients">

                                        {group.ingredients.map(ingredient => {

                                            const isChecked = checkedItems.includes(
                                                ingredient.id
                                            );

                                            return (
                                                <label
                                                    className={`shopping-item ${
                                                        isChecked ? "shopping-item-checked" : ""
                                                    }`}
                                                    key={ingredient.id}
                                                >

                                                    <input
                                                        type="checkbox"
                                                        checked={isChecked}
                                                        onChange={() =>
                                                            toggleItem(ingredient.id)
                                                        }
                                                    />

                                                    <span className={
                                                        isChecked ? "item-purchased" : ""
                                                    }>
                                                        {ingredient.name}
                                                    </span>

                                                </label>
                                            );
                                        })}

                                    </div>

                                </article>
                            );
                        })}

                    </div>

                ) : (

                    <div className="empty-shopping">

                        <div className="empty-shopping-icon">
                            <svg
                                width="32"
                                height="32"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M3 9h18l-2 12H5L3 9Z" />
                                <path d="m7 9 5-7 5 7M9 13v4M15 13v4" />
                            </svg>
                        </div>

                        <h3>{totalIngredients > 0 ? "Shopping Complete!" : "Your shopping list is empty"}</h3>

                        <p>
                           {totalIngredients > 0 ? "You've purchased all your ingrediants" : "Add recipes from the discover page or the weekly planner."}
                        </p>

                        <Link to="/discover" className="shopping-browse-btn">
                            Browse recipes
                        </Link>

                    </div>

                )}

            </section>

        </section>
    );
}

export default Shopping;