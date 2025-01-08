import React from "react";
import FAQItem from "./FAQItem";
import CIFAQData from "../../data/CIFAQData.json";

function FAQSection({ data }) {
  return (
    <div
      id="faq"
      className="bg-[#f9fafb] rounded-xl p-6 shadow-md self-stretch"
    >
      <h2 className="text-black text-3xl font-bold text-center mb-6 ">
        Frequently Asked Questions
      </h2>
      {data.map((item, index) => (
        <FAQItem key={index} question={item.question} answer={item.answer} />
      ))}
    </div>
  );
}

export default FAQSection;
