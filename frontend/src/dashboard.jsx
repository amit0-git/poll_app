import React, { useEffect, useState } from "react";
import Navbar from "./navbar.jsx";
import axios from "axios";
import { Link } from "react-router-dom";

function dashboard() {
  const [form, setForm] = useState({ title: "", description: "", optionsText: "" });
  const [msg, setMsg] = useState("");
  const [polls, setPolls] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const token = localStorage.getItem("token");
  const api = axios.create({
    baseURL: "http://localhost:3000",
    headers: { Authorization: token ? `Bearer ${token}` : "" }
  });

  const loadMyPolls = async () => {
    try {
      const { data } = await api.get("/api/polls/my");
      setPolls(data.polls || []);
    } catch (err) {
      setMsg(err?.response?.data?.message || "Failed to load polls");
    }
  };

  useEffect(() => {
    loadMyPolls();
  }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const splitOptions = (text) =>
    text
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    const payload = {
      title: form.title,
      description: form.description,
      options: splitOptions(form.optionsText)
    };
    try {
      if (editingId) {
        await api.put(`/api/polls/${editingId}`, payload);
        setMsg("Poll updated.");
      } else {
        await api.post("/api/polls", payload);
        setMsg("Poll created.");
      }
      setForm({ title: "", description: "", optionsText: "" });
      setEditingId(null);
      loadMyPolls();
    } catch (err) {
      setMsg(err?.response?.data?.message || "Request failed");
    }
  };

  const startEdit = (p) => {
    setEditingId(p._id);
    setForm({
      title: p.title,
      description: p.description,
      optionsText: (p.options || []).join(", ")
    });
  };

  return (
    <>
      <Navbar />
      <h1>Polling App Dashboard</h1>

      <form onSubmit={onSubmit}>
        <input
          name="title"
          type="text"
          placeholder="Title"
          value={form.title}
          onChange={onChange}
        />
        <input
          name="description"
          type="text"
          placeholder="Description"
          value={form.description}
          onChange={onChange}
        />
        <input
          name="optionsText"
          type="text"
          placeholder="Options (comma separated)"
          value={form.optionsText}
          onChange={onChange}
        />
        <br />
        <br />
        <button type="submit">{editingId ? "Update Poll" : "Create Poll"}</button>
      </form>

      {msg && <p>{msg}</p>}

      <h3>Your Polls</h3>
      <ul>
        {polls.map((p) => (
          <li key={p._id}>
            <strong>{p.title}</strong> — {p.description}
            {p.options?.length ? (
              <span> | Options: {p.options.join(", ")}</span>
            ) : null}
            <button onClick={() => startEdit(p)}>Edit</button>
            <Link to={`/polls/${p._id}`} style={{ marginLeft: 8 }}>Vote/View</Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export default dashboard;