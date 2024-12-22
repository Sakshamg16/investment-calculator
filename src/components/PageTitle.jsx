import React from "react";
import "../index.css";

function PageTitle({ title, subtitle }) {
  return (
    <div className="page-title-container">
      <h1 className="page-title">{title}</h1>
      <p className="page-subtitle">{subtitle}</p>
      <div className="title-divider"></div>
    </div>
  );
}

export default PageTitle;
