import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

import { useState, useEffect } from "react";
import axios from "axios";

import {
  FaBreadSlice,
  FaCarrot,
  FaAppleAlt,
  FaGlassWhiskey,
  FaDrumstickBite,
  FaFish,
  FaBoxOpen,
  FaUtensils
} from "react-icons/fa";

import { GiRiceCooker } from "react-icons/gi";

function Diary() {
  /* ================= STATE ================= */
  const [food, setFood] = useState("");
  const [otherFood, setOtherFood] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("plates");
  const [reason, setReason] = useState("Spoiled");
  const [freshness, setFreshness] = useState(5);
  const [date, setDate] = useState(new Date());
  const [entries, setEntries] = useState([]);

  const [view, setView] = useState("daily"); // daily | weekly | monthly
  const [groupBy, setGroupBy] = useState("reason"); // reason | food

  /* ================= FOOD OPTIONS ================= */
  const foods = [
    { name: "Rice", icon: <GiRiceCooker /> },
    { name: "Bread", icon: <FaBreadSlice /> },
    { name: "Vegetables", icon: <FaCarrot /> },
    { name: "Fruits", icon: <FaAppleAlt /> },
    { name: "Milk", icon: <FaGlassWhiskey /> },
    { name: "Dal", icon: <FaUtensils /> },
    { name: "Chicken", icon: <FaDrumstickBite /> },
    { name: "Fish", icon: <FaFish /> },
    { name: "Other Meat", icon: <FaDrumstickBite /> },
    { name: "Curry", icon: <FaUtensils /> },
    { name: "Packed Food", icon: <FaBoxOpen /> },
    { name: "Other", icon: <FaUtensils /> }
  ];

  /* ================= ADD ENTRY ================= */
  const handleAdd = async () => {
    if (!quantity || quantity <= 0) {
      return alert("Enter valid quantity ❌");
    }

    const finalFood = food === "Other" ? otherFood : food;

    if (!finalFood) {
      return alert("Select food ❌");
    }

    try {
      const token = localStorage.getItem("token");

if (!token) {
  alert("Login required ❌");
  return;
}

await axios.post(
  "http://127.0.0.1:5000/api/diary",
  {
    food: finalFood,
    quantity: Number(quantity),
    unit,
    reason,
    freshness: Number(freshness),
    date
  },
  {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
);

      alert("Entry saved ✅");

      setQuantity("");
      setOtherFood("");
      setFood("");
      setFreshness(5);
      setDate(new Date());

      fetchEntries();

    } catch (err) {
      alert("Failed ❌");
    }
  };

  /* ================= FETCH ================= */
  const fetchEntries = async () => {
    try {
      const token = localStorage.getItem("token");

if (!token) {
  console.log("No token found");
  return;
}

const res = await axios.get(
  "http://127.0.0.1:5000/api/diary",
  {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
);
      setEntries(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  /* ================= ANALYTICS ================= */

  const formatDateKey = (date) => {
    const d = new Date(date);

    if (view === "daily") {
      return d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short"
      });
    }

    if (view === "weekly") {
      const firstDay = new Date(d.setDate(d.getDate() - d.getDay()));
      return `Week ${firstDay.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short"
      })}`;
    }

    if (view === "monthly") {
      return d.toLocaleDateString("en-IN", {
        month: "short",
        year: "numeric"
      });
    }
  };

  const groupedData = {};

  entries.forEach((e) => {
    const key = formatDateKey(e.date);
    const category = groupBy === "reason" ? e.reason : e.food;

    if (!groupedData[key]) groupedData[key] = { date: key };
    if (!groupedData[key][category]) groupedData[key][category] = 0;

    groupedData[key][category] += e.quantity;
  });

  const barData = Object.values(groupedData);

  const allKeys = [
    ...new Set(
      entries.map((e) => (groupBy === "reason" ? e.reason : e.food))
    )
  ];

  const COLORS = [
    "#22c55e",
    "#3b82f6",
    "#f97316",
    "#ec4899",
    "#eab308",
    "#8b5cf6",
    "#06b6d4"
  ];

  /* PIE */
  const reasonMap = {};
  entries.forEach((e) => {
    reasonMap[e.reason] = (reasonMap[e.reason] || 0) + 1;
  });

  const pieData = Object.keys(reasonMap).map((k) => ({
    name: k,
    value: reasonMap[k]
  }));

  /* ================= STATS ================= */

// today's entries
const today = new Date().toDateString();

const todayEntries = entries.filter(
  (e) => new Date(e.date).toDateString() === today
);

// total waste today
const totalToday = todayEntries.reduce(
  (sum, e) => sum + e.quantity,
  0
);

// most wasted food
const foodMap = {};
entries.forEach((e) => {
  foodMap[e.food] = (foodMap[e.food] || 0) + e.quantity;
});

const topFood = Object.keys(foodMap).reduce(
  (a, b) => (foodMap[a] > foodMap[b] ? a : b),
  "-"
);

// most common reason
const reasonMap2 = {};
entries.forEach((e) => {
  reasonMap2[e.reason] = (reasonMap2[e.reason] || 0) + 1;
});

const topReason = Object.keys(reasonMap2).reduce(
  (a, b) => (reasonMap2[a] > reasonMap2[b] ? a : b),
  "-"
);

// waste score (simple logic)
const wasteScore = Math.max(0, 100 - totalToday * 5);

  /* ================= UI ================= */
  return (
    <div className="diary-layout">

      {/* LEFT */}
      <div className="diary-card premium">

        <h2>Food Waste Diary</h2>

        <div className="food-grid">
          {foods.map((item) => (
            <div
              key={item.name}
              className={`food-item ${food === item.name ? "active" : ""}`}
              onClick={() => setFood(item.name)}
            >
              <div className="food-icon">{item.icon}</div>
              <div>{item.name}</div>
            </div>
          ))}
        </div>

        {food === "Other" && (
          <input
            placeholder="Enter custom food..."
            value={otherFood}
            onChange={(e) => setOtherFood(e.target.value)}
          />
        )}

        <DatePicker
          selected={date}
          onChange={(d) => setDate(d)}
          className="premium-input"
          maxDate={new Date()}
        />

        <div className="quantity-row">
  <input
    type="number"
    placeholder="Enter quantity..."
    value={quantity}
    min="1"
    onChange={(e) => setQuantity(e.target.value)}
  />

  <select value={unit} onChange={(e) => setUnit(e.target.value)}>
    <option value="Plates">Plates</option>
    <option value="Bowls">Bowls</option>
    <option value="Kg">kg</option>
    <option value="g">g</option>
    <option value="L">L</option>
    <option value="ml">ml</option>
  </select>
</div>

        <select value={reason} onChange={(e) => setReason(e.target.value)}>
          <option>Spoiled</option>
          <option>Cooked Extra</option>
          <option>Forgot</option>
          <option>Expired</option>
        </select>

        <button className="add-btn premium-btn" onClick={handleAdd}>
          + Add Entry
        </button>

      </div>

      {/* MIDDLE */}
      <div className="middle-section">

        <div className="entries-box">
          <h3>Recent Entries</h3>
          {entries.map((e) => (
            <div key={e._id} className="entry-card">
              <strong>{e.food}</strong>
              <div>{e.quantity} {e.unit}</div>
              <div>{e.reason}</div>
            </div>
          ))}
        </div>

        <div className="chart-box">
          <h3>Waste Trends</h3>

          {/* Controls */}
          <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
            <select onChange={(e) => setView(e.target.value)}>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>

            <select onChange={(e) => setGroupBy(e.target.value)}>
              <option value="reason">By Reason</option>
              <option value="food">By Food</option>
            </select>
          </div>

          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData}>
              <XAxis dataKey="date" stroke="#ccc" />
              <YAxis stroke="#ccc" />
              <Tooltip />

              {allKeys.map((key, i) => (
                <Bar
                  key={key}
                  dataKey={key}
                  stackId="a"
                  fill={COLORS[i % COLORS.length]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>

        </div>
      </div>

      {/* RIGHT */}
      <div className="right-section">
        <div className="chart-box">

          <h3>Waste Reasons</h3>

          <ResponsiveContainer width="100%" height={300}>
            
            
            <PieChart>
              <Pie data={pieData} dataKey="value" outerRadius={110}>
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>

        </div>
      </div>

    </div>
  );
}

export default Diary;