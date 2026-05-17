import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

export function TopSection({
  name,
  crrName,
  path,
  bg = "bg-[#EDF1F3]",
}: {
  name: string;
  crrName?: string;
  path?: string;
  bg?: string;
}) {
  const dest = path ?? name;
  return (
    <section className={`w-full ${bg} py-12 md:py-20 lg:py-28 flex justify-center`}>
      <div className="container flex flex-col items-center justify-center gap-3 px-5 md:px-0">
        <h1 className="uppercase font-cormorant text-[40px] md:text-[60px] text-[var(--color-darky)] tracking-wider leading-none">
          {name}
        </h1>
        <div className="flex items-center gap-1.5 font-montserrat text-[#3A3A3A] text-[14px] md:text-[16px]">
          <Link to="/" className="hover:underline hover:underline-offset-2">Home</Link>
          <ChevronRight className="size-3" />
          <Link
            to={`/${dest}` as string}
            className="hover:underline font-semibold hover:underline-offset-2 capitalize"
          >
            {crrName ?? name}
          </Link>
        </div>
      </div>
    </section>
  );
}
