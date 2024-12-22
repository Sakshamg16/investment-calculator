import React from "react";
import { useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import "../index.css";

function CalculatorContainer({
  logoKey,
  name,
  description,
  navigateTo,
  bgColor,
}) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(navigateTo); // Navigate to the provided route
  };

  return (
    <div
      className="calculator-container"
      style={{ backgroundColor: bgColor }}
      onClick={handleClick}
    >
      <div className="calculator-logo">
        <img
          src={assets[logoKey]} // Use the logoKey to retrieve the SVG
          alt={`${name} logo`}
          className="logo-image"
        />
      </div>
      <h2 className="calculator-name">{name}</h2>
      <p className="calculator-description">{description}</p>
    </div>
  );
}

export default CalculatorContainer;
