// One drawn icon set for the whole shell, instead of platform emoji.
const PATHS = {
  home: 'M4 11 12 4l8 7M6 10v10h12V10M10 20v-6h4v6',
  levers: 'M6 4v16M12 4v16M18 4v16M3.5 15h5M9.5 8h5M15.5 12h5',
  lens: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.5 15.5 21 21',
  talk: 'M4 5h12v8H9l-4 3v-3H4zM19 9h1v8h-1v3l-4-3h-4',
  spiral: 'M12 12a2 2 0 1 1 2 2 4 4 0 1 1 2-5.5A6.500 6.500 0 1 1 9 18.500',
  compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM15.500 8.500l-2 5-5 2 2-5z',
  layers: 'm12 4 9 4.500-9 4.500-9-4.500zM4 12.500l8 4 8-4M4 16.500l8 4 8-4',
  step: 'M3 20h5v-5h5v-5h5V5h3M17 5l2.500-2.500L22 5',
  body: 'M12 7a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5ZM5 10l7-1 7 1M12 9v6M12 15l-3.500 7M12 15l3.500 7',
  box: 'M4 8h16v12H4zM3 4h18v4H3zM10 12h4',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5M12 8v.1',
  menu: 'M4 7h16M4 12h16M4 17h16',
  see: 'M2 12s3.500-6 10-6 10 6 10 6-3.500 6-10 6S2 12 2 12ZM12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z',
  hear: 'M4 10v4M8 7v10M12 4v16M16 8v8M20 10v4',
  feel: 'M12 20S4 15 4 9.500A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.500C20 15 12 20 12 20Z',
  check: 'm5 12.500 4.500 4.500L19 7.500',
  sound: 'M4 10v4h3l5 4V6l-5 4zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11',
  mute: 'M4 10v4h3l5 4V6l-5 4zM16 10l5 4M21 10l-5 4',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
