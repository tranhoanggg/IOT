import "./App.css";
import React from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar/Navbar";
import Dashboard from "./components/Dashboard/Dashboard";
import DataSensor from "./components/DataSensor/DataSensor";
import ActionHistory from "./components/ActionHistory/ActionHistory";
import Profile from "./components/Profile/Profile";
import { SensorProvider } from "./context/SensorContext";

function App() {
  return (
    <SensorProvider>
      <Navbar />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/data-sensor" element={<DataSensor />} />
        <Route path="/action-history" element={<ActionHistory />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </SensorProvider>
  );
}

export default App;
