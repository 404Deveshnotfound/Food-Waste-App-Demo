import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaBook, FaChartLine, FaBoxOpen, FaLaugh } from "react-icons/fa";

/* Sidebar */
import Sidebar from "../components/Sidebar";

function Dashboard() {
  const navigate = useNavigate();


  const cards = [
    {
      title: "Use the Diary",
      desc: "Track and log your daily food waste easily",
      icon: <FaBook />,
      route: "/diary",
      color: "diary"
    },
    {
      title: "Food Waste Predictor",
      desc: "Predict future waste based on your habits",
      icon: <FaChartLine />,
      route: "/predictor",
      color: "predictor"
    },
    {
      title: "Inventory",
      desc: "Manage and monitor your stored food items",
      icon: <FaBoxOpen />,
      route: "/inventory",
      color: "inventory"
    },
    {
      title: "Memes",
      desc: "Lighten up with some food waste humor",
      icon: <FaLaugh />,
      route: "/memes",
      color: "memes"
    }
  ];

  return (
    <>
     

      {/* 🔥 PAGE CONTENT */}
      <div className="dashboard-clean">

    

        <div className="dashboard-grid">
          {cards.map((card, index) => (
            <div
              key={index}
              className={`dashboard-card ${card.color}`}
              onClick={() => navigate(card.route)}
            >
              <div className="card-icon">{card.icon}</div>
              <div className="card-title">{card.title}</div>
              <div className="card-desc">{card.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export default Dashboard;