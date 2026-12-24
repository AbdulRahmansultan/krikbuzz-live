
import { useState } from "react";
import LiveMatch from "./components/LiveMatch";
import Login from "./components/Login";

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
