
import { useState, useEffect } from "react";
import { api } from "../MealDB_API";
import MealCard from "../components/MealCard";

const common = ["a", "b", "c", "m", "p", "s", "t"];

export default function Discover() {
  const [meals, setMeals] = useState([]);
  const [status, setStatus] = useState("loading");

  const load = async () => {
    setStatus("loading");

    const start = Math.floor(Math.random() * common.length);

    try {
      for (let i = 0; i < common.length; i++) {
        const letter = common[(start + i) % common.length];

        const data = await api(`search.php?f=${letter}`);

        if (data.meals) {
          setMeals(data.meals);
          setStatus("done");
          return;
        }
      }

      setMeals([]);
      setStatus("done");
    } catch (error) {
      console.error(error);
      setMeals([]);
      setStatus("error");
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <section className="discover-section">

      <div className="discover-masthead">
        <div className="discover-masthead-copy">

          <span className="discover-badge">
            RECIPE INSPIRATION
          </span>

          <h2 className="discover-title">
            Discover dishes
          </h2>

          <p className="discover-subtitle">
            Explore a selection of dishes from{" "}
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

        <button
          className="discover-btn spring-button"
          onClick={load}
          disabled={status === "loading"}
        >
          {status === "loading"
            ? "Loading..."
            : "Show different dishes"}
        </button>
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
            <p className="muted">
              No dishes found. Try again.
            </p>
          )}

          <ul className="cards">
            {meals.map((meal) => (
              <MealCard
                key={meal.idMeal}
                meal={meal}
              />
            ))}
          </ul>
        </>
      )}

    </section>
  );
}
