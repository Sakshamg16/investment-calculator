import type { FAQEntry } from './FAQItem.tsx';
import FAQItem from './FAQItem.tsx';

function FAQSection({ data }: { data: FAQEntry[] }) {
  return (
    <div id="faq" className="bg-[#f9fafb] rounded-xl p-6 shadow-md self-stretch">
      <h2 className="text-black text-3xl font-bold text-center mb-6 ">
        Frequently Asked Questions
      </h2>
      {data.map((item) => (
        <FAQItem key={item.question} question={item.question} answer={item.answer} />
      ))}
    </div>
  );
}

export default FAQSection;
