import { useEffect, useState } from "react";

const BREAKPOINTS = {
  miniMobile: 480,
  mobile: 640,
  tablet: 1024,
} as const;

const getSize = (width: number) => ({
  isMiniMobile: width < BREAKPOINTS.miniMobile,
  isMobile: width >= BREAKPOINTS.miniMobile && width < BREAKPOINTS.mobile,
  isTablet: width >= BREAKPOINTS.mobile && width < BREAKPOINTS.tablet,
  isDesktop: width >= BREAKPOINTS.tablet,
});

export const useScreenSize = () => {
  const [sizes, setSizes] = useState(() => {
    // SSR-safe: fall back to zeroed state on the server
    if (typeof window === "undefined") {
      return {
        isMiniMobile: false,
        isMobile: false,
        isTablet: false,
        isDesktop: false,
      };
    }
    return getSize(window.innerWidth);
  });

  useEffect(() => {
    const handleResize = () => setSizes(getSize(window.innerWidth));

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return sizes;
};
