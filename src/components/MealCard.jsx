
export default function MealCard({ meal }) {
  return (
    <li className="card">
      <img
        className="card-img"
        src={meal.strMealThumb}
        alt={meal.strMeal}
        loading="lazy"
      />

      <div className="card-body">
        <h3>{meal.strMeal}</h3>
      </div>
    </li>
  );
}
