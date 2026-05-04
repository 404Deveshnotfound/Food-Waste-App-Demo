import { FaBars, FaUserCircle } from "react-icons/fa";

function Navbar({ openMenu }) {
  return (
    <div className="navbar">

      {/* Left - Hamburger */}
      <div className="icon left" onClick={openMenu || (() => {})}>
        <FaBars />
      </div>

      {/* Center Title */}
      <div className="title">
        Food Waste Diary & Predictor
      </div>

      {/* Right - Profile */}
      <div className="icon right">
        <FaUserCircle />
      </div>

    </div>
  );
}

export default Navbar;