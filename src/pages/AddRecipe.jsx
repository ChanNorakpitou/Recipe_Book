import { useState } from "react";
import { useRecipes } from "../context/RecipeContext";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

export default function AddRecipe() {
  const { addCustomRecipe } = useRecipes();
  const [title, setTitle] = useState("");
  const [area, setArea] = useState("");
  const [category, setCategory] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [steps, setSteps] = useState("");
  const [photo, setPhoto] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function handleImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    if (file.size > 500 * 1024) {
      setError("Please choose an image smaller than 500Kb.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => { setPhoto(String(reader.result)); setError(""); };
    reader.onerror = () => setError("The image could not be read. Try another file.");
    reader.readAsDataURL(file);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!title.trim() || !ingredients.trim() || !steps.trim()) {
      setError("Add a recipe name, ingredients, and instructions before saving.");
      return;
    }
    const recipe = {
      id: `custom-${Date.now()}`,
      title: title.trim(),
      area: area.trim(),
      category: category.trim() || "Homemade",
      photo,
      ingredients: ingredients.split("\n").map((item) => item.trim()).filter(Boolean),
      steps: steps.split("\n").map((item) => item.trim()).filter(Boolean),
      isCustom: true,
    };
    addCustomRecipe(recipe);
    toast.success("Recipe saved successfully!");
    navigate("/liked");
  }

  return (
    <section className="add-recipe-page">
      <header className="add-recipe-header">
        <h1 className="discover-title">Add your own recipe</h1>
        <p className="discover-subtitle">Save a family recipe or a new creation to your personal collection.</p>
      </header>

      <form className="add-recipe-form" onSubmit={handleSubmit}>
        <div className="add-recipe-form-heading">
          <h2>Recipe details</h2>
          <p>Fields marked with * are required.</p>
        </div>

        <label className="add-recipe-field">
          <span>Recipe name *</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Chicken soup" required maxLength={90} />
        </label>

        <div className="add-recipe-two-columns">
          <label className="add-recipe-field">
            <span>Origin / country</span>
            <input value={area} onChange={(e) => setArea(e.target.value)} placeholder="e.g. Cambodian" maxLength={50} />
          </label>
          <label className="add-recipe-field">
            <span>Category</span>
            <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Dinner" maxLength={50} />
          </label>
        </div>

        <label className="add-recipe-field">
          <span>Ingredients * <small>One ingredient per line</small></span>
          <textarea value={ingredients} onChange={(e) => setIngredients(e.target.value)}  rows={6} required />
        </label>

        <label className="add-recipe-field">
          <span>Instructions * <small>One step per line</small></span>
          <textarea value={steps} onChange={(e) => setSteps(e.target.value)}  rows={7} required />
        </label>

        <div className="add-recipe-field">
          <span>Recipe photo</span>
          <label className="image-upload-area">
            {photo ? <img src={photo} alt="Recipe preview" /> : <span className="image-upload-placeholder">＋<strong>Choose a photo</strong><small>JPG, PNG or WebP · up to 500Kb</small></span>}
            <input type="file" accept="image/*" onChange={handleImage} />
          </label>
          {photo && <button type="button" className="text-button" onClick={() => setPhoto("")}>Remove photo</button>}
        </div>

        {error && <p className="error-box" role="alert">{error}</p>}
        <div className="add-recipe-actions">
          <Link className="text-button" to="/discover">Cancel</Link>
          <button className="discover-btn" type="submit">Save recipe</button>
        </div>
      </form>
    </section>
  );
}
