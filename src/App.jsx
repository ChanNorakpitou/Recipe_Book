import AppProviders from "./context/AppProviders";
import AppLayout from "./components/AppLayout";

function App() {
    return (
        <AppProviders>
            <AppLayout />
        </AppProviders>
    );
}

export default App;