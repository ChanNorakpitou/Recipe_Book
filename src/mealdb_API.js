
const API = "https://www.themealdb.com/api/json/v1/1/";


export async function api(path) {
  const res = await fetch(API + path);
  if (!res.ok) throw new Error(`TheMealDB request failed (${res.status})`);
  return res.json();
}


export function mealToRecipe(meal) {
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const name = (meal[`strIngredient${i}`] || "").trim();
    const measure = (meal[`strMeasure${i}`] || "").trim();
    if (name) ingredients.push(`${measure} ${name}`.trim());
  }

  
  const steps = (meal.strInstructions || "")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s && !/^(step\s*)?\d+\.?$/i.test(s));

  return {
    id: meal.idMeal,
    title: meal.strMeal,
    area: meal.strArea || "",
    category: meal.strCategory || "",
    photo: meal.strMealThumb || "",
    youtube: meal.strYoutube || "",
    ingredients,
    steps,
  };
}
