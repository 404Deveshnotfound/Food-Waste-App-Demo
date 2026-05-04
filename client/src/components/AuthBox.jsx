import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

/* Firebase */
import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "../firebase";

/* Icons */
import { FaGoogle } from "react-icons/fa";

function AuthBox() {
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [error, setError] = useState("");

  /* 🔥 AUTO REDIRECT IF LOGGED IN */
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/Profile");
    }
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  /* 🔥 EMAIL LOGIN / REGISTER */
  const handleSubmit = async () => {
    try {
      if (!isLogin && form.password !== form.confirmPassword) {
        return setError("Passwords do not match ❌");
      }

      if (form.password.length < 7) {
        return setError("Password must be at least 7 characters");
      }

      const url = isLogin
        ? "http://127.0.0.1:5000/api/auth/login"
        : "http://127.0.0.1:5000/api/auth/register";

      const payload = isLogin
        ? { email: form.email, password: form.password }
        : {
            name: form.name,
            email: form.email,
            password: form.password
          };

      const res = await axios.post(url, payload);

      const token = res.data.token;
      localStorage.setItem("token", token);

      const profileRes = await axios.get(
        "http://127.0.0.1:5000/api/user/profile",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const userData = profileRes.data;

      // 🔥 STORE USER DATA (IMPORTANT)
      localStorage.setItem("user", JSON.stringify(userData));

      if (userData && userData.name) {
        navigate("/home");
      } else {
        navigate("/profile");
      }

    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong ❌");
    }
  };

  /* 🔥 GOOGLE LOGIN */
  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const res = await axios.post(
        "http://127.0.0.1:5000/api/auth/google",
        {
          email: user.email,
          name: user.displayName
        }
      );

      const token = res.data.token;
      localStorage.setItem("token", token);

      const profileRes = await axios.get(
        "http://127.0.0.1:5000/api/user/profile",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const userData = profileRes.data;

      // 🔥 STORE USER DATA
      localStorage.setItem("user", JSON.stringify(userData));

      if (userData && userData.name) {
        navigate("/home");
      } else {
        navigate("/profile");
      }

    } catch (error) {
      console.error(error);
      setError("Google login failed ❌");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">

        <h2>{isLogin ? "Login" : "Register"}</h2>

        {/* FORM GROUP */}
        <div className="form-group">

          {!isLogin && (
            <input
              type="text"
              name="name"
              placeholder="Enter name"
              value={form.name}
              onChange={handleChange}
            />
          )}

          <input
            type="email"
            name="email"
            placeholder="Enter email"
            value={form.email}
            onChange={handleChange}
          />

          <input
            type="password"
            name="password"
            placeholder="Enter password"
            value={form.password}
            onChange={handleChange}
          />

          {!isLogin && (
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm password"
              value={form.confirmPassword}
              onChange={handleChange}
            />
          )}

        </div>

        {error && <p className="error">{error}</p>}

        <button className="btn" onClick={handleSubmit}>
          {isLogin ? "Login" : "Register"}
        </button>

        {/* GOOGLE BUTTON */}
        <button className="google-btn" onClick={handleGoogleLogin}>
          <FaGoogle className="google-icon" />
          Sign in with Google
        </button>

        <p className="switch">
          {isLogin ? "New user?" : "Already have an account?"}{" "}
          <span onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? "Register" : "Login"}
          </span>
        </p>

      </div>
    </div>
  );
}

export default AuthBox;
