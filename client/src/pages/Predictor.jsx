import { useEffect, useState } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

function Predictor() {
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    fetchEntries();
  }, []);

  const fetchEntries = async () => {
    try {
      const res = await axios.get(
        "http://127.0.0.1:5000/api/diary",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );
      setEntries(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  /* ================= DATE HELPERS ================= */

  const now = new Date();

  const isSameDay = (d1, d2) =>
    new Date(d1).toDateString() === new Date(d2).toDateString();

  const isSameWeek = (d) => {
    const today = new Date();
    const firstDay = new Date(today);
    firstDay.setDate(today.getDate() - today.getDay());

    const lastDay = new Date(firstDay);
    lastDay.setDate(firstDay.getDate() + 6);

    const date = new Date(d);

    return date >= firstDay && date <= lastDay;
  };

  const isSameMonth = (d) => {
    const date = new Date(d);
    return (
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    );
  };

  /* ================= SAFE VALUE ================= */
  const safeQty = (q) => Number(q) || 0;

  /* ================= STATS ================= */

  const todayEntries = entries.filter((e) =>
    isSameDay(e.date, now)
  );

  const todayWaste = todayEntries.reduce(
    (sum, e) => sum + safeQty(e.quantity),
    0
  );

  const weeklyWaste = entries
    .filter((e) => isSameWeek(e.date))
    .reduce((sum, e) => sum + safeQty(e.quantity), 0);

  const monthlyWaste = entries
    .filter((e) => isSameMonth(e.date))
    .reduce((sum, e) => sum + safeQty(e.quantity), 0);

  /* ================= SCORE ================= */

  const calculateScore = (data) => {
    let score = 100;

    data.forEach((e) => {
      let penalty = safeQty(e.quantity) * 2;

      if (e.reason === "Spoiled") penalty += 12;
      if (e.reason === "Forgot") penalty += 8;
      if (e.reason === "Cooked Extra") penalty += 6;
      if (e.reason === "Expired") penalty += 10;

      penalty += (10 - (e.freshness || 5));

      score -= penalty;
    });

    return Math.max(0, Math.round(score));
  };

  const todayScore = calculateScore(todayEntries);
  const overallScore = calculateScore(entries);

  /* ================= TOP FOOD (FIXED) ================= */

  const foodMap = {};
  entries.forEach((e) => {
    const key = e.name || e.food; // ✅ FIX
    foodMap[key] = (foodMap[key] || 0) + safeQty(e.quantity);
  });

  const topFood =
    Object.keys(foodMap).length > 0
      ? Object.keys(foodMap).reduce((a, b) =>
          foodMap[a] > foodMap[b] ? a : b
        )
      : "-";

  /* ================= TOP REASON ================= */

  const reasonMap = {};
  entries.forEach((e) => {
    reasonMap[e.reason] = (reasonMap[e.reason] || 0) + 1;
  });

  const topReason =
    Object.keys(reasonMap).length > 0
      ? Object.keys(reasonMap).reduce((a, b) =>
          reasonMap[a] > reasonMap[b] ? a : b
        )
      : "-";

  /* ================= DAILY GROUPING ================= */

  const dailyMap = {};

  entries.forEach((e) => {
    const key = new Date(e.date).toDateString();

    if (!dailyMap[key]) dailyMap[key] = 0;

    dailyMap[key] += safeQty(e.quantity);
  });

  const dailyValues = Object.values(dailyMap);

  /* ================= TREND ================= */

  const last7 = dailyValues.slice(-7);

  let predictedTomorrow = 0;

  if (last7.length > 1) {
    let trend = 0;

    for (let i = 1; i < last7.length; i++) {
      trend += last7[i] - last7[i - 1];
    }

    trend = trend / (last7.length - 1);

    predictedTomorrow = last7[last7.length - 1] + trend;
  } else {
    predictedTomorrow = last7[0] || 0;
  }

  predictedTomorrow = Math.max(0, Math.round(predictedTomorrow));

  /* ================= AVERAGE ================= */

  const avgWaste =
    dailyValues.length > 0
      ? dailyValues.reduce((a, b) => a + b, 0) / dailyValues.length
      : 0;

  /* ================= CHART ================= */

  const sortedDates = Object.keys(dailyMap).sort(
    (a, b) => new Date(a) - new Date(b)
  );

  const chartData = sortedDates.slice(-7).map((date) => ({
    date: new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short"
    }),
    waste: dailyMap[date]
  }));

  /* ================= STREAK ================= */

  let streak = 0;

  for (let i = 0; i < 30; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);

    const waste = entries
      .filter((e) => isSameDay(e.date, d))
      .reduce((sum, e) => sum + safeQty(e.quantity), 0);

    if (waste === 0) streak++;
    else break;
  }

  /* ================= INSIGHTS ================= */

  const insights = [];

  if (topFood !== "-") {
    insights.push(`You waste ${topFood} the most.`);
  }

  if (topReason !== "-") {
    insights.push(`Most waste happens due to ${topReason}.`);
  }

  if (predictedTomorrow > avgWaste) {
    insights.push("Your waste trend is increasing 📈");
  } else {
    insights.push("Your waste is stable 👍");
  }

  if (todayWaste > avgWaste) {
    insights.push("You wasted more than usual today ⚠️");
  }

  if (streak >= 3) {
    insights.push(`🔥 ${streak} day no-waste streak! Keep going`);
  }

  if (overallScore > 80) {
    insights.push("Great control over waste 🎉");
  } else if (overallScore > 50) {
    insights.push("Moderate waste — can improve");
  } else {
    insights.push("High waste detected ❌ take action");
  }

  /* ================= SUGGESTIONS ================= */

  const suggestions = [];

  if (topFood !== "-") {
    suggestions.push(`Try reducing quantity of ${topFood}`);
  }

  if (topReason === "Cooked Extra") {
    suggestions.push("Cook smaller portions 🍽️");
  }

  if (topReason === "Spoiled") {
    suggestions.push("Consume food earlier 🕒");
  }

  if (topReason === "Forgot") {
    suggestions.push("Set reminders ⏰");
  }

  if (topReason === "Expired") {
    suggestions.push("Check expiry dates 📅");
  }

  if (overallScore < 50) {
    suggestions.push("Plan meals better ❗");
  }

  if (todayWaste > avgWaste) {
    suggestions.push("Reduce tomorrow’s portions ⚠️");
  }

  /* ================= UI ================= */

  return (
    <div className="predictor-layout">

      <h2 className="predictor-title">Waste Insights</h2>

      <div className="score-grid">
        <div className="score-card today-score">
          <p>Today's Score</p>
          <h1>{todayScore}</h1>
        </div>

        <div className="score-card overall-score">
          <p>Overall Score</p>
          <h1>{overallScore}</h1>
        </div>
      </div>

      <div className="stat-card">
        <p>No Waste Streak</p>
        <h2>🔥 {streak} days</h2>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <p>Today</p>
          <h2>{todayWaste}</h2>
        </div>

        <div className="stat-card">
          <p>This Week</p>
          <h2>{weeklyWaste}</h2>
        </div>

        <div className="stat-card">
          <p>This Month</p>
          <h2>{monthlyWaste}</h2>
        </div>

        <div className="stat-card">
          <p>Predicted Tomorrow</p>
          <h2>{predictedTomorrow}</h2>
        </div>
      </div>

      <div className="chart-box">
        <h3>Waste Trend (Last 7 Days)</h3>

        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={chartData}>
            <XAxis dataKey="date" stroke="#ccc" />
            <YAxis stroke="#ccc" />
            <Tooltip contentStyle={{ background: "#111", border: "none" }} />
            <Line
              type="monotone"
              dataKey="waste"
              stroke="#00ff88"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="insight-card">
        <h3>Insights</h3>
        {insights.map((text, i) => (
          <p key={i}>• {text}</p>
        ))}
      </div>

      <div className="suggestion-card">
        <h3>Suggestions</h3>
        {suggestions.length === 0 ? (
          <p>No suggestions — you're doing great 🎉</p>
        ) : (
          suggestions.map((text, i) => (
            <p key={i}>• {text}</p>
          ))
        )}
      </div>

    </div>
  );
}

export default Predictor;