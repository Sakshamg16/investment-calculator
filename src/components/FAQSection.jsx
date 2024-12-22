import React from "react";
import FAQItem from "./FAQItem";
import CIFAQData from "../data/CIFAQData.json";

function FAQSection({ data }) {
  return (
    <div id="faq" className="faq-section">
      <h2 className="faq-heading">Frequently Asked Questions</h2>
      {data.map((item, index) => (
        <FAQItem key={index} question={item.question} answer={item.answer} />
      ))}
    </div>
  );
}

export default FAQSection;
