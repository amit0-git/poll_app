import React, { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "./navbar.jsx";
import { Link } from "react-router-dom";

function Polls() {
  const [polls, setPolls] = useState([]);
  const [msg, setMsg] = useState("");

  const load = async () => {
    try {
      const { data } = await axios.get("http://localhost:3000/api/polls");
      setPolls(data.polls || []);
    } catch (err) {
      setMsg(err?.response?.data?.message || "Failed to load polls");
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <>
      <Navbar />
      <h1>All Polls</h1>
      {msg && <p>{msg}</p>}
      <ul>
        {polls.map((p) => (
          <li key={p._id}>
            <strong>{p.title}</strong> — {p.description}
            {p.options?.length ? (
              <span> | Options: {p.options.join(", ")}</span>
            ) : null}
            <Link to={`/polls/${p._id}`} style={{ marginLeft: 8 }}>Vote/View</Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export default Polls;