import AppProviders from "./context/AppProviders";
import AppLayout from "./components/AppLayout";
import { HashRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";

function App() {
    return (
        <HashRouter>
            <AppProviders>
                <AppLayout />
                <Toaster position="bottom-right" />
                <footer>Recipe Data and images provided by TheMealDB</footer>
            </AppProviders>
        </HashRouter>
        
    );
}

export default App;