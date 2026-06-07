"use client";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, A11y } from "swiper/modules";
import { PlayIcon } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { CATEGORY_OPTIONS } from "@/config";

export const QuizCategories = () => {
  return (
    <Swiper
      modules={[Pagination, A11y]}
      spaceBetween={25}
      slidesPerView={1.25}
      centeredSlides
      pagination={{
        clickable: true,
        bulletClass: "swiper-pagination-bullet",
        bulletActiveClass: "swiper-pagination-bullet-active",
      }}
      onSwiper={(swiper) => console.log(swiper)}
      onSlideChange={() => console.log("slide change")}
      className="py-8! "
    >
      {CATEGORY_OPTIONS.map((category) => (
        <SwiperSlide key={category.slug} className="py-2">
          <div
            className={cn(
              "relative flex flex-col rounded-3xl shrink-0 bg-primary text-white h-58 md:h-64 text-center text-sm transition-all px-2"
            )}
          >
            <div className="flex-1 py-5">
              <span className="font-medium text-lg leading-6">
                {category.label}
              </span>
            </div>
            <div className="z-10 bg-white rounded-full px-2 py-2 absolute -bottom-6 left-1/2 -translate-x-1/2">
              <Button type="button" size={"sm"} className="rounded-full px-4!">
                <PlayIcon className="size-4" fill="white" /> Play
              </Button>
            </div>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
};
