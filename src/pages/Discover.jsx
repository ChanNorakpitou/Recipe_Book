import { useState, useEffect } from "react";
import { api } from "../mealdb_API";
import MealCard from "../components/MealCard";

const common = ["a", "b", "c", "m", "p", "s", "t"];

export default function Discover() {
  const [meals, setMeals] = useState([]);
  const [areas, setAreas] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("");
  const [category, setCategory] = useState("");
  const [vegetarian, setVegetarian] = useState(false);
  const [spicy, setSpicy] = useState(false);

  const [status, setStatus] = useState("loading");

  // Load available countries and food categories
  useEffect(() => {
    const loadFilters = async () => {
      try {
        const [areaData, categoryData] = await Promise.all([
          api("list.php?a=list"),
          api("list.php?c=list"),
        ]);

        setAreas(
          (areaData.meals || [])
            .map((item) => item.strArea)
            .filter(Boolean)
            .sort()
        );

        setCategories(
          (categoryData.meals || [])
            .map((item) => item.strCategory)
            .filter(Boolean)
            .sort()
        );
      } catch (error) {
        console.error("Could not load filters:", error);
      }
    };

    loadFilters();
  }, []);

  // Search and filter recipes
  useEffect(() => {
    let active = true;

    const loadMeals = async () => {
      setStatus("loading");

      try {
        const requests = [];

        if (search.trim()) {
          requests.push(
            api(`search.php?s=${encodeURIComponent(search.trim())}`)
          );
        }

        if (country) {
          requests.push(
            api(`filter.php?a=${encodeURIComponent(country)}`)
          );
        }

        if (category) {
          requests.push(
            api(`filter.php?c=${encodeURIComponent(category)}`)
          );
        }

        if (vegetarian) {
          requests.push(
            api("filter.php?c=Vegetarian")
          );
        }

        let results = [];

        if (requests.length > 0) {
          const responses = await Promise.all(requests);

          // Find recipes that match every selected filter
          results = responses
            .map((response) => response.meals || [])
            .reduce((current, next) => {
              if (current === null) return next;

              const nextIds = new Set(
                next.map((meal) => meal.idMeal)
              );

              return current.filter((meal) =>
                nextIds.has(meal.idMeal)
              );
            }, null) || [];
        } else {
          // Load random recipes when no filters are selected
          const start = Math.floor(Math.random() * common.length);

          for (let i = 0; i < common.length; i++) {
            const letter = common[(start + i) % common.length];

            const data = await api(`search.php?f=${letter}`);

            if (data.meals) {
              results = data.meals;
              break;
            }
          }
        }

        // Spicy is a tag-based filter rather than a MealDB category.
        if (spicy && results.length > 0) {
          const details = await Promise.all(
            results.map((meal) =>
              api(`lookup.php?i=${meal.idMeal}`)
            )
          );

          results = details
            .map((result) => result.meals?.[0])
            .filter((meal) => {
              const tags = (meal?.strTags || "").toLowerCase();
              return tags.includes("spicy");
            });
        }

        if (active) {
          setMeals(results);
          setStatus("done");
        }
      } catch (error) {
        console.error(error);

        if (active) {
          setMeals([]);
          setStatus("error");
        }
      }
    };

    const timeout = setTimeout(loadMeals, 300);

    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [search, country, category, vegetarian, spicy]);

  const clearFilters = () => {
    setSearch("");
    setCountry("");
    setCategory("");
    setVegetarian(false);
    setSpicy(false);
  };

  const hasFilters =
    search.trim() || country || category || vegetarian || spicy;

  return (
    <section className="discover-section">

      {/* Discover Header */}
      <div className="discover-masthead">
        <div className="discover-masthead-copy">

          <span className="discover-badge">
            RECIPE INSPIRATION
          </span>

          <h2 className="discover-title">
            Discover dishes
          </h2>

          <p className="discover-subtitle">
            Find something delicious from{" "}
            <a
              className="discover-link"
              href="https://www.themealdb.com"
              target="_blank"
              rel="noreferrer"
            >
              TheMealDB
            </a>.
          </p>

        </div>
      </div>

      {/* Search Bar */}
      <div className="recipe-search-panel">

        <label className="recipe-search-box">

          <span className="search-icon">
            ⌕
          </span>

          <input
            type="search"
            placeholder="Search recipes by name..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            aria-label="Search recipes"
          />

          {search && (
            <button
              type="button"
              className="search-clear"
              onClick={() => setSearch("")}
            >
              ×
            </button>
          )}

        </label>

        {/* Filters */}
        <div className="recipe-filter-row">

          {/* Country Filter */}
          <label className="recipe-filter">

            <span>Country</span>

            <select
              value={country}
              onChange={(event) =>
                setCountry(event.target.value)
              }
            >
              <option value="">All countries</option>

              {areas.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}

            </select>

          </label>

          {/* Food Category Filter */}
          <label className="recipe-filter">

            <span>Food type</span>

            <select
              value={category}
              onChange={(event) =>
                setCategory(event.target.value)
              }
            >
              <option value="">All types</option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}

            </select>

          </label>

          {/* Spicy Filter */}
          <label className="vegetarian-filter">

            <input
              type="checkbox"
              checked={spicy}
              onChange={(event) =>
                setSpicy(event.target.checked)
              }
            />

            Spicy

          </label>

          {/* Vegetarian Filter */}
          <label className="vegetarian-filter">

            <input
              type="checkbox"
              checked={vegetarian}
              onChange={(event) =>
                setVegetarian(event.target.checked)
              }
            />

            Vegetarian

          </label>

          {/* Clear Filters */}
          {hasFilters && (
            <button
              type="button"
              className="clear-filters"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}

        </div>

        <p className="filter-hint">
          Combine search and filters to find your perfect recipe.
        </p>

      </div>

      {/* Recipe Results */}
      <div className="discover-results-heading">

        <h3>
          {hasFilters ? "Matching recipes" : "Explore recipes"}
        </h3>

        {status === "done" && (
          <span>
            {meals.length} recipes
          </span>
        )}

      </div>

      {status === "loading" && (
        <p className="status-row" role="status">
          <span className="status-dot"></span>
          Finding delicious dishes...
        </p>
      )}

      {status === "error" && (
        <p className="error-box" role="alert">
          Couldn't reach TheMealDB.
          Check your internet connection and try again.
        </p>
      )}

      {status === "done" && (
        <>
          {meals.length === 0 && (
            <div className="empty-recipes">

              <span>🍽️</span>

              <h3>No recipes found</h3>

              <p>
                Try another search or adjust your filters.
              </p>

              {hasFilters && (
                <button
                  className="discover-btn"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              )}

            </div>
          )}

          {meals.length > 0 && (
            <ul className="cards">

              {meals.map((meal) => (
                <MealCard
                  key={meal.idMeal}
                  meal={meal}
                />
              ))}

            </ul>
          )}
        </>
      )}

    </section>
  );
}