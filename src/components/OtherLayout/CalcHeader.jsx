import React from "react";
import { Link } from "react-router-dom";
import { assets } from "../../assets/assets";

function CalcHeader({ links }) {
  return (
    <div class="bg-[#e6ecf2] text-[#451e70] flex justify-between items-center px-7 py-4 font-bold font-sans ">
      <div class="flex items-center gap-2">
        <img src={assets.growth} alt="Investulator Logo" class="h-10 w-10" />
        <div class="text-2xl text-[#451e70]">Investulator</div>
      </div>
      <div class="flex gap-5">
        {links.map((link, index) =>
          link.type === "external" ? ( // Check if the link is for an external route
            <Link
              key={index}
              to={link.href}
              class="text-[#451e70] text-lg px-3 py-2 rounded-md hover:bg-[#d0b3e1] transition ease-in-out duration-300"
            >
              {link.name}
            </Link>
          ) : (
            // Otherwise, use a regular anchor link
            <a
              key={index}
              href={link.href}
              class="text-[#451e70] text-lg px-3 py-2 rounded-md hover:bg-[#d0b3e1] transition ease-in-out duration-300"
            >
              {link.name}
            </a>
          )
        )}
      </div>
    </div>
  );
}

export default CalcHeader;
