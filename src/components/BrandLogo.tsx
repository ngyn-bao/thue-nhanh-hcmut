import React from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 36, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Logo SVShare - Thuê nhanh"
      className={`shrink-0 ${className}`}
    >
      {/* Graduation Cap (Mortarboard) */}
      <path
        d="M60 8L20 24L60 40L100 24L60 8Z"
        fill="#1E40AF"
      />
      <path
        d="M36 31V47C36 47 46 54 60 54C74 54 84 47 84 47V31L60 41L36 31Z"
        fill="#1D4ED8"
      />
      <path
        d="M36 33L60 43L84 33"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Tassel */}
      <path
        d="M27 27V44"
        stroke="#1E40AF"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="27" cy="46" r="3" fill="#1E40AF" />

      {/* Circular Sharing Arrows: Top-Right Orange */}
      <path
        d="M84 39C94 47 100 60 98 73"
        stroke="#F97316"
        strokeWidth="7.5"
        strokeLinecap="round"
      />
      <path
        d="M106 67L97 80L88 68Z"
        fill="#F97316"
      />

      {/* Circular Sharing Arrows: Bottom-Left to Bottom-Right Orange */}
      <path
        d="M26 78C33 96 52 108 72 104C81 102 89 96 94 88"
        stroke="#F97316"
        strokeWidth="7.5"
        strokeLinecap="round"
      />
      <path
        d="M78 86L93 80L91 96Z"
        fill="#F97316"
      />

      {/* Circular Sharing Arrows: Left Blue Accent */}
      <path
        d="M34 41C23 50 18 64 21 78"
        stroke="#F97316"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M76 96C61 105 41 101 30 88"
        stroke="#1E40AF"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M22 93L27 79L39 87Z"
        fill="#1E40AF"
      />
      <path
        d="M91 52C95 62 94 74 89 83"
        stroke="#1E40AF"
        strokeWidth="4.5"
        strokeLinecap="round"
      />

      {/* Center Open Book */}
      <path
        d="M42 58C48 56 55 57 60 61C65 57 72 56 78 58V78C72 76 65 77 60 81C55 77 48 76 42 78V58Z"
        fill="#FFFFFF"
        stroke="#1E40AF"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path
        d="M60 61V81"
        stroke="#1E40AF"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M45 64C49 63 53 63.5 56 65M45 70C49 69 53 69.5 56 71M75 64C71 63 67 63.5 64 65M75 70C71 69 67 69.5 64 71"
        stroke="#1E40AF"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
};
