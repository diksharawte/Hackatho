import { useEffect, useState } from "react";
import api from "../api";

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");

  const load = () =>
    api.get("bookings/")
      .then((res) => setBookings(res.data))
      .catch((err) => setError(err.message));

  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    try {
      await api.post(`bookings/${id}/cancel/`);
      setError("");
      load();
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    }
  };

  const complete = async (id) => {
    try {
      await api.post(`bookings/${id}/complete/`);
      setError("");
      load();
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    }
  };

  return (
    <div className="details">
      <h2>Meri Bookings</h2>
      {error && <p className="error">{error}</p>}
      {bookings.length === 0 && <p>Koi booking nahi.</p>}
      {bookings.map((b) => (
        <div className="card" key={b.id}>
          <h3>{b.station_name}</h3>
          <p>{b.charger_type}</p>
          <p>{new Date(b.start_time).toLocaleString("en-IN")}</p>
          <p>Status: {b.status}</p>
          {b.status === "booked" && new Date(b.end_time) > new Date() && (
            <button onClick={() => cancel(b.id)}>Cancel</button>
          )}
          {b.status === "booked" && (
            <button onClick={() => complete(b.id)}>Charging ho gayi</button>
          )}
        </div>
      ))}
    </div>
  );
}