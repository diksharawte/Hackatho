import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import api from "../api";
import BestStation from "./BestStation";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const available = (s) =>
  s.chargers.filter((c) => c.status === "available").length;

export default function Home() {
  const [stations, setStations] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("stations/")
      .then((res) => setStations(res.data))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>EV Charge Pune</h2>
        <p className="note">Demo mein sample data use ho raha hai, live data nahi.</p>
        <BestStation />
        {error && <p className="error">Error: {error}</p>}
        {stations.map((s) => (
          <Link className="card" to={`/stations/${s.id}`} key={s.id}>
            <h3>{s.name}</h3>
            <p>{s.area}</p>
            <p>₹{s.price_per_unit} per unit</p>
            <p>{available(s)} of {s.chargers.length} chargers available</p>
          </Link>
        ))}
      </aside>

      <MapContainer center={[18.5204, 73.8567]} zoom={11} className="map">
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {stations.map((s) => (
          <Marker key={s.id} position={[Number(s.latitude), Number(s.longitude)]}>
            <Popup>
              <b>{s.name}</b>
              <br />
              <Link to={`/stations/${s.id}`}>Details dekho</Link>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}