import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function AuthPage({ mode, onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const title = mode === "login" ? "Login" : "Register";

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post(`${mode}/`, { username, password });
      onLogin(res.data);
      navigate("/");
    } catch (err) {
      const data = err.response?.data;
      setError(data ? Object.values(data).flat().join(" ") : err.message);
    }
  };

  return (
    <form className="details form" onSubmit={submit}>
      <h2>{title}</h2>
      <input placeholder="Username" value={username}
        onChange={(e) => setUsername(e.target.value)} required />
      <input type="password" placeholder="Password" value={password}
        onChange={(e) => setPassword(e.target.value)} required />
      {error && <p className="error">{error}</p>}
      <button type="submit">{title}</button>
    </form>
  );
}