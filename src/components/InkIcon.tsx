const ICONS = {
  arrow: "M5 12H19M19 12L12 5M19 12L12 19",
  close: "M18 6L6 18M6 6l12 12",
  edit: "M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z",
  flip: "M12 3v3M12 10.5v3M12 18v3M8 7L3 17h5zM16 7l5 10h-5z",
  reset: "M4 5v5h5M4.6 10A8 8 0 1 1 4 14",
  rotate: "M20 5v5h-5M19.4 10A8 8 0 1 0 20 14",
  scissors:
    "M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12",
  upload: "M12 16V4m0 0l-4 4m4-4l4 4M6 20h12",
} as const;

interface InkIconProps {
  name: keyof typeof ICONS;
  size?: number | string;
}

export default function InkIcon({ name, size = "100%" }: InkIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}
