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
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { name: "Dashboard", icon: <FaHome />, path: "/dashboard" },
    { name: "Diary", icon: <FaBook />, path: "/diary" },
    { name: "Predictor", icon: <FaChartLine />, path: "/predictor" },
    { name: "Inventory", icon: <FaBoxOpen />, path: "/inventory" },
    { name: "Memes", icon: <FaLaugh />, path: "/memes" }
  ];

  return (
    <>
      {/* 🔥 OVERLAY */}
      {isOpen && <div className={styles.overlay} onClick={closeMenu}></div>}

      <div className={`${styles.sidebar} ${isOpen ? styles.open : ""}`}>

        {/* LOGO */}
        <div className={styles.logo}>
          <h2>Food Waste</h2>
          <span>Diary & Predictor</span>
        </div>

        {/* MENU */}
        <ul className={styles.menu}>
          {menuItems.map((item, i) => (
            <li
              key={i}
              className={location.pathname === item.path ? styles.active : ""}
              onClick={() => {
                navigate(item.path);
                closeMenu(); // close after click
              }}
            >
              {item.icon}
              <span>{item.name}</span>
            </li>
          ))}
        </ul>

        {/* LOGOUT */}
        <div className={styles.logout}>
          <FaSignOutAlt />
          <span>Logout</span>
        </div>

      </div>
    </>
  );
}