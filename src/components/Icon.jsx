import * as Lucide from "lucide-react";

// Looks icons up by name so a renamed icon in a future lucide version falls back instead of crashing.
export default function Icon({ name, size = 20, strokeWidth = 1.9, ...rest }) {
  const C = Lucide[name] || Lucide[name + "Icon"] || Lucide.Circle;
  return <C size={size} strokeWidth={strokeWidth} aria-hidden="true" {...rest} />;
}
