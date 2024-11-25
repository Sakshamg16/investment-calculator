import React, { useState } from "react";
import "../index.css";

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
    <div className="faq-item">
      <div className="faq-question" onClick={toggleDropdown}>
        <h3>{question}</h3>
        <span className={`faq-arrow ${isOpen ? "open" : ""}`}>&#9662;</span>
      </div>
      {isOpen && <div className="faq-answer">{renderAnswer(answer)}</div>}
    </div>
  );
}

export default FAQItem;
