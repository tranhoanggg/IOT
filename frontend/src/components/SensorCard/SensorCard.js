import React from "react";
import "./SensorCard.css";

const SensorCard = ({
  title,
  icon,
  color,
  value,
  unit,
  isSelected,
  onClick,
}) => {
  let opacity = 0;
  let showEffect = false;

  if (color === "red") {
    opacity = Math.min(Math.max(value / 50, 0.05), 0.55);
    if (value >= 20) showEffect = true;
  } else if (color === "blue") {
    opacity = Math.min(Math.max(value / 100, 0.05), 0.5);
    if (value >= 70) showEffect = true;
  } else if (color === "yellow") {
    opacity = Math.min(Math.max(value / 1000, 0.05), 0.45);
    if (value >= 800) showEffect = true;
  }

  const rgbMap = {
    red: "239, 68, 68",
    blue: "59, 130, 246",
    yellow: "245, 158, 11",
  };

  const dynamicBackground = `rgba(${rgbMap[color]}, ${opacity})`;

  return (
    <div
      className={`sensor-card theme-${color} ${isSelected ? "selected" : ""}`}
      style={{ backgroundColor: dynamicBackground, cursor: "pointer" }}
      onClick={onClick}
    >
      {/* ── 🌡️ HEAT EFFECT ── */}
      {showEffect && color === "red" && (
        <div className="effect-heat-container">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="heat-particle" />
          ))}
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={`bloom-${i}`} className="heat-bloom" />
          ))}
        </div>
      )}

      {/* ── 💧 RAIN EFFECT ── */}
      {showEffect && color === "blue" && (
        <div className="effect-rain-container">
          {Array.from({ length: 18 }).map((_, i) => (
            <div key={i} className="rain-drop" />
          ))}
        </div>
      )}

      {/* ── ☀️ LIGHT RAY EFFECT ── */}
      {showEffect && color === "yellow" && (
        <>
          <div className="light-spill" />
          <div className="effect-light-container">
            <div className="light-rays">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="light-ray" />
              ))}
            </div>
          </div>
        </>
      )}

      <div className="card-left">
        <span className="card-icon">{icon}</span>
        <span className="card-title">{title}</span>
      </div>

      <div className="value-text">
        {value} <span className="unit-text">{unit}</span>
      </div>
    </div>
  );
};

export default SensorCard;
