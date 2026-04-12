import React from "react";
import "./Profile.css";

const Profile = () => {
  const studentInfo = {
    fullName: "Trần Minh Hoàng",
    birthDate: "29/06/2004",
    studentId: "B22DCPT099",
    className: "D22PTDPT02",
  };

  const projectLinks = [
    {
      name: "Figma Design",
      url: "https://www.figma.com/design/mQTWmnQGUj8bfjbcgsQiwq/IoT?node-id=0-1&p=f&t=1GERDtQWZljOUlYb-0",
      icon: "️🎨",
    },
    {
      name: "API Document",
      url: "https://web.postman.co/workspace/66948e3e-276a-402f-8e56-a2bc12f79182/documentation/42824193-43af10d4-303c-45a4-8c1f-c8b7b69cd6f9",
      icon: "📄",
    },
    {
      name: "Github Repository",
      url: "https://github.com/tranhoanggg/IOT",
      icon: "💻",
    },
    {
      name: "Project Report (PDF)",
      url: "https://drive.google.com/file/d/1x2qdBcTHeXW6C9iQKlyyfAbAvj4os2M-/view?usp=drive_link",
      icon: "📂",
    },
  ];

  return (
    <div className="profile-wrapper">
      <div className="profile-card">
        <div className="profile-left">
          <div className="avatar-container">
            <img
              src="/assets/images/avatar.jpg"
              alt="Avatar"
              className="avatar-img"
            />
          </div>
        </div>

        <div className="profile-right">
          <div className="info-section">
            <h3 className="section-title">Personal Information</h3>
            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">Full Name</span>
                <span className="info-value">{studentInfo.fullName}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Date of Birth</span>
                <span className="info-value">{studentInfo.birthDate}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Student ID</span>
                <span className="info-value">{studentInfo.studentId}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Class</span>
                <span className="info-value">{studentInfo.className}</span>
              </div>
            </div>
          </div>

          <div className="links-section">
            <h3 className="section-title">Project Resources</h3>
            <div className="link-grid">
              {projectLinks.map((link, index) => (
                <a
                  key={index}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-card"
                >
                  <span className="link-name">
                    <span style={{ marginRight: "10px" }}>{link.icon}</span>
                    {link.name}
                  </span>
                  <span className="link-icon">↗</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
