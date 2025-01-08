import React, { useState } from "react";

function FAQItem({ question, answer }) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleDropdown = () => setIsOpen(!isOpen);

  // Convert newlines to `<br />` elements
  const renderAnswer = (text) =>
    text.split("\n").map((line, index) => (
      <span key={index}>
        {line}
        <br />
      </span>
    ));

  return (
    <div className="mb-4 rounded-lg shadow-md overflow-hidden bg-[#f9fafb] cursor-pointer transition-shadow duration-300 ease-in-out hover:shadow-lg">
      <div
        className="flex justify-between items-center p-4 font-sans text-base font-bold text-[#451e70]"
        onClick={toggleDropdown}
      >
        <h3>{question}</h3>
        <span
          className={`text-2xl transition-transform duration-300 ease-in-out ${
            isOpen ? "rotate-180" : ""
          }`}
        >
          &#9662;
        </span>
      </div>
      {isOpen && (
        <div className="p-4 text-base font-sans text-black leading-relaxed bg-[#f9fafb]">
          {renderAnswer(answer)}
        </div>
      )}
    </div>
  );
}

export default FAQItem;
