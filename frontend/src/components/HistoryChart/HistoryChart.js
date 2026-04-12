import React, { useContext } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend, // <-- Thêm Legend để hiển thị chú thích
} from "recharts";
import "./HistoryChart.css";
import { SensorContext } from "../../context/SensorContext";

const HistoryChart = ({ activeSensor }) => {
  const { chartData } = useContext(SensorContext);

  const getTicks = () => {
    if (chartData.length === 0) return [];
    return chartData
      .map((item) => item.time)
      .filter((timeLabel) => {
        const timeValue = parseInt(timeLabel);
        return timeValue % 10 === 0;
      });
  };

  const getOpacity = (lineKey) => {
    if (!activeSensor) return 1;
    return activeSensor === lineKey ? 1 : 0.15;
  };

  const getStrokeWidth = (lineKey) => {
    if (!activeSensor) return 3;
    return activeSensor === lineKey ? 4 : 2;
  };

  return (
    <div className="chart-container">
      <div className="chart-header">
        <div className="header-left">
          <h3 className="header-title">Live Data</h3>
        </div>
      </div>

      <div style={{ width: "100%", height: 290 }}>
        <ResponsiveContainer>
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#374151"
              vertical={false}
            />

            <XAxis
              dataKey="time"
              stroke="#9ca3af"
              tick={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              dy={10}
              ticks={getTicks()}
              interval={0}
            />

            <YAxis
              yAxisId="left"
              orientation="left"
              stroke="#eab308"
              domain={[0, 1024]}
              tickCount={5}
              tick={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />

            <YAxis
              yAxisId="right"
              orientation="right"
              stroke="#ef4444"
              domain={[0, 100]}
              tickCount={5}
              tick={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#111827",
                border: "none",
                borderRadius: "8px",
                color: "#fff",
              }}
            />

            <Legend verticalAlign="top" height={36} iconType="circle" />

            <Line
              yAxisId="right"
              type="monotone"
              dataKey="temp"
              name="Temperature (°C)"
              stroke="#ef4444"
              strokeWidth={getStrokeWidth("temp")}
              strokeOpacity={getOpacity("temp")}
              dot={false}
              isAnimationActive={false}
              activeDot={{ r: 6 }}
            />

            <Line
              yAxisId="right"
              type="monotone"
              dataKey="humid"
              name="Humidity (%)"
              stroke="#3b82f6"
              strokeWidth={getStrokeWidth("humid")}
              strokeOpacity={getOpacity("humid")}
              dot={false}
              isAnimationActive={false}
              activeDot={{ r: 6 }}
            />

            <Line
              yAxisId="left"
              type="monotone"
              dataKey="light"
              name="Light Intensity (Lux)"
              stroke="#eab308"
              strokeWidth={getStrokeWidth("light")}
              strokeOpacity={getOpacity("light")}
              dot={false}
              isAnimationActive={false}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default HistoryChart;
