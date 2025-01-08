import React from "react";

function CalcStat({ label, text, altText, cardWidth, cardHeight }) {
  const formattedText =
    "$" + Number(text).toLocaleString("en-US", { minimumFractionDigits: 2 });

  return (
    <div
      className={`bg-gray-50 rounded-lg shadow-md p-8 pt-20 pb-20 flex items-center justify-center text-center mt-0 relative`}
      style={{ width: cardWidth, height: cardHeight, maxHeight: "7.8125rem" }}
    >
      <p className="absolute top-2 left-3 text-base font-bold text-black m-0">
        {label}
      </p>
      <h3 className="font-bold font-mono whitespace-nowrap break-words text-[#451e70] c-mob:text-[2.5rem] c-lg:text-[50px] ">
        {altText ? altText : formattedText}
      </h3>
    </div>
  );
}

export default CalcStat;
