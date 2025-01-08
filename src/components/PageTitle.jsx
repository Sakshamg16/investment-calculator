import React from "react";
import "../index.css";

function PageTitle({ title, subtitle }) {
  return (
    <div class="text-center mx-auto my-8 p-8 bg-[#e6ecf2] rounded-xl w-4/5">
      <h1 class="text-5xl font-bold text-[#451e70] m-0">{title}</h1>
      <p class="text-lg italic text-[#666] mt-4 mb-8">{subtitle}</p>
      <div class="w-1/2 h-[2px] bg-[#451e70] mx-auto"></div>
    </div>
  );
}

export default PageTitle;
