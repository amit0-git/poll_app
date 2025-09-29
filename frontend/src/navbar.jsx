import React from 'react'
import { Link, useNavigate } from 'react-router-dom'

function navbar() {
  const navigate = useNavigate();
  const isAuthed = !!localStorage.getItem("token");

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <>
    <header className="navbar">
      <div className="nav-inner">
        <Link to="/" className="brand">Polling App</Link>
        <nav className="nav-links">
          <Link to="/polls">All Polls</Link>
          <Link to="/dashboard">My Dashboard</Link>
        </nav>
        <div className="nav-actions">
          {!isAuthed ? (
            <>
              <Link to="/login" className="btn btn-outline">Login</Link>
              <Link to="/signup" className="btn btn-primary">Signup</Link>
            </>
          ) : (
            <button className="btn btn-outline" onClick={logout}>Logout</button>
          )}
        </div>
      </div>
    </header>
    </>
  )
}

export default navbar