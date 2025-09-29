import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import Navbar from "./navbar.jsx";

function Vote() {
  const { id } = useParams();
  const [poll, setPoll] = useState(null);
  const [selected, setSelected] = useState(null);
  const [msg, setMsg] = useState("");

  const token = localStorage.getItem("token");
  const api = axios.create({
    baseURL: "http://localhost:3000",
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });

  const loadPoll = async () => {
    try {
      const { data } = await axios.get(`http://localhost:3000/api/polls/${id}`);
      setPoll(data.poll);
    } catch (err) {
      setMsg(err?.response?.data?.message || "Failed to load poll");
    }
  };

  useEffect(() => {
    loadPoll();
  }, [id]);

  const submitVote = async (e) => {
    e.preventDefault();
    if (selected === null) return setMsg("Please select an option.");
    setMsg("");
    try {
      const { data } = await api.post(`/api/polls/${id}/vote`, { optionIndex: selected });
      setPoll(data.poll);
      setMsg(data?.message || "Voted!");
    } catch (err) {
      setMsg(err?.response?.data?.message || "Voting failed");
    }
  };

  if (!poll) return (
    <>
      <Navbar />
      <p>Loading...</p>
      {msg && <p>{msg}</p>}
    </>
  );

  return (
    <>
      <Navbar />
      <h2>{poll.title}</h2>
      <p>{poll.description}</p>

      <form onSubmit={submitVote}>
        {(poll.options || []).map((opt, idx) => (
          <div key={idx}>
            <label>
              <input
                type="radio"
                name="option"
                checked={selected === idx}
                onChange={() => setSelected(idx)}
              />
              {opt}
              {Array.isArray(poll.tally) && poll.tally.length === poll.options.length ? (
                <span> — Votes: {poll.tally[idx]}</span>
              ) : null}
            </label>
          </div>
        ))}
        <button type="submit">Vote</button>
      </form>

      {Array.isArray(poll.tally) ? (
        <p>Total votes: {poll.tally.reduce((a, b) => a + b, 0)}</p>
      ) : null}

      {msg && <p>{msg}</p>}
    </>
  );
}

export default Vote;