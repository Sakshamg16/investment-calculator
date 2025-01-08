import React from "react";
import { assets } from "../../assets/assets";

function CalculatorContainer({
  logoKey,
  name,
  description,
  navigateTo,
  bgColor,
}) {
  const handleClick = () => {
    window.open(navigateTo, "_blank"); // Open the route in a new tab
  };

  return (
    <div
      className={`flex flex-col items-center text-center border-4 rounded-lg p-5 transition-transform ease-in-out duration-200 cursor-pointer shadow-md max-w-[20rem] m-4 hover:bg-[#e6ecf2] hover:-translate-y-1 hover:shadow-lg`}
      style={{ backgroundColor: bgColor, borderColor: "#451e70" }}
      onClick={handleClick}
    >
      <div className="mb-4 h-12 w-24">
        <img
          src={assets[logoKey]} // Use the logoKey to retrieve the SVG
          alt={`${name} logo`}
          className="w-[70px]" // Adjust width as needed
        />
      </div>
      <h2 className="text-[1.5rem] font-bold text-[#451e70]">{name}</h2>
      <p className="text-[1rem] text-[#64748b]">{description}</p>
    </div>
  );
}

export default CalculatorContainer;
