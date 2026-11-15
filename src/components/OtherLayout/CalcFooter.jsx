import { useState } from "react";
import { Link } from "react-router-dom";
import { assets } from "../../assets/assets";

function CalcFooter() {
  const [year] = useState(() => new Date().getFullYear());
  return (
    <footer className="bg-[#451e70] text-[#e6ecf2] py-10 c-mob-xs:px-2 c-xs:px-6 mt-40">
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <img
              src={assets.growth}
              alt="Investulator Logo"
              className="w-10 h-10"
            />
            <h2 className="text-xl font-bold">Investulator</h2>
          </div>
          <p className="c-mob-xs:text-xs c-xs:text-sm max-w-xs">
            Empowering your financial growth with insights that let your money
            work smarter, not harder.
          </p>
          <p className="c-mob-xs:text-xs c-xs:text-sm max-w-xs">
            Provide feedback/feature requests at{" "}
            <span className="font-bold">feedback@investulator.com </span>
          </p>
          <p className="text-xs">
            &copy; Copyright {year} - All rights reserved.
          </p>
        </div>

        <div className="flex flex-col items-end">
          <Link to="/tos" className="text-sm hover:underline">
            Terms of Service
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default CalcFooter;
