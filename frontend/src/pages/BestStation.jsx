import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function BestStation() {
  const [results, setResults] = useState([]);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const find = () => {
    setMsg("");
    setResults([]);

    if (!navigator.geolocation) {
      setMsg("Is browser me location support nahi hai.");
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await api.get("best-station/", {
            params: { lat: pos.coords.latitude, lng: pos.coords.longitude },
          });
          setResults(res.data);
          if (res.data.length === 0) {
            setMsg("Abhi koi station khula ya available nahi mila.");
          }
        } catch (err) {
          setMsg("Best station load nahi hua.");
        }
        setLoading(false);
      },
      () => {
        setMsg("Location allow karo, tabhi best station dikha sakte hain.");
        setLoading(false);
      }
    );
  };

  return (
    <div className="card">
      <button onClick={find} disabled={loading}>
        {loading ? "Dhoondh raha hoon..." : "Mere paas best station"}
      </button>
      {msg && <p>{msg}</p>}
      {results.map((r, i) => (
        <p key={r.id}>
          {i + 1}. <Link to={`/stations/${r.id}`}>{r.name}</Link>
          <br />
          {r.distance_km} km, wait {r.waiting_minutes} min, ₹{r.price_per_unit}
        </p>
      ))}
      {results.length > 0 && (
        <p style={{ fontSize: 12 }}>
          Score doori, waiting time aur price se nikla hai. Data sample hai.
        </p>
      )}
    </div>
  );
}