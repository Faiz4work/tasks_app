import { useEffect, useState } from "react";
import { getToken, setToken } from "./api";
import Login from "./Login";
import Sidebar from "./Sidebar";
import TasksPage from "./TasksPage";
import WeatherPage from "./WeatherPage";

export default function App() {
  const [username, setUsername] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [page, setPage] = useState("tasks"); // tasks | weather

  // On mount, treat an existing token as logged in.
  useEffect(() => {
    if (getToken()) setUsername("you");
    setAuthChecked(true);
  }, []);

  const logout = () => {
    setToken(null);
    setUsername(null);
    setPage("tasks");
  };

  if (!authChecked) return null;

  if (!username) {
    return (
      <div className="page center">
        <Login onAuth={setUsername} />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Sidebar page={page} onNavigate={setPage} onLogout={logout} />
      <main className="main">
        {page === "tasks" ? (
          <TasksPage onAuthError={logout} />
        ) : (
          <WeatherPage />
        )}
      </main>
    </div>
  );
}
