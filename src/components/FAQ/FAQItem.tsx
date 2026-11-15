export interface FAQEntry {
  question: string;
  answer: string;
}
import { useState } from 'react';

function FAQItem({ question, answer }: FAQEntry) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleDropdown = () => setIsOpen(!isOpen);

  const renderAnswer = (text: string) => <span className="whitespace-pre-line">{text}</span>;

  return (
    <div className="mb-4 rounded-lg shadow-md overflow-hidden bg-[#f9fafb] cursor-pointer transition-shadow duration-300 ease-in-out hover:shadow-lg">
      <button
        type="button"
        aria-expanded={isOpen}
        className="flex w-full text-left justify-between items-center p-4 font-sans text-base font-bold text-[#451e70]"
        onClick={toggleDropdown}
      >
        <span>{question}</span>
        <span
          className={`text-2xl transition-transform duration-300 ease-in-out ${
            isOpen ? 'rotate-180' : ''
          }`}
        >
          &#9662;
        </span>
      </button>
      {isOpen && (
        <div className="p-4 text-base font-sans text-black leading-relaxed bg-[#f9fafb]">
          {renderAnswer(answer)}
        </div>
      )}
    </div>
  );
}

export default FAQItem;
