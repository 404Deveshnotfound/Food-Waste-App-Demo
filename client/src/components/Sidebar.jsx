import {
  FaHome,
  FaBook,
  FaChartLine,
  FaBoxOpen,
  FaLaugh,
  FaSignOutAlt
} from "react-icons/fa";

import { useLocation, useNavigate } from "react-router-dom";
import styles from "./Sidebar.module.css";

export default function Sidebar({ isOpen, closeMenu }) {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { name: "Dashboard", icon: <FaHome />, path: "/home" },
    { name: "Diary", icon: <FaBook />, path: "/diary" },
    { name: "Predictor", icon: <FaChartLine />, path: "/predictor" },
    { name: "Inventory", icon: <FaBoxOpen />, path: "/inventory" },
    { name: "Memes", icon: <FaLaugh />, path: "/memes" }
  ];

  // 🔥 LOGOUT FUNCTION
  const handleLogout = () => {
    // clear stored data
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    // OR: localStorage.clear();

    // redirect to login
    navigate("/");

    // close sidebar
    closeMenu();
  };

  return (
    <div className={`${styles.sidebar} ${isOpen ? styles.open : ""}`}>

      {/* 🔥 LOGO */}
      <div className={styles.logo}>
        <h1>Food Waste</h1>
        <h2>Diary & Predictor</h2>
      </div>

      {/* 🔥 MENU */}
      <ul className={styles.menu}>
        {menuItems.map((item, i) => (
          <li
            key={i}
            className={
              location.pathname === item.path ? styles.active : ""
            }
            onClick={() => {
              navigate(item.path);
              closeMenu();
            }}
          >
            {item.icon}
            <span>{item.name}</span>
          </li>
        ))}
      </ul>

      {/* 🔥 LOGOUT */}
      <div className={styles.logout} onClick={handleLogout}>
        <FaSignOutAlt />
        <span>Logout</span>
      </div>

    </div>
  );
}