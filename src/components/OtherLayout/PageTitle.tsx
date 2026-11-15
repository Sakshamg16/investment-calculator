function PageTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="text-center mx-auto my-8 p-4 sm:p-8 bg-[#e6ecf2] rounded-xl w-full sm:w-4/5">
      <h1 className="text-4xl sm:text-5xl font-bold text-[#451e70] m-0">{title}</h1>
      <p className="text-lg italic text-[#666] mt-4 mb-8">{subtitle}</p>
      <div className="w-1/2 h-[2px] bg-[#451e70] mx-auto"></div>
    </div>
  );
}

export default PageTitle;
