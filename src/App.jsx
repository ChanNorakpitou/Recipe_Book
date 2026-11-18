import Discover from "./pages/Discover";

export default function App() {
  return (
    <div className="rb">
      <header className="rb-head">
        <h1>My Recipe Book</h1>
      </header>
      <main className="page">
        <Discover />
      </main>
    </div>
  );
}