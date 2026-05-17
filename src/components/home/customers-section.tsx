import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, EffectCoverflow } from "swiper/modules";
import { Star } from "lucide-react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/effect-coverflow";

import cstOne from "@/assets/cst-review/cst-1.png";
import cstTwo from "@/assets/cst-review/cst-2.png";

const reviews = [
  { id: 1, name: "Ahmed Ali", img: cstOne, text: "Great quality and fast delivery — loved my order. Absolutely loved my purchase!" },
  { id: 2, name: "Sally Zain", img: cstTwo, text: "Great quality and fast delivery — loved my order. Absolutely loved my purchase!" },
  { id: 3, name: "Sayed Hassan", img: cstOne, text: "Great quality and fast delivery — loved my order. Absolutely loved my purchase!" },
  { id: 4, name: "Mona Hassan", img: cstTwo, text: "Great quality and fast delivery — loved my order. Absolutely loved my purchase!" },
  { id: 5, name: "Omar Ali", img: cstOne, text: "Great quality and fast delivery — loved my order. Absolutely loved my purchase!" },
];

export function CustomersSection() {
  return (
    <div className="w-full bg-white overflow-hidden py-20">
      <div className="container mx-auto px-4 flex flex-col items-center">
        <h1 className="text-[var(--color-darky)] font-cormorant text-center text-4xl lg:text-[56px] mb-16 tracking-wide">
          What our customers are saying?
        </h1>

        <div className="w-full relative">
          <Swiper
            modules={[Navigation, EffectCoverflow]}
            effect="coverflow"
            grabCursor
            centeredSlides
            slidesPerView="auto"
            loop
            coverflowEffect={{ rotate: 0, stretch: 0, depth: 150, modifier: 2.5, slideShadows: false }}
            className="!py-14"
          >
            {reviews.map((rev) => (
              <SwiperSlide key={rev.id} className="!w-[80vw] lg:!w-[50vw]">
                {({ isActive }) => (
                  <div
                    className={`bg-white flex flex-col items-center gap-6 p-8 lg:p-12 rounded-[20px] shadow-2xl transition-all duration-500 border border-gray-100 ${
                      isActive ? "opacity-100 scale-100" : "opacity-60 scale-75"
                    }`}
                  >
                    <div className="relative w-32 h-32 lg:w-48 lg:h-48 shrink-0">
                      <div className="absolute -bottom-2 -left-2 w-full h-full bg-[#D9D9D9] z-0 rounded-lg" />
                      <img
                        src={rev.img}
                        alt={rev.name}
                        className="relative z-10 w-full h-full object-cover rounded-lg shadow-md"
                      />
                    </div>
                    <div className="flex flex-col gap-4 text-center">
                      <div className="flex justify-center gap-1 text-[#FCA120] text-xl">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-5 h-5 fill-current" />
                        ))}
                      </div>
                      <p className="font-montserrat text-sm lg:text-base text-[var(--color-darky)] leading-7 max-w-xl">
                        {rev.text}
                      </p>
                      <p className="font-volkhov text-lg text-[var(--color-darky)]">{rev.name}</p>
                    </div>
                  </div>
                )}
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </div>
  );
}
