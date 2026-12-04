import React from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 34, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 136 136"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path
        d="M68 10L114 26V64C114 93.5 94.2 117.6 68 126C41.8 117.6 22 93.5 22 64V26L68 10Z"
        fill="#EFF6FF"
        stroke="#1E40AF"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M40 53C46.5 40.8 59.5 34 73.5 36.2C83.5 37.8 91.8 43.8 96.5 52.2"
        stroke="#1E40AF"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M96 83C89.5 95.2 76.5 102 62.5 99.8C52.5 98.2 44.2 92.2 39.5 83.8"
        stroke="#16A34A"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M71.5 44L56 68H67L63 90L80 64H69L71.5 44Z"
        fill="#F97316"
      />
    </svg>
  );
};
