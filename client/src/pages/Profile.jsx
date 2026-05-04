import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Profile() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    age: "",
    phone: "",
    userType: "",
    otherType: "",
    dailyWaste: "",
    consumers: ""
  });

  const [error, setError] = useState("");

  // 🔥 CHECK IF LOGGED IN ON LOAD
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      // If no token exists, redirect to the Auth/Login page
      navigate("/"); 
    }
  }, [navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("You must be logged in to save your profile.");
        return;
      }

      await axios.post(
        "http://127.0.0.1:5000/api/user/profile",
        form,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      // Redirect to home or a success page after save
      navigate("/home"); 

    } catch (err) {
      setError(err.response?.data?.message || "Failed to save profile ❌");
    }
  };

  return (
    <div className="profile-wrapper" style={{ position: "relative", zIndex: 10 }}>
      <div className="profile-card">
        <div className="avatar">👤</div>

        <h2>Complete Your Profile</h2>

        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Enter your name"
        />

        <div className="row">
          <input
            name="age"
            value={form.age}
            onChange={handleChange}
            placeholder="Enter your age"
          />

          <input
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="Enter phone number"
          />
        </div>

        <select
          name="userType"
          value={form.userType}
          onChange={handleChange}
        >
          <option value="">Select user type</option>
          <option>Household</option>
          <option>Small Scale Business</option>
          <option>Large Scale Business</option>
          <option>Quick Commerce</option>
          <option>Industries</option>
          <option>Shops</option>
          <option>Supermarkets</option>
          <option>Other</option>
        </select>

        {form.userType === "Other" && (
          <input
            name="otherType"
            value={form.otherType}
            onChange={handleChange}
            placeholder="Enter your type"
          />
        )}

        <div className="row">
          <input
            name="dailyWaste"
            value={form.dailyWaste}
            onChange={handleChange}
            placeholder="Estimated daily waste (kg)"
          />

          <input
            name="consumers"
            value={form.consumers}
            onChange={handleChange}
            placeholder="No. of consumers"
          />
        </div>

        {error && <p className="error">{error}</p>}

        <button 
          className="save-btn" 
          style={{ position: "relative", zIndex: 999 }}
          onClick={handleSubmit}
        >
          Save & Continue
        </button>
      </div>
    </div>
  );
}

export default Profile;