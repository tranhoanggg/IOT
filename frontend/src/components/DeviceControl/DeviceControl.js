import React, { useState, useEffect } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import "./DeviceControl.css";

const BACKEND_URL = "http://localhost:5000";
const socket = io(BACKEND_URL);

const DEVICE_MAP = {
  fan: 1,
  light: 2,
  air_conditioner: 3,
};

const DeviceControl = () => {
  const [devices, setDevices] = useState({
    fan: { value: false, loading: false },
    light: { value: false, loading: false },
    air_conditioner: { value: false, loading: false },
  });

  useEffect(() => {
    const fetchInitialStatus = async () => {
      try {
        const response = await axios.get(`${BACKEND_URL}/api/devices/status`);

        setDevices((prev) => {
          const updatedDevices = { ...prev };

          response.data.forEach((device) => {
            const deviceKey = Object.keys(DEVICE_MAP).find(
              (key) => DEVICE_MAP[key] === device.id,
            );

            if (deviceKey) {
              updatedDevices[deviceKey] = {
                value: device.status === "ON",
                loading: false,
              };
            }
          });
          return updatedDevices;
        });
      } catch (error) {
        console.error("❌ Lỗi đồng bộ trạng thái ban đầu:", error);
      }
    };

    fetchInitialStatus();

    socket.on("device_status_update", (data) => {
      console.log("Socket nhận data:", data);

      const deviceKey = Object.keys(DEVICE_MAP).find(
        (key) => DEVICE_MAP[key] === data.deviceId,
      );

      if (deviceKey) {
        if (data.status === "FAILED") {
          alert(
            `❌ Cảnh báo: Điều khiển ${deviceKey.toUpperCase()} thất bại! Vui lòng kiểm tra lại thiết bị phần cứng.`,
          );

          setDevices((prev) => ({
            ...prev,
            [deviceKey]: {
              value: prev[deviceKey].value,
              loading: false,
            },
          }));
        } else {
          setDevices((prev) => ({
            ...prev,
            [deviceKey]: {
              value: data.status === "ON",
              loading: false,
            },
          }));
        }
      }
    });

    return () => {
      socket.off("device_status_update");
    };
  }, []);

  const handleToggle = async (deviceKey) => {
    if (devices[deviceKey].loading) return;

    setDevices((prev) => ({
      ...prev,
      [deviceKey]: { ...prev[deviceKey], loading: true },
    }));

    const currentVal = devices[deviceKey].value;
    const action = currentVal ? "OFF" : "ON";
    const deviceId = DEVICE_MAP[deviceKey];

    try {
      await axios.post(`${BACKEND_URL}/api/device/control`, {
        id: deviceId,
        action: action,
      });

      console.log(`📤 Đã gửi lệnh ${action} cho ${deviceKey}`);
    } catch (error) {
      console.error("❌ Lỗi gửi lệnh:", error);

      alert("Không thể kết nối đến Server!");
      setDevices((prev) => ({
        ...prev,
        [deviceKey]: { ...prev[deviceKey], loading: false },
      }));
    }
  };

  const renderDeviceItem = (key, label, IconSvg) => {
    const { value, loading } = devices[key];

    return (
      <div className="device-item" key={key}>
        <div className="device-info">
          {IconSvg(value)} <span className="device-name">{label}</span>
        </div>

        <div className="switch-wrapper">
          <span
            className={`switch-status ${loading ? "processing" : value ? "active" : "inactive"}`}
          >
            {loading ? "Processing" : value ? "ON" : "OFF"}
          </span>
          {loading ? (
            <div className="spinner-placeholder">
              <div className="loading-spinner"></div>
            </div>
          ) : (
            <input
              type="checkbox"
              className="control-switch"
              checked={value}
              onChange={() => handleToggle(key)}
            />
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="device-control-bar">
      <div className="control-header">
        <span className="control-title">Device Control</span>
      </div>

      <div className="devices-list">
        {renderDeviceItem("fan", "Fan", (isOn) => (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className={`dev-icon ${isOn ? "spin-fast" : ""}`}
            style={{ color: isOn ? "#10b981" : "#94a3b8" }}
          >
            <path d="M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618l1.45-5.412Z" />
            <circle cx="12" cy="12" r="2" />
          </svg>
        ))}

        {renderDeviceItem("light", "Light", (isOn) => (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className={`dev-icon ${isOn ? "glow-yellow" : ""}`}
            style={{ color: isOn ? "#f59e0b" : "#94a3b8" }}
          >
            <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.9 1.2 1.5 1.5 2.5" />
            <path d="M9 18h6" />
            <path d="M10 22h4" />
          </svg>
        ))}

        {renderDeviceItem("air_conditioner", "Air Conditioner", (isOn) => (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className={`dev-icon ${isOn ? "spin-slow glow-blue" : ""}`}
            style={{ color: isOn ? "#3b82f6" : "#94a3b8" }}
          >
            <line x1="12" y1="2" x2="12" y2="22" />
            <line x1="12" y1="2" x2="15" y2="5" />
            <line x1="12" y1="2" x2="9" y2="5" />
            <line x1="12" y1="22" x2="15" y2="19" />
            <line x1="12" y1="22" x2="9" y2="19" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <line x1="2" y1="12" x2="5" y2="9" />
            <line x1="2" y1="12" x2="5" y2="15" />
            <line x1="22" y1="12" x2="19" y2="9" />
            <line x1="22" y1="12" x2="19" y2="15" />
            <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
            <line x1="4.93" y1="19.07" x2="19.07" y2="4.93" />
          </svg>
        ))}
      </div>
    </div>
  );
};

export default DeviceControl;
