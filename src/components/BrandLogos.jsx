import React from 'react';

export function HKLogoMark({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M4 4.5V19.5M4 12H11.5M11.5 4.5V19.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 4.5V19.5M20 5L15.5 12L20.5 19.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="20" cy="4.5" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function DemoLogoMark({ id, color = 'currentColor', size = 16 }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    'aria-hidden': true,
  };

  switch (id) {
    case 'ember-and-salt':
      return (
        <svg {...common}>
          <path
            d="M12 3C12 3 17 7.5 17 12.5C17 15.8 14.8 18.5 12 19.5C9.2 18.5 7 15.8 7 12.5C7 9.8 8.6 7.4 10 6C10.2 8.2 11.4 9.2 12 9.5C12.2 7 12 3 12 3Z"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M8 21H16" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'forma-supply':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="7" height="7" rx="1.5" stroke={color} strokeWidth="2" />
          <rect x="13" y="4" width="7" height="7" rx="1.5" stroke={color} strokeWidth="2" />
          <rect x="4" y="13" width="7" height="7" rx="1.5" stroke={color} strokeWidth="2" />
          <path d="M13 16.5H20M16.5 13V20" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'daily-basket':
      return (
        <svg {...common}>
          <path
            d="M6 10H18L16.5 19H7.5L6 10Z"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M9 10C9 7.2 10.5 5 12 5C13.5 5 15 7.2 15 10"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'soft-hour':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="7.5" stroke={color} strokeWidth="2" />
          <path
            d="M12 7.5C14.2 9.5 14.2 14.5 12 16.5C9.8 14.5 9.8 9.5 12 7.5Z"
            stroke={color}
            strokeWidth="1.8"
          />
        </svg>
      );
    case 'stillwell-homes':
      return (
        <svg {...common}>
          <path
            d="M4 11L12 4.5L20 11V19.5H4V11Z"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M10 19.5V14H14V19.5" stroke={color} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'circuit-house':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3.5" stroke={color} strokeWidth="2" />
          <path
            d="M12 3V6M12 18V21M3 12H6M18 12H21M5.6 5.6L7.8 7.8M16.2 16.2L18.4 18.4"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <polygon
            points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="2.2" fill={color} />
        </svg>
      );
  }
}
