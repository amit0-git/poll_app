import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./login.jsx";
import Signup from "./signup.jsx";
import Dashboard from "./dashboard.jsx";
import Vote from "./vote.jsx";
import Polls from "./polls.jsx";

function App() {
  const isAuthed = !!localStorage.getItem("token");

  const ProtectedRoute = ({ children }) => {
    return isAuthed ? children : <Navigate to="/login" replace />;
  };

  return (
    <>
      <Routes>
        <Route path="/" element={<Polls />} />
        <Route path="/polls" element={<Polls />} />
        <Route path="/polls/:id" element={    <ProtectedRoute><Vote /></ProtectedRoute>} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;