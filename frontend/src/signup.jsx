import React, { useState } from "react";
import axios from "axios";

function signup() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [msg, setMsg] = useState("");

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      const { data } = await axios.post("http://localhost:3000/api/auth/signup", form);
      setMsg(data?.message || "Signup successful. You can now log in.");
      setForm({ name: "", email: "", password: "" });
    } catch (err) {
      setMsg(err?.response?.data?.message || "Signup failed");
    }
  };

  return (
    <>
      <h1>Signup</h1>
      <form onSubmit={onSubmit}>
        <input
          name="name"
          type="text"
          placeholder="Name"
          value={form.name}
          onChange={onChange}
        />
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
        <button type="submit">Signup</button>
      </form>
      {msg && <p>{msg}</p>}
    </>
  );
}

export default signup;