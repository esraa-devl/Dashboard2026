import { createFileRoute, Link } from "@tanstack/react-router";
import { TopSection } from "@/components/top-section";
import { Check, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/order/success")({
  head: () => ({ meta: [{ title: "Order placed — LOKIT" }] }),
  component: SuccessPage,
});

function SuccessPage() {
  return (
    <div className="flex flex-col min-h-screen gap-15 items-center">
      <TopSection name="successful" crrName="Successful Order" path="cart" bg="bg-[#D5E5D7]" />
      <div className="w-full flex items-center flex-col gap-8 p-5">
        <div className="w-44 h-44 rounded-full bg-[#D5E5D7] flex items-center justify-center">
          <Check className="size-20 text-[var(--color-darky)]" strokeWidth={2.5} />
        </div>
        <h1 className="w-fit text-[var(--color-darky)] font-bold text-[24px] text-center">
          Thank you for shopping
        </h1>
        <p className="text-[14px] font-inter text-[#5C5F6A]/70 md:w-2/5 text-center">
          Your order has been successfully placed and is now being processed.
        </p>
        <Link
          to="/"
          className="flex justify-center items-center gap-3 bg-[var(--color-darky)] text-white rounded-md w-fit py-2.5 px-6 transition-all duration-300 cursor-pointer group hover:opacity-90"
        >
          <span className="text-[14px] font-medium">Go to Home page</span>
          <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-2" />
        </Link>
      </div>
    </div>
  );
}
