import { useState } from "react";
import Login from "./components/Login";
import LiveMatch from "./components/LiveMatch";
// import LiveMatchPage from "./components/LiveMatchPage";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => Boolean(localStorage.getItem("token"))
  );

  return isAuthenticated ? (
    <LiveMatch />
  ) : (
    <Login onLogin={() => setIsAuthenticated(true)} />
  );
}

export default App;