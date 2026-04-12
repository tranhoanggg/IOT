import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
  const [activeId, setActiveId] = useState(1);
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { id: 1, name: "Dashboard", path: "/dashboard" },
    { id: 2, name: "Data sensor", path: "/data-sensor" },
    { id: 3, name: "Action history", path: "/action-history" },
    { id: 4, name: "Profile", path: "/profile" },
  ];

  useEffect(() => {
    const currentPath = location.pathname;

    const activeItem = navItems.find(
      (item) => currentPath === item.path || currentPath.startsWith(item.path),
    );

    if (activeItem) {
      setActiveId(activeItem.id);
    } else if (currentPath === "/") {
      setActiveId(1);
    }
  }, [location.pathname]);

  return (
    <nav className="navbar-wrapper">
      <div className="navbar-container">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate("/dashboard");
          }}
        >
          <img
            src="/assets/images/logo.png"
            alt="Logo"
            className="navbar-logo"
          />
        </a>

        {navItems.map((item) => (
          <a
            key={item.id}
            href={item.path}
            className={`nav-item ${activeId === item.id ? "active" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              navigate(item.path);
            }}
          >
            {item.name}
          </a>
        ))}
      </div>
    </nav>
  );
};

export default Navbar;
