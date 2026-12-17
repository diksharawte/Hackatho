import { useState } from "react";
import { Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home.jsx";
import StationDetail from "./pages/StationDetail.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import "./App.css";
import MyBookings from "./pages/MyBookings.jsx";

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user")));

  const login = (data) => {
    localStorage.setItem("user", JSON.stringify(data));
    setUser(data);
  };

  const logout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <>
      <nav className="nav">
        <Link to="/">EV Charge Pune</Link>
        <span>
          {user ? (
            <>
              {user.username} ({user.is_admin ? "Admin" : "Rider"}){" "}
              <Link to="/bookings">My Bookings</Link>{" "}
              <button onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link> <Link to="/register">Register</Link>
            </>
          )}
        </span>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/stations/:id" element={<StationDetail />} />
        <Route path="/login" element={<AuthPage key="login" mode="login" onLogin={login} />} />
        <Route path="/register" element={<AuthPage key="register" mode="register" onLogin={login} />} />
        <Route path="/bookings" element={<MyBookings />} />
      </Routes>
    </>
  );
}