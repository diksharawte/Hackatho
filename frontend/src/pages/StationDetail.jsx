import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api";
import BookingForm from "./BookingForm.jsx";
import ChargerInfo from './ChargerInfo'

export default function StationDetail() {
  const { id } = useParams();
  const [station, setStation] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`stations/${id}/`)
      .then((res) => setStation(res.data))
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) return <p className="details error">Error: {error}</p>;
  if (!station) return <p className="details">Loading...</p>;

  return (
    <div className="details">
      <Link to="/">← Wapas map pe</Link>
      <h2>{station.name}</h2>
      <p className="note">Sample data, live data nahi.</p>
      <p>Area: {station.area}</p>
      <p>Price: ₹{station.price_per_unit} per unit</p>
      <p>Timing: {station.open_time.slice(0, 5)} - {station.close_time.slice(0, 5)}</p>
      <p>
        Last successful charge:{" "}
        {station.last_successful_charge
          ? new Date(station.last_successful_charge).toLocaleString("en-IN")
          : "Abhi record nahi hai"}
      </p>

      <h3>Chargers</h3>
      {station.chargers.length === 0 && <p>Koi charger add nahi hua.</p>}
      {station.chargers.map((c) => (
        <div className="card" key={c.id}>
          <b>{c.charger_type}</b>
          <p className={`status ${c.status}`}>{c.status}</p>
          {c.status !== "faulty" && <BookingForm chargerId={c.id} />}
          <ChargerInfo charger={c} />
        </div>
      ))}
    </div>
  );
}