import { useState, useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";

import AuthBox from "./components/AuthBox";
import Profile from "./pages/Profile";
import Dashboard from "./pages/Dashboard";
import Diary from "./pages/Diary";
import Predictor from "./pages/Predictor";
import Inventory from "./pages/Inventory";
import Memes from "./pages/Memes";

import "./App.css";

function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  // 🔥 REACTIVE AUTH STATE
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("token")
  );

  const location = useLocation();
  const isAuthPage = location.pathname === "/";

  // 🔥 KEEP STATE IN SYNC
  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem("token"));
  }, [location.pathname]);

  return (
    <div className={`app-layout ${menuOpen ? "shift" : ""}`}>

      {/* ✅ SIDEBAR ONLY WHEN LOGGED IN */}
      {isLoggedIn && !isAuthPage && (
        <Sidebar
          isOpen={menuOpen}
          closeMenu={() => setMenuOpen(false)}
        />
      )}

      <div className="main-content">

        {/* 🔥 NAVBAR ALWAYS VISIBLE */}
        <Navbar
          openMenu={!isAuthPage ? () => setMenuOpen(true) : undefined}
        />

        <Routes>

          {/* Public */}
          <Route
            path="/"
            element={!isLoggedIn ? <AuthBox /> : <Navigate to="/Profile" />}
          />

          {/* Protected */}
          <Route
            path="/home"
            element={isLoggedIn ? <Dashboard /> : <Navigate to="/" />}
          />

          <Route
            path="/profile"
            element={isLoggedIn ? <Profile /> : <Navigate to="/" />}
          />

          <Route
            path="/diary"
            element={isLoggedIn ? <Diary /> : <Navigate to="/" />}
          />

          <Route
            path="/predictor"
            element={isLoggedIn ? <Predictor /> : <Navigate to="/" />}
          />

          <Route
            path="/inventory"
            element={isLoggedIn ? <Inventory /> : <Navigate to="/" />}
          />

          <Route
            path="/memes"
            element={isLoggedIn ? <Memes /> : <Navigate to="/" />}
/>

        </Routes>

      </div>
    </div>
  );
}

export default App;