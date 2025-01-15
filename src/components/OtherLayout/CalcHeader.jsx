import React from "react";
import { Link } from "react-router-dom";
import { assets } from "../../assets/assets";

function CalcHeader({ links }) {
  return (
    <div className="bg-[#e6ecf2] text-[#451e70] flex justify-between items-center px-7 py-4 font-bold font-sans">
      {/* Logo and Title */}
      <div className="flex items-center gap-2">
        <img
          src={assets.growth}
          alt="Investulator Logo"
          className="h-10 w-10"
        />
        <div className="c-mob-xs:text-2xl  text-[#451e70]">Investulator</div>
      </div>

      {/* Links Section (Only rendered if links are provided) */}
      {links && links.length > 0 && (
        <div className="flex gap-5">
          {links.map((link, index) =>
            link.type === "external" ? (
              // External Link using react-router-dom's Link component
              <Link
                key={index}
                to={link.href}
                className="text-[#451e70] text-lg px-3 py-2 rounded-md hover:bg-[#d0b3e1] transition ease-in-out duration-300"
              >
                {link.name}
              </Link>
            ) : (
              // Regular Anchor Tag for internal or external routes
              <a
                key={index}
                href={link.href}
                className="text-[#451e70] text-lg px-3 py-2 rounded-md hover:bg-[#d0b3e1] transition ease-in-out duration-300"
              >
                {link.name}
              </a>
            )
          )}
        </div>
      )}
    </div>
  );
}

export default CalcHeader;
