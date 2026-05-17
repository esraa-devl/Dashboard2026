import { createFileRoute, Link } from "@tanstack/react-router";
import { TopSection } from "@/components/top-section";
import { X, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/order/failed")({
  head: () => ({ meta: [{ title: "Order failed — LOKIT" }] }),
  component: FailedPage,
});

function FailedPage() {
  return (
    <div className="flex flex-col min-h-screen gap-15 items-center">
      <TopSection name="failed" crrName="failed Order" path="checkout" bg="bg-[#FBD9D0]" />
      <div className="w-full flex items-center flex-col gap-8 p-5">
        <div className="w-44 h-44 rounded-full bg-[#FBD9D0] flex items-center justify-center">
          <X className="size-20 text-[var(--color-darky)]" strokeWidth={2.5} />
        </div>
        <h1 className="w-fit text-[var(--color-darky)] font-bold text-[24px] text-center">
          Oops! There was an issue
        </h1>
        <p className="text-[14px] font-inter text-[#5C5F6A]/70 md:w-2/5 text-center">
          Oops! There was a problem processing your order. Please review the
          details and try again.
        </p>
        <Link
          to="/checkout"
          className="flex justify-center items-center gap-3 bg-[var(--color-darky)] text-white rounded-md w-fit py-2.5 px-6 transition-all duration-300 cursor-pointer group hover:opacity-90"
        >
          <span className="text-[14px] font-medium">Reorder</span>
          <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-2" />
        </Link>
      </div>
    </div>
  );
}
