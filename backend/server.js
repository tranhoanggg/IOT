require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./db");
const mqtt = require("mqtt");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

app.use(cors());
app.use(express.json());

const mqttClient = mqtt.connect("mqtt://localhost:1884", {
  username: "admin",
  password: "123",
  clientId: "nodejs-backend-" + Math.random().toString(16).substr(2, 8),
});

mqttClient.on("error", (err) => {
  console.error("ERROR: Lỗi kết nối MQTT:", err.message);
});

mqttClient.on("offline", () => {
  console.log("WARNING: Backend đang bị ngắt kết nối với MQTT Broker");
});

const SENSOR_MAP = { temp: 1, humid: 2, light: 3 };
const DEVICE_MAP = { 1: "fan", 2: "light", 3: "mist" };

mqttClient.on("connect", () => {
  console.log("SUCCESS: Backend connected to MQTT Broker");
  mqttClient.subscribe("sensors/data");
  mqttClient.subscribe("devices/status");
  mqttClient.subscribe("devices/sync/request");
});

async function executeDeviceControl(deviceId, action) {
  try {
    const deviceName = DEVICE_MAP[deviceId];
    if (!deviceName) return;

    console.log(`PROCESS: [Gửi lệnh ${action} tới ${deviceName}]`);

    const [result] = await db.query(
      `INSERT INTO action_history (device_id, action, status) VALUES (?, ?, 'PENDING')`,
      [deviceId, action],
    );
    const historyId = result.insertId;

    const payload = JSON.stringify({ id: deviceId, action: action });
    mqttClient.publish("devices/set", payload);

    setTimeout(async () => {
      const [rows] = await db.query(
        `SELECT status FROM action_history WHERE id = ?`,
        [historyId],
      );

      if (rows.length > 0 && rows[0].status === "PENDING") {
        console.log(`❌ TIMEOUT: Lệnh ${action} tới ${deviceName} thất bại!`);

        await db.query(
          `UPDATE action_history SET status = 'FAILED' WHERE id = ?`,
          [historyId],
        );

        io.emit("device_status_update", {
          deviceId: parseInt(deviceId),
          status: "FAILED",
        });
      }
    }, 5000);
  } catch (err) {
    console.error("ERROR: Lỗi điều khiển thiết bị:", err);
  }
}

mqttClient.on("message", async (topic, message) => {
  const msgString = message.toString();

  if (topic === "sensors/data") {
    try {
      const data = JSON.parse(msgString);

      for (const [key, value] of Object.entries(data)) {
        const sensorId = SENSOR_MAP[key];
        if (sensorId) {
          await db.query(
            "INSERT INTO sensor_data (sensor_id, value, created_at) VALUES (?, ?, NOW())",
            [sensorId, value],
          );
        }
      }

      io.emit("new_sensor_data", data);
    } catch (e) {
      console.error("ERROR: Lỗi parse JSON cảm biến:", e);
    }
  } else if (topic === "devices/status") {
    try {
      const data = JSON.parse(msgString);
      const deviceId = data.id;
      const status = data.status;

      console.log(`PROCESS: Nhận phản hồi từ ID [${deviceId}]: ${status}`);

      if (deviceId) {
        await db.query("UPDATE devices SET status = ? WHERE id = ?", [
          status,
          deviceId,
        ]);

        await db.query(
          `UPDATE action_history SET status = 'SUCCESS' WHERE device_id = ? AND status = 'PENDING' ORDER BY id DESC LIMIT 1`,
          [deviceId],
        );

        io.emit("device_status_update", {
          deviceId: parseInt(deviceId),
          status: status,
        });
      }
    } catch (e) {
      console.error("ERROR: Lỗi parse JSON status từ mạch:", e);
    }
  } else if (topic === "devices/sync/request") {
    try {
      console.log(
        "SYNC: Mạch vừa khởi động, đang gửi lại trạng thái cuối cùng...",
      );

      const [rows] = await db.query("SELECT id, status FROM devices");

      rows.forEach((row) => {
        const payload = JSON.stringify({ id: row.id, action: row.status });
        mqttClient.publish("devices/set", payload);
      });
    } catch (e) {
      console.error("ERROR: Lỗi đồng bộ trạng thái:", e);
    }
  }
});

app.post("/api/device/control", async (req, res) => {
  try {
    const { id, action } = req.body;
    await executeDeviceControl(id, action);
    res.json({ success: true, message: "Lệnh đã được gửi đi" });
  } catch (error) {
    res.status(500).json({ error: "Lỗi server" });
  }
});

// API ACTION HISTORY
app.get("/api/action-history", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 8;
    const offset = (page - 1) * limit;

    const filterDevice = req.query.device || "";
    const filterAction = req.query.action || "";
    const filterStatus = req.query.status || "";
    const filterDateTime = req.query.dateTime || "";

    const sortBy = req.query.sortBy || "id";
    const sortDir = req.query.sortDir
      ? req.query.sortDir.toUpperCase()
      : "DESC";

    let whereConditions = [];
    let queryParams = [];

    if (filterDevice && filterDevice !== "all") {
      whereConditions.push("d.name = ?");
      queryParams.push(filterDevice);
    }
    if (filterAction && filterAction !== "all") {
      whereConditions.push("ah.action = ?");
      queryParams.push(filterAction);
    }
    if (filterStatus && filterStatus !== "all") {
      whereConditions.push("ah.status = ?");
      queryParams.push(filterStatus);
    }
    if (filterDateTime) {
      const dateParts = filterDateTime.trim().split(/\s+/);
      dateParts.forEach((part) => {
        whereConditions.push("CAST(ah.created_at AS CHAR) LIKE ?");
        queryParams.push(`%${part}%`);
      });
    }

    const whereClause =
      whereConditions.length > 0
        ? `WHERE ${whereConditions.join(" AND ")}`
        : "";

    const validColumns = ["id", "created_at"];
    const actualSortBy = validColumns.includes(sortBy) ? sortBy : "id";
    const actualSortDir = ["ASC", "DESC"].includes(sortDir) ? sortDir : "DESC";

    const orderClause = `ORDER BY ah.${actualSortBy} ${actualSortDir}`;

    const countQuery = `
        SELECT COUNT(*) as total 
        FROM action_history ah
        JOIN devices d ON ah.device_id = d.id
        ${whereClause}`;

    const dataQuery = `
        SELECT ah.id, d.name as device_name, ah.action, ah.status, ah.created_at
        FROM action_history ah
        JOIN devices d ON ah.device_id = d.id
        ${whereClause}
        ${orderClause}
        LIMIT ? OFFSET ?`;

    const [countResult] = await db.query(countQuery, queryParams);
    const totalItems = countResult[0].total;
    const totalPages = Math.ceil(totalItems / limit);

    const [rows] = await db.query(dataQuery, [...queryParams, limit, offset]);

    res.json({
      data: rows,
      pagination: { page, limit, totalItems, totalPages },
      totalCount: totalItems,
    });
  } catch (error) {
    console.error("Lỗi lấy action history:", error);
    res.status(500).json({ message: "Lỗi Server" });
  }
});

// API SENSOR DATA
app.get("/api/sensor-data", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 8;
    const offset = (page - 1) * limit;

    const type = req.query.type || "all";
    const searchDateTime = req.query.dateTime || "";
    const searchValue = req.query.value || "";

    const sortBy = req.query.sortBy || "id";
    const sortDir = req.query.sortDir
      ? req.query.sortDir.toUpperCase()
      : "DESC";

    let whereConditions = [];
    let queryParams = [];

    if (type !== "all") {
      whereConditions.push("s.name = ?");
      queryParams.push(type);
    }
    if (searchDateTime) {
      const dateParts = searchDateTime.trim().split(/\s+/);
      dateParts.forEach((part) => {
        whereConditions.push("CAST(sd.created_at AS CHAR) LIKE ?");
        queryParams.push(`%${part}%`);
      });
    }
    if (searchValue) {
      whereConditions.push("CAST(sd.value AS CHAR) LIKE ?");
      queryParams.push(`%${searchValue.trim()}%`);
    }

    const whereClause =
      whereConditions.length > 0
        ? `WHERE ${whereConditions.join(" AND ")}`
        : "";

    const validColumns = ["id", "value", "created_at"];
    const actualSortBy = validColumns.includes(sortBy) ? sortBy : "id";
    const actualSortDir = ["ASC", "DESC"].includes(sortDir) ? sortDir : "DESC";

    const orderClause = `ORDER BY sd.${actualSortBy} ${actualSortDir}`;

    const countQuery = `
        SELECT COUNT(*) as total 
        FROM sensor_data sd 
        JOIN sensors s ON sd.sensor_id = s.id 
        ${whereClause}`;

    const dataQuery = `
        SELECT sd.id, s.name as sensor_name, sd.value, sd.created_at
        FROM sensor_data sd
        JOIN sensors s ON sd.sensor_id = s.id
        ${whereClause}
        ${orderClause}
        LIMIT ? OFFSET ?`;

    const [countResult] = await db.query(countQuery, queryParams);
    const totalItems = countResult[0].total;
    const totalPages = Math.ceil(totalItems / limit);

    const [rows] = await db.query(dataQuery, [...queryParams, limit, offset]);

    res.json({
      data: rows,
      pagination: { page, limit, totalItems, totalPages },
      totalCount: totalItems,
    });
  } catch (error) {
    console.error("Lỗi lấy sensor data:", error);
    res.status(500).json({ message: "Lỗi Server" });
  }
});

app.get("/api/devices/status", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT id, name, status FROM devices");
    res.json(rows);
  } catch (error) {
    console.error("Lỗi lấy trạng thái thiết bị:", error);
    res.status(500).json({ error: "Lỗi server" });
  }
});

const PORT = 5000;
server.listen(PORT, () => {
  console.log(`SUCCESS: Server chạy tại http://localhost:${PORT}`);
});
