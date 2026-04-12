import React, { useState, useContext } from "react";
import "./Dashboard.css";
import SensorCard from "../SensorCard/SensorCard";
import HistoryChart from "../HistoryChart/HistoryChart";
import DeviceControl from "../DeviceControl/DeviceControl";
import { SensorContext } from "../../context/SensorContext";

const Dashboard = () => {
  const [activeSensor, setActiveSensor] = useState(null);

  const { currentData } = useContext(SensorContext);

  const handleCardClick = (sensorType) => {
    setActiveSensor((prev) => (prev === sensorType ? null : sensorType));
  };

  return (
    <div className="dashboard-wrapper">
      <div className="dashboard-cards-container">
        <SensorCard
          title="Temperature"
          icon="🌡️"
          color="red"
          unit="°C"
          value={currentData.temp}
          isSelected={activeSensor === "temp"}
          onClick={() => handleCardClick("temp")}
        />
        <SensorCard
          title="Humidity"
          icon="💧"
          color="blue"
          unit="%"
          value={currentData.humid}
          isSelected={activeSensor === "humid"}
          onClick={() => handleCardClick("humid")}
        />
        <SensorCard
          title="Light Intensity"
          icon="☀️"
          color="yellow"
          unit=" lux"
          value={currentData.light}
          isSelected={activeSensor === "light"}
          onClick={() => handleCardClick("light")}
        />
      </div>

      <div className="dashboard-bottom-row">
        <HistoryChart activeSensor={activeSensor} />
        <DeviceControl />
      </div>
    </div>
  );
};

export default Dashboard;
