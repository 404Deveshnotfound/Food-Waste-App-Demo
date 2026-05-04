import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  FaBreadSlice, FaCarrot, FaAppleAlt, FaBoxOpen,
  FaUtensils, FaTag, FaCheese, FaHistory
} from "react-icons/fa";
import { GiRiceCooker } from "react-icons/gi";

function Inventory() {
  /* ================= STATE ================= */
  const [food, setFood] = useState("");
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("Kg");
  const [expiryDate, setExpiryDate] = useState(null);
  const [freshness, setFreshness] = useState(5);
  const [entryDate, setEntryDate] = useState(new Date());

  const [inventoryList, setInventoryList] = useState([]);
  
  // PERSISTENT HISTORY: Initialize from localStorage
  const [historyItems, setHistoryItems] = useState(() => {
    const saved = localStorage.getItem("inventory_history");
    return saved ? JSON.parse(saved) : [];
  });

  const [deleteId, setDeleteId] = useState(null);
  const [consumeId, setConsumeId] = useState(null);

  const iconMap = {
    Rice: <GiRiceCooker />, Curry: <FaUtensils />, Vegetables: <FaCarrot />,
    Fruits: <FaAppleAlt />, Dairy: <FaCheese />, "Packed Food": <FaBoxOpen />,
    Bread: <FaBreadSlice />, Custom: <FaTag />
  };

  const foods = [
    { name: "Rice", type: "fresh", icon: <GiRiceCooker /> },
    { name: "Curry", type: "fresh", icon: <FaUtensils /> },
    { name: "Vegetables", type: "fresh", icon: <FaCarrot /> },
    { name: "Fruits", type: "fresh", icon: <FaAppleAlt /> },
    { name: "Dairy", type: "packaged", icon: <FaCheese /> },
    { name: "Packed Food", type: "packaged", icon: <FaBoxOpen /> },
    { name: "Bread", type: "packaged", icon: <FaBreadSlice /> },
    { name: "Custom", type: "custom", icon: <FaTag /> }
  ];

  const selectedFood = foods.find(f => f.name === food);

  /* ================= EFFECTS ================= */
  
  // Save history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("inventory_history", JSON.stringify(historyItems));
  }, [historyItems]);

  const fetchInventory = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      const res = await axios.get("http://127.0.0.1:5000/api/inventory", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setInventoryList(res.data);
    } catch (err) {
      console.error("Fetch failed", err);
    }
  }, []);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  /* ================= ACTIONS ================= */
  const handleAdd = async () => {
    const qtyNum = parseFloat(quantity);
    if (!food || !name.trim() || isNaN(qtyNum) || qtyNum <= 0) {
      return alert("Invalid Input: Name, Category, and Positive Quantity are required! ❌");
    }

    try {
      const item = {
        category: food, name, quantity: qtyNum, unit,
        type: selectedFood?.type, entryDate,
        expiryDate: (selectedFood?.type !== "fresh") ? expiryDate : null,
        freshness: (selectedFood?.type === "fresh") ? freshness : null
      };
      const token = localStorage.getItem("token");
      await axios.post("http://127.0.0.1:5000/api/inventory/add", item, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchInventory();
      alert("Added ✅");
      setFood(""); setName(""); setQuantity(""); setExpiryDate(null);
    } catch {
      alert("Save failed ❌");
    }
  };

  const handleAction = async (id, actionType) => {
    const item = inventoryList.find(i => i._id === id);
    if (!item) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://127.0.0.1:5000/api/inventory/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const logEntry = {
        name: item.name,
        quantity: item.quantity,
        unit: item.unit,
        logStatus: actionType === 'consume' ? 'CONSUMED' : 'DELETED',
        time: new Date().toLocaleString() // Full date + time for history
      };
      
      setHistoryItems(prev => [logEntry, ...prev]);
      setInventoryList(prev => prev.filter(i => i._id !== id));
      setDeleteId(null);
      setConsumeId(null);
    } catch {
      alert("Action failed ❌");
    }
  };

  const getStatus = (item) => {
    const today = new Date().setHours(0,0,0,0);
    if (item.expiryDate) {
      const diff = Math.ceil((new Date(item.expiryDate) - today) / (1000 * 60 * 60 * 24));
      if (diff < 0) return { text: "Expired", color: "red" };
      if (diff <= 2) return { text: "Use Soon", color: "orange" };
    }
    return { text: "Fresh", color: "green" };
  };

  return (
    <div className="diary-layout">
      <div className="diary-card premium">
        <h2>Inventory Manager</h2>
        <div className="food-grid">
          {foods.map((f) => (
            <div key={f.name} className={`food-item ${food === f.name ? "active" : ""}`} onClick={() => setFood(f.name)}>
              <div className="food-icon">{f.icon}</div>
              <span>{f.name}</span>
            </div>
          ))}
        </div>

        <input className="premium-input" placeholder="Item Name" value={name} onChange={(e) => setName(e.target.value)} />
        
        <div className="quantity-row">
          <input 
            type="number" placeholder="Qty" value={quantity} 
            onChange={(e) => setQuantity(e.target.value === "" ? "" : Math.max(0, parseFloat(e.target.value)))} 
          />
          <select value={unit} onChange={(e) => setUnit(e.target.value)}>
            <option>Kg</option><option>g</option><option>L</option><option>ml</option><option>Bowls</option><option>Plates</option>
          </select>
        </div>

        {selectedFood?.type !== "fresh" && (
          <DatePicker selected={expiryDate} onChange={d => setExpiryDate(d)} className="premium-input" placeholderText="Expiry Date" minDate={new Date()} />
        )}

        <button className="add-btn" onClick={handleAdd}>Add Item</button>
      </div>

      <div className="inventory-display">
        <h3 className="inventory-title">INVENTORY</h3>
        <div className="inventory-list">
          {inventoryList.map((item) => {
            const status = getStatus(item);
            return (
              <div key={item._id} className={`inventory-item ${status.color}`}>
                <div className="inv-icon">{iconMap[item.category] || <FaTag />}</div>
                <div className="inv-details">
                  <h4>{item.name}</h4>
                  <p>{item.quantity} {item.unit} • {status.text}</p>
                </div>
                <div className="action-buttons">
                  <button className="consume-btn" onClick={() => setConsumeId(item._id)}>✅</button>
                  <button className="delete-btn" onClick={() => setDeleteId(item._id)}>🗑️</button>
                </div>
              </div>
            );
          })}
        </div>

        {/* PERSISTENT HISTORY LOG */}
        <div className="history-section">
          <h3 className="inventory-title">
            <FaHistory /> History 
            {historyItems.length > 0 && <button className="clear-history" onClick={() => setHistoryItems([])}>Clear All</button>}
          </h3>
          <div className="history-scroll">
            {historyItems.length === 0 ? <p style={{color: '#666'}}>No recent activity.</p> : historyItems.map((item, idx) => (
              <div key={idx} className="history-card">
                <span>{item.logStatus}: <strong>{item.name}</strong> ({item.quantity} {item.unit})</span>
                <small>{item.time}</small>
              </div>
            ))}
          </div>
        </div>
      </div>

      {(deleteId || consumeId) && (
        <div className="modal-overlay">
          <div className="modal-content">
            <p>{deleteId ? "Remove this item permanently?" : "Mark as consumed?"}</p>
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => { setDeleteId(null); setConsumeId(null); }}>Cancel</button>
              <button className="confirm-btn" onClick={() => handleAction(deleteId || consumeId, deleteId ? 'delete' : 'consume')}>
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .diary-layout { display: flex; gap: 20px; padding: 20px; background: #121212; min-height: 100vh; color: white; font-family: sans-serif; }
        .premium-input, .quantity-row input, .quantity-row select { width: 100%; padding: 10px; margin: 10px 0; background: #222; border: 1px solid #444; color: white; border-radius: 5px; box-sizing: border-box;}
        .food-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 15px; }
        .food-item { padding: 10px; border: 1px solid #333; text-align: center; cursor: pointer; border-radius: 8px; font-size: 0.8rem; }
        .food-item.active { border-color: #4caf50; background: rgba(76, 175, 80, 0.1); }
        .inventory-item { display: flex; align-items: center; background: #1e1e1e; padding: 15px; margin-bottom: 10px; border-radius: 10px; border-left: 5px solid gray; }
        .inventory-item.green { border-left-color: #4caf50; }
        .inventory-item.orange { border-left-color: #ff9800; }
        .inventory-item.red { border-left-color: #f44336; }
        .action-buttons { margin-left: auto; display: flex; gap: 10px; }
        .history-section { margin-top: 30px; border-top: 1px solid #333; padding-top: 20px; }
        .history-scroll { max-height: 300px; overflow-y: auto; }
        .clear-history { background: none; border: 1px solid #f44336; color: #f44336; font-size: 0.7rem; padding: 2px 8px; cursor: pointer; border-radius: 4px; margin-left: 10px;}
        .history-card { background: #181818; padding: 10px; margin-bottom: 5px; border-radius: 5px; display: flex; justify-content: space-between; font-size: 0.85rem; border: 1px dashed #444; }
        .modal-overlay { position: fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.8); display:flex; justify-content:center; align-items:center; z-index:1000; }
        .modal-content { background:#222; padding:30px; border-radius:15px; text-align:center; border:1px solid #444; }
        .confirm-btn { background:#4caf50; color:white; border:none; padding:10px 20px; border-radius:5px; cursor:pointer; margin-left:10px; }
        .cancel-btn { background:#555; color:white; border:none; padding:10px 20px; border-radius:5px; cursor:pointer; }
      `}</style>
    </div>
  );
}

export default Inventory;