import { useState, useEffect } from "react";
import { api } from "../mealdb_API";
import MealCard from "../components/MealCard";

// Common letters that have lots of dishes, so the page will never be empty
const common = ["a", "b", "c", "m", "p", "s", "t"];

export default function Discover() {
  const [meals, setMeals] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | done | error

  // Pick a random starting letter and load every dish that begins with it.
  // If that letter has no dishes, try the next one.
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
    } catch {
      setMeals([]);
      setStatus("error");
    }
  };

  // Load some dishes when the page opens
  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section>
      <h2>Discover dishes</h2>
      <p className="muted">
        A selection of dishes from <a href="https://www.themealdb.com" target="_blank" rel="noreferrer">TheMealDB</a>.
      </p>
      <button className="btn" onClick={load} disabled={status === "loading"}>Show different dishes</button>

      {status === "loading" && <p role="status">Loading…</p>}
      {status === "error" && <p className="err" role="alert">Couldn't reach TheMealDB. Check your internet connection and try again.</p>}
      {status === "done" && (
        <>
          {meals.length === 0 && <p>No dishes found. Try again.</p>}
          <ul className="cards">{meals.map((m) => <MealCard key={m.idMeal} meal={m} />)}</ul>
        </>
      )}
    </section>
  );
}
