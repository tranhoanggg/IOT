import React, { createContext, useState, useEffect, useRef } from "react";
import mqtt from "mqtt";

export const SensorContext = createContext();

export const SensorProvider = ({ children }) => {
  const [currentData, setCurrentData] = useState({
    temp: 0,
    humid: 0,
    light: 0,
    timestamp: 0,
  });

  const [chartData, setChartData] = useState([]);
  const latestData = useRef(currentData);

  useEffect(() => {
    latestData.current = currentData;
  }, [currentData]);

  // 1. CHẠY NGẦM: KẾT NỐI MQTT
  useEffect(() => {
    const client = mqtt.connect("ws://localhost:9001", {
      username: "admin",
      password: "123",
      clientId: "react-global-" + Math.random().toString(16).substr(2, 8),
    });

    client.on("connect", () => {
      console.log("✅ Global MQTT Connected!");
      client.subscribe("sensors/data");
    });

    client.on("message", (topic, message) => {
      if (topic === "sensors/data") {
        try {
          const data = JSON.parse(message.toString());
          setCurrentData({
            temp: data.temp,
            humid: data.humid,
            light: data.light,
            timestamp: Date.now(),
          });
        } catch (error) {
          console.error("Lỗi parse JSON:", error);
        }
      }
    });

    return () => {
      if (client) client.end();
    };
  }, []);

  // 2. CHẠY NGẦM: NẠP DỮ LIỆU VÀO MẢNG BIỂU ĐỒ MỖI 2 GIÂY
  useEffect(() => {
    const interval = setInterval(() => {
      setChartData((prevData) => {
        if (latestData.current.timestamp === 0 && prevData.length === 0)
          return prevData;
        if (Date.now() - latestData.current.timestamp > 4000) return prevData;

        let nextTimeLabel = "0s";
        if (prevData.length > 0) {
          const lastTimeLabel = prevData[prevData.length - 1].time;
          const lastTimeVal = parseInt(lastTimeLabel);
          nextTimeLabel = `${lastTimeVal + 2}s`;
        }

        const newItem = {
          time: nextTimeLabel,
          temp: parseFloat(latestData.current.temp),
          humid: parseFloat(latestData.current.humid),
          light: parseFloat(latestData.current.light),
        };

        if (prevData.length < 31) return [...prevData, newItem];
        return [...prevData.slice(1), newItem];
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <SensorContext.Provider value={{ currentData, chartData }}>
      {children}
    </SensorContext.Provider>
  );
};
