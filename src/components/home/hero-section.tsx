import leftImg from "@/assets/home/home-left.png";
import rightImg from "@/assets/home/home-right.png";
import topImg from "@/assets/home/home-top.png";
import bottomImg from "@/assets/home/home-bottom.png";
import saleImg from "@/assets/home/sale.png";

const commonImg =
  "object-cover transition-transform duration-300 hover:scale-105";

export function HeroSection() {
  return (
    <section className="relative w-full bg-white px-4 md:px-10 py-12 md:py-20 flex items-center justify-center">
      <div className="container flex justify-center gap-8 md:gap-16 lg:gap-30">
        <div className="hidden lg:flex self-center">
          <img
            src={leftImg}
            alt="Left Collection"
            className={`w-full max-w-[350px] aspect-[2/3] ${commonImg}`}
          />
        </div>

        <div className="flex flex-col items-center gap-8 md:gap-12">
          <img
            src={topImg}
            alt="Top Collection"
            className={`w-full lg:max-w-[300px] aspect-video rounded-t-[10px] ${commonImg}`}
          />
          <img
            src={saleImg}
            alt="Sale Collection"
            className={`w-full lg:max-w-[300px] aspect-video rounded-t-[10px] ${commonImg}`}
          />
          <img
            src={bottomImg}
            alt="Bottom Collection"
            className={`w-full lg:max-w-[300px] aspect-video rounded-[10px] ${commonImg}`}
          />
        </div>

        <div className="hidden lg:flex self-center">
          <img
            src={rightImg}
            alt="Right Collection"
            className={`w-full max-w-[320px] aspect-[2/4] ${commonImg}`}
          />
        </div>
      </div>
    </section>
  );
}
