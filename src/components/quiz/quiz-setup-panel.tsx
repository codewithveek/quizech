"use client";

import type { SubmitEvent } from "react";
import { ArrowRight, PlayIcon, Trophy } from "lucide-react";
import Link from "next/link";
import { CATEGORY_OPTIONS, GAME_MODE_LABELS } from "@/config/game";
import type { CategorySlug, SessionMode } from "@/types";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, A11y } from "swiper/modules";

interface QuizSetupPanelProps {
  mode: SessionMode;
  category: CategorySlug;
  alphabetLetter: string;
  busy: boolean;
  error: string | null;
  needsAlphabet: boolean;
  needsCategory: boolean;
  onModeChange: (value: SessionMode) => void;
  onCategoryChange: (value: CategorySlug) => void;
  onAlphabetChange: (value: string) => void;
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
}

export function QuizSetupPanel({
  mode,
  category,
  alphabetLetter,
  busy,
  error,
  needsAlphabet,
  needsCategory,
  onModeChange,
  onCategoryChange,
  onAlphabetChange,
  onSubmit,
}: QuizSetupPanelProps) {
  const modeEntries = Object.entries(GAME_MODE_LABELS) as [
    SessionMode,
    string
  ][];

  return (
    <section className="">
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
        {modeEntries.map(([value, label]) => (
          <SwiperSlide key={value} className="py-2">
            <div
              aria-pressed={mode === value}
              className={cn(
                "relative flex flex-col rounded-3xl shrink-0 bg-primary text-white h-58 md:h-64 text-center text-sm transition-all px-2"
              )}
              onClick={() => onModeChange(value)}
            >
              <div className="flex-1 py-5">
                <span className="font-medium text-lg leading-6">{label}</span>
              </div>
              <div className="z-10 bg-white rounded-full px-2 py-2 absolute -bottom-6 left-1/2 -translate-x-1/2">
                <Button
                  type="button"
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
    </section>
  );
}
