
import { createContext, useContext } from "react";
import usePersistentState from "../hooks/usePersistentState";

const PlannerContext = createContext(null);

const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

const mealTypes = ["Breakfast", "Lunch", "Dinner"];

const initialPlanner = {
  Monday: { Breakfast: null, Lunch: null, Dinner: null },
  Tuesday: { Breakfast: null, Lunch: null, Dinner: null },
  Wednesday: { Breakfast: null, Lunch: null, Dinner: null },
  Thursday: { Breakfast: null, Lunch: null, Dinner: null },
  Friday: { Breakfast: null, Lunch: null, Dinner: null },
  Saturday: { Breakfast: null, Lunch: null, Dinner: null },
  Sunday: { Breakfast: null, Lunch: null, Dinner: null }
};

export function PlannerProvider({ children }) {
  const [planner, setPlanner] = usePersistentState(
    "weeklyPlanner",
    initialPlanner
  );

  // Add a recipe to a selected meal slot.
  function addMeal(day, mealType, recipe) {
    const updatedPlanner = { ...planner };

    updatedPlanner[day] = {
      ...updatedPlanner[day],
      [mealType]: recipe
    };

    setPlanner(updatedPlanner);
  }

  // Remove a recipe from a selected meal slot.
  function removeMeal(day, mealType) {
    addMeal(day, mealType, null);
  }

  return (
    <PlannerContext.Provider
      value={{ planner, days, mealTypes, addMeal, removeMeal }}
    >
      {children}
    </PlannerContext.Provider>
  );
}

export function usePlanner() {
  return useContext(PlannerContext);
}
