import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function BookingForm({ chargerId }) {
  const [start, setStart] = useState("");
  const [duration, setDuration] = useState(30);
  const [message, setMessage] = useState("");

  if (!localStorage.getItem("user"))
    return <p><Link to="/login">Login karke slot book karo</Link></p>;

  const book = async (e) => {
    e.preventDefault();
    try {
      await api.post("bookings/", {
        charger: chargerId,
        start_time: new Date(start).toISOString(),
        duration,
      });
      setMessage("Booking ho gayi ✅");
    } catch (err) {
      const data = err.response?.data;
      setMessage(data ? Object.values(data).flat().join(" ") : err.message);
    }
  };

  return (
    <form onSubmit={book}>
      <input type="datetime-local" value={start}
        onChange={(e) => setStart(e.target.value)} required />{" "}
      <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
        <option value={30}>30 min</option>
        <option value={60}>60 min</option>
      </select>{" "}
      <button type="submit">Book</button>
      {message && <p>{message}</p>}
    </form>
  );
}