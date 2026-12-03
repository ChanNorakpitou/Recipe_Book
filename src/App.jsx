import AppProviders from "./context/AppProviders";
import AppLayout from "./components/AppLayout";

function App() {
    return (
        <AppProviders>
            <AppLayout />
            <footer>Recipe Data and images provided by TheMealDB</footer>
        </AppProviders>
        
    );
}

export default App;