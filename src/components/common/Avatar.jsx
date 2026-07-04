function hueFromName(name) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

function initials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

const SIZES = {
  sm: "h-7 w-7 text-[10px]",
  md: "h-9 w-9 text-xs",
  lg: "h-16 w-16 text-xl",
  xl: "h-20 w-20 text-2xl",
};

export default function Avatar({ name = "?", size = "md" }) {
  const hue = hueFromName(name);
  return (
    <div
      className={`${SIZES[size]} flex shrink-0 select-none items-center justify-center rounded-full font-semibold text-white`}
      style={{ backgroundColor: `hsl(${hue}, 42%, 42%)` }}
      title={name}
    >
      {initials(name)}
    </div>
  );
}
