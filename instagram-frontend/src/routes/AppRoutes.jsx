import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "../Pages/Login";
import Register from "../Pages/Register";
import Home from "../Pages/Home"; // <-- 1. Make sure Home is imported correctly!
import Profile from "../Pages/Profile";
import Explore from "../Pages/Explore";
import Chat from "../Pages/Chat";
function AppRoutes() {
  return (
    <Router>
      <Routes>
        {/* Redirect empty path to login */}
        <Route path="/" element={<Navigate to="/login" />} />
        
        {/* Define your working paths */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* 2. ADD THIS LINE SO THE ROUTER KNOWS WHAT /home IS */}
        <Route path="/home" element={<Home />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/chat" element={<Chat />} />
      </Routes>
    </Router>
  );
}

export default AppRoutes;