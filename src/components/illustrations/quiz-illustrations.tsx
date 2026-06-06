import type { SVGProps } from "react";

export function ProfileAvatarIllustration(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 200 200"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {/* Background circle */}
      <circle cx="100" cy="100" r="100" fill="#FDE68A" />
      <circle
        cx="100"
        cy="100"
        r="100"
        fill="none"
        stroke="#1F2937"
        strokeWidth="3"
      />

      {/* Face */}
      <ellipse
        cx="100"
        cy="92"
        rx="32"
        ry="34"
        fill="#F5C9A0"
        stroke="#1F2937"
        strokeWidth="2.5"
      />
      {/* Hair */}
      <path
        d="M70 88 Q70 50 100 46 Q130 50 130 88 L130 78 Q130 44 100 42 Q70 44 70 78 Z"
        fill="#1F2937"
        stroke="#1F2937"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Side hair */}
      <path
        d="M70 88 Q66 110 70 130"
        stroke="#1F2937"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M130 88 Q134 110 130 130"
        stroke="#1F2937"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />

      {/* Eyes */}
      <ellipse cx="89" cy="92" rx="2.4" ry="3" fill="#1F2937" />
      <ellipse cx="111" cy="92" rx="2.4" ry="3" fill="#1F2937" />

      {/* Smile */}
      <path
        d="M92 106 Q100 112 108 106"
        stroke="#1F2937"
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
      />

      {/* Cap */}
      <path
        d="M65 70 Q100 50 135 70 L135 80 Q100 64 65 80 Z"
        fill="#E5E7EB"
        stroke="#1F2937"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M65 76 Q100 60 135 76"
        stroke="#1F2937"
        strokeWidth="2"
        fill="none"
      />

      {/* Hands forming heart */}
      <path
        d="M75 140 Q75 130 85 130 Q90 130 92 134 Q94 130 100 130 Q100 130 100 138 L100 154 Q92 162 80 158 Q72 152 75 140 Z"
        fill="#F5C9A0"
        stroke="#1F2937"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M100 138 Q102 130 108 130 Q120 130 125 140 Q128 152 120 158 Q108 162 100 154 Z"
        fill="#F5C9A0"
        stroke="#1F2937"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PodiumBlockIllustration(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 120 120"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {/* Top of cube */}
      <path d="M0 24 L60 0 L120 24 L60 48 Z" fill="#FBBF24" />
      <path
        d="M0 24 L60 0 L120 24 L60 48 Z"
        fill="none"
        stroke="#1F2937"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Front face */}
      <path d="M0 24 L0 88 L60 112 L60 48 Z" fill="#F97316" />
      <path
        d="M0 24 L0 88 L60 112 L60 48 Z"
        fill="none"
        stroke="#1F2937"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Right face */}
      <path d="M120 24 L120 88 L60 112 L60 48 Z" fill="#EA580C" />
      <path
        d="M120 24 L120 88 L60 112 L60 48 Z"
        fill="none"
        stroke="#1F2937"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LeaderAvatar({
  bg,
  hair,
  shirt,
  ...props
}: SVGProps<SVGSVGElement> & {
  bg: string;
  hair: string;
  shirt: string;
}) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <circle cx="50" cy="50" r="50" fill={bg} />
      <circle
        cx="50"
        cy="50"
        r="49"
        fill="none"
        stroke="#1F2937"
        strokeWidth="2"
      />
      {/* Shirt/shoulders */}
      <path
        d="M16 100 Q16 76 32 70 L42 67 L58 67 L68 70 Q84 76 84 100 Z"
        fill={shirt}
        stroke="#1F2937"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Neck */}
      <rect
        x="42"
        y="56"
        width="16"
        height="14"
        fill="#F5C9A0"
        stroke="#1F2937"
        strokeWidth="2"
      />
      {/* Head */}
      <ellipse
        cx="50"
        cy="42"
        rx="20"
        ry="22"
        fill="#F5C9A0"
        stroke="#1F2937"
        strokeWidth="2.2"
      />
      {/* Hair */}
      <path
        d="M30 42 Q30 20 50 18 Q70 20 70 42 L70 32 Q70 12 50 10 Q30 12 30 32 Z"
        fill={hair}
        stroke="#1F2937"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Eyes */}
      <ellipse cx="42" cy="42" rx="1.6" ry="2" fill="#1F2937" />
      <ellipse cx="58" cy="42" rx="1.6" ry="2" fill="#1F2937" />
      {/* Smile */}
      <path
        d="M44 50 Q50 54 56 50"
        stroke="#1F2937"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SparkleMotif(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 40 40"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M20 4 L22 16 L34 18 L22 20 L20 32 L18 20 L6 18 L18 16 Z"
        fill="#FBBF24"
        stroke="#1F2937"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function WaveMotif(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 100 40"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M2 22 Q14 6 26 22 T50 22 T74 22 T98 22"
        stroke="#22C55E"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export function CoinIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 32 32"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <circle cx="16" cy="16" r="14" fill="#FBBF24" />
      <circle cx="16" cy="16" r="14" stroke="#1F2937" strokeWidth="2" />
      <path
        d="M16 8 L16 24 M11 12 L21 12 M11 20 L21 20"
        stroke="#1F2937"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function StreakIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 32 32"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <circle cx="16" cy="16" r="14" fill="#FBBF24" />
      <circle cx="16" cy="16" r="14" stroke="#1F2937" strokeWidth="2" />
      <text
        x="16"
        y="22"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
        fontWeight="900"
        fontSize="14"
        fill="#1F2937"
      >
        $
      </text>
    </svg>
  );
}

export function FriendsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 32 32"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <circle cx="11" cy="12" r="5" fill="#A78BFA" />
      <circle cx="22" cy="13" r="4" fill="#A78BFA" />
      <path d="M3 26 Q3 18 11 18 Q19 18 19 26 Z" fill="#A78BFA" />
      <path d="M17 26 Q17 20 22 20 Q28 20 28 26 Z" fill="#A78BFA" />
    </svg>
  );
}

export function ChartIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 32 32"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <rect x="5" y="20" width="5" height="8" rx="1" fill="#22C55E" />
      <rect x="13" y="14" width="5" height="14" rx="1" fill="#22C55E" />
      <rect x="21" y="8" width="5" height="20" rx="1" fill="#22C55E" />
    </svg>
  );
}
