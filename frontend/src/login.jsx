import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

function login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      const { data } = await axios.post(
        "http://localhost:3000/api/auth/login",
        form
      );
      const token = data?.token;
      if (token) {
        localStorage.setItem("token", token);
        navigate("/dashboard", { replace: true });
      } else {
        setMsg("Login failed");
      }
    } catch (err) {
      setMsg(err?.response?.data?.message || "Login failed");
    }
  };

  return (
    <>
      <h1>Login</h1>
      <form onSubmit={onSubmit}>
        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={onChange}
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={onChange}
        />
        <button type="submit">Login</button>
      </form>
      <div>
        <span>Don't have an account? </span>
        <Link to="/signup" className="btn btn-link">Create one</Link>
      </div>
      {msg && <p>{msg}</p>}
    </>
  );
}

export default login;