import React, { useState, useEffect } from "react";
import axios from "axios";
import { format } from "date-fns";
import { getPaginationItems } from "../../utils/paginationUtils";
import "./DataSensor.css";

const DataSensor = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 8,
    totalItems: 0,
    totalPages: 1,
  });

  const [limitInput, setLimitInput] = useState(8);
  const [filterType, setFilterType] = useState("all");
  const [filterDateTime, setFilterDateTime] = useState("");
  const [filterValue, setFilterValue] = useState("");

  const [sortConfig, setSortConfig] = useState({
    key: "id",
    direction: "DESC",
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `http://localhost:5000/api/sensor-data`,
        {
          params: {
            page: pagination.page,
            limit: pagination.limit,
            type: filterType,
            dateTime: filterDateTime,
            value: filterValue,
            sortBy: sortConfig.key,
            sortDir: sortConfig.direction,
          },
        },
      );
      setData(response.data.data);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error("Lỗi tải dữ liệu:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [
    pagination.page,
    pagination.limit,
    filterType,
    filterDateTime,
    filterValue,
    sortConfig,
  ]);

  const handleFilterChange = (setter) => (e) => {
    setter(e.target.value);
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleLimitChange = (e) => {
    setLimitInput(e.target.value);
  };

  const applyLimit = () => {
    let newLimit = parseInt(limitInput);
    if (isNaN(newLimit) || newLimit <= 0) {
      newLimit = 8;
      setLimitInput(8);
    }
    setPagination((prev) => ({ ...prev, limit: newLimit, page: 1 }));
  };

  const handleLimitKeyDown = (e) => {
    if (e.key === "Enter") applyLimit();
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPagination((prev) => ({ ...prev, page: newPage }));
    }
  };

  const requestSort = (key) => {
    let direction = "ASC";
    if (sortConfig.key === key && sortConfig.direction === "ASC") {
      direction = "DESC";
    }
    setSortConfig({ key, direction });
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const formatDate = (isoString) => {
    if (!isoString) return "";
    return format(new Date(isoString), "yyyy-MM-dd HH:mm:ss");
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
  };

  const getBadgeClass = (name) => {
    if (name === "Temperature") return "temperature";
    if (name === "Humidity") return "humidity";
    if (name === "Light") return "light";
    return "";
  };

  const getUnit = (name) => {
    if (name === "Temperature") return "°C";
    if (name === "Humidity") return "%";
    if (name === "Light") return "lux";
    return "";
  };

  const renderSortArrows = (columnKey) => {
    const isActive = sortConfig.key === columnKey;
    const isAsc = isActive && sortConfig.direction === "ASC";
    const isDesc = isActive && sortConfig.direction === "DESC";

    return (
      <div className="sort-arrows">
        <svg
          className={`sort-arrow ${isAsc ? "active" : ""}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <polyline points="18 15 12 9 6 15"></polyline>
        </svg>
        <svg
          className={`sort-arrow ${isDesc ? "active" : ""}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </div>
    );
  };

  return (
    <div className="data-sensor-page">
      <div className="data-sensor-wrapper">
        <div className="table-header">
          <h2 className="table-title">Sensor Data</h2>

          <div className="filter-group">
            <select
              className="filter-input"
              value={filterType}
              onChange={(e) => {
                const newType = e.target.value;
                setFilterType(newType);
                if (newType === "all" && sortConfig.key === "value") {
                  setSortConfig({ key: "created_at", direction: "DESC" });
                }
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
            >
              <option value="all">All Sensors</option>
              <option value="Temperature">Temperature</option>
              <option value="Humidity">Humidity</option>
              <option value="Light">Light</option>
            </select>

            <input
              type="text"
              className="filter-input value-input"
              placeholder="Value"
              value={filterValue}
              onChange={handleFilterChange(setFilterValue)}
            />

            <input
              type="text"
              className="filter-input datetime-input"
              placeholder="2026-03-16 09:37:49"
              value={filterDateTime}
              onChange={handleFilterChange(setFilterDateTime)}
            />
          </div>
        </div>

        <div className="table-scroll-container">
          <table className="sensor-table">
            <thead>
              <tr>
                <th style={{ width: "10%" }} onClick={() => requestSort("id")}>
                  <div className="th-content clickable">
                    ID
                    {renderSortArrows("id")}
                  </div>
                </th>

                <th style={{ width: "25%" }}>
                  <div className="th-content">Sensor Name</div>
                </th>

                <th
                  style={{ width: "25%" }}
                  onClick={() => filterType !== "all" && requestSort("value")}
                >
                  <div
                    className={`th-content ${filterType !== "all" ? "clickable" : ""}`}
                    title={
                      filterType === "all"
                        ? "Chỉ hỗ trợ sắp xếp khi chọn 1 loại Sensor cụ thể"
                        : ""
                    }
                  >
                    Value
                    {filterType !== "all" && renderSortArrows("value")}
                  </div>
                </th>

                <th
                  style={{ width: "40%" }}
                  onClick={() => requestSort("created_at")}
                >
                  <div className="th-content clickable">
                    Time
                    {renderSortArrows("created_at")}
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" className="text-center">
                    Loading data...
                  </td>
                </tr>
              ) : data.length > 0 ? (
                data.map((item) => {
                  const timeString = formatDate(item.created_at);

                  return (
                    <tr key={item.id}>
                      {/* HIỂN THỊ ID TỪ DATABASE THAY VÌ SỐ THỨ TỰ */}
                      <td style={{ fontWeight: "600", color: "#64748b" }}>
                        #{item.id}
                      </td>
                      <td>
                        <span
                          className={`type-badge ${getBadgeClass(item.sensor_name)}`}
                        >
                          {item.sensor_name}
                        </span>
                      </td>
                      <td style={{ fontWeight: "600" }}>
                        {item.value}{" "}
                        <span className="unit-text">
                          {getUnit(item.sensor_name)}
                        </span>
                      </td>
                      <td>
                        <div className="time-cell">
                          {timeString}
                          <button
                            className="copy-btn"
                            onClick={() => handleCopy(timeString)}
                            title="Copy DateTime"
                          >
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <rect
                                x="9"
                                y="9"
                                width="13"
                                height="13"
                                rx="2"
                                ry="2"
                              ></rect>
                              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="4" className="text-center">
                    No matching records found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          <div className="bottom-limit">
            <span className="limit-label">Hiển thị</span>
            <input
              type="number"
              className="bottom-limit-input"
              value={limitInput}
              onChange={handleLimitChange}
              onBlur={applyLimit}
              onKeyDown={handleLimitKeyDown}
              min="1"
            />
            <span className="limit-label">
              trong {pagination.totalItems || 0} kết quả
            </span>
          </div>

          <div className="pagination-container">
            <button
              className="btn-page control-btn"
              disabled={pagination.page === 1}
              onClick={() => handlePageChange(pagination.page - 1)}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ width: "18px", height: "18px" }}
              >
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
            </button>

            {getPaginationItems(pagination.page, pagination.totalPages).map(
              (item, index) => {
                if (item === "...")
                  return (
                    <span key={index} className="pagination-dots">
                      ...
                    </span>
                  );
                return (
                  <button
                    key={index}
                    className={`btn-page ${pagination.page === item ? "active" : ""}`}
                    onClick={() => handlePageChange(item)}
                  >
                    {item}
                  </button>
                );
              },
            )}

            <button
              className="btn-page control-btn"
              disabled={pagination.page === pagination.totalPages}
              onClick={() => handlePageChange(pagination.page + 1)}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ width: "18px", height: "18px" }}
              >
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataSensor;
