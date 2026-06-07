"use client";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, A11y } from "swiper/modules";
import { PlayIcon, TimerIcon } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { MODE_OPTIONS } from "@/config";
import { useScreenSize } from "@/hooks/useScreenSize";
import { useQuizSession } from "@/hooks/useQuizSession";

export const QuizModes = () => {
  const sizes = useScreenSize();
  const perView = sizes.isMiniMobile
    ? 1.25
    : sizes.isMobile
    ? 2.25
    : sizes.isTablet
    ? 3.25
    : 4.25;
  const { setMode } = useQuizSession();
  return (
    <div className="px-4">
      <Swiper
        modules={[Pagination, A11y]}
        spaceBetween={25}
        slidesPerView={perView}
        centeredSlides={sizes.isMobile}
        pagination={{
          clickable: true,
          bulletClass: "swiper-pagination-bullet",
          bulletActiveClass: "swiper-pagination-bullet-active",
        }}
        onSwiper={(swiper) => console.log(swiper)}
        onSlideChange={() => console.log("slide change")}
        className="py-8! "
      >
        {MODE_OPTIONS.map((entry) => (
          <SwiperSlide key={entry.slug} className="py-2">
            <div
              className={cn(
                "relative border border-border flex flex-col rounded-3xl shrink-0 bg-foreground text-white h-72 md:h-80 text-center max-w-60 w-full md:max-w-62 text-sm transition-all px-2"
              )}
            >
              <div className="flex-1 pt-8 px-4">
                <span className="font-medium text-3xl leading-6">
                  {entry.label}
                </span>
                <p className="mt-4 text-sm text-white/70 leading-relaxed">
                  {entry.description}
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs text-white/60">
                  <TimerIcon className="size-3.5" />
                  {entry.timeLimit}s / question
                </div>
              </div>
              <div className="absolute w-full inset-x-0 bottom-0 h-1/2 overflow-hidden rounded-b-3xl">
                <div className="absolute size-full rounded-4xl bg-white/40 -bottom-10 -right-5"></div>
              </div>
              <div className="z-10 bg-white rounded-full px-2 py-2 absolute -bottom-6 left-1/2 -translate-x-1/2">
                <Button
                  type="button"
                  onClick={() => {
                    setMode(entry.slug);
                  }}
                  size={"sm"}
                  className="rounded-full px-4!"
                >
                  <PlayIcon className="size-4" fill="white" /> Play
                </Button>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};
