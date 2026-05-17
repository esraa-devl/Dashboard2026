const brands = [
  { name: "Zara", font: "font-montaga" },
  { name: "Nike", font: "font-montserrat" },
  { name: "Adidas", font: "font-montaga" },
  { name: "Gucci", font: "font-montserrat" },
];

export function BrandsStrip() {
  return (
    <section className="w-full bg-[var(--color-zinc-brand)] py-10 md:py-16">
      <div className="container mx-auto px-6">
        <ul className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center justify-items-center">
          {brands.map((b) => (
            <li
              key={b.name}
              className={`${b.font} text-[40px] md:text-[60px] font-normal text-[var(--color-darky)] capitalize`}
            >
              {b.name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
