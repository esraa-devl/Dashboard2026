import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Globe } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import signinImg from "@/assets/auth/sign-in.png";
import signupImg from "@/assets/auth/sign-up.png";
import forgetImg from "@/assets/auth/forget-password.png";
import boyImg from "@/assets/auth/boy-pic.png";

const slides = [signinImg, signupImg, forgetImg, boyImg];

function Carousel() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="w-full relative overflow-hidden h-full rounded-l-xl">
      <div
        className="flex transition-transform duration-700 ease-in-out h-full"
        style={{ transform: `translateX(-${idx * 100}%)` }}
      >
        {slides.map((src, i) => (
          <img key={i} src={src} alt="" className="w-full h-full object-cover shrink-0" />
        ))}
      </div>
      <div className="flex w-full justify-center gap-3 py-2 absolute bottom-8 z-10">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            className={`w-3 h-3 rounded-full border border-gray-400 transition-all duration-300 ${
              idx === i ? "bg-white scale-125" : "bg-white/50 hover:bg-white/80"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export function AuthShell({
  title,
  subtitle,
  showSocial,
  children,
}: {
  title: string;
  subtitle?: ReactNode;
  showSocial?: boolean;
  children: ReactNode;
}) {
  const { lang, toggle } = useI18n();
  return (
    <div className="w-full min-h-screen flex flex-col justify-center items-center px-4 bg-white">
      <div className="w-full lg:w-[90%] py-6 flex">
        <button
          onClick={toggle}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition w-25 font-montserrat text-[var(--color-darky)]"
        >
          <Globe className="size-5" />
          <span className="uppercase font-medium">{lang === "en" ? "Ar" : "En"}</span>
        </button>
      </div>
      <div className="w-full lg:w-[90%] rounded-xl flex flex-col lg:flex-row border border-[#9797973D] overflow-hidden items-stretch">
        <div className="hidden lg:block lg:w-1/2 self-stretch">
          <Carousel />
        </div>
        <div className="w-full lg:w-1/2 flex justify-center p-6 md:p-10">
          <div className="w-full flex flex-col gap-4">
            <Link to="/" className="font-volkhov text-[40px] text-[var(--color-darky)] select-none">
              Lokit
            </Link>
            <h1 className="font-normal text-[26px] md:text-[30px] text-[var(--color-darky)]">{title}</h1>
            {subtitle}
            {showSocial && (
              <>
                <div className="w-full flex gap-4 mt-2">
                  {["G", "f", ""].map((_, i) => (
                    <div
                      key={i}
                      className="flex-1 p-4 text-[24px] rounded-[10px] border border-[#212A2F29] flex justify-center hover:bg-gray-50 transition cursor-pointer"
                    >
                      {["G", "f", "A"][i]}
                    </div>
                  ))}
                </div>
                <div className="w-full flex justify-center items-center relative my-2">
                  <div className="w-full h-px bg-gray-200 absolute z-0" />
                  <span className="font-light text-gray-400 text-[14px] bg-white px-4 z-10">
                    or continue with
                  </span>
                </div>
              </>
            )}
            <div className="w-full flex flex-col gap-4 mt-2">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
