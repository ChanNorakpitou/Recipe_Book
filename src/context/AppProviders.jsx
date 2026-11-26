import { RecipeProvider } from "./RecipeContext";
import { PlannerProvider } from "./PlannerContext";

export default function AppProviders({ children }) {
    return (
        <RecipeProvider>
            <PlannerProvider>
                {children}
            </PlannerProvider>
        </RecipeProvider>
    );
}