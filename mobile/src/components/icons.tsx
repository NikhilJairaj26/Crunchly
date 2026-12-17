import Svg, { Path, Rect } from "react-native-svg";

/** The "Tasted" mark: a spoon, filled once you've had a taste. */
export function SpoonIcon({ size = 26, color, filled }: { size?: number; color: string; filled?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round">
      <Path d="M12 2.6c3 0 4.6 3 4.6 5.6S14.700 13 12 13s-4.600-2.200-4.600-4.800S9 2.600 12 2.600Z" fill={filled ? color : "none"} />
      <Path d="M12 13v8.400" strokeWidth={filled ? 2.4 : 1.8} />
    </Svg>
  );
}

/** A fridge, drawn to match Phosphor's icons (there isn't one in the set). */
export function FridgeIcon({ size = 26, color, filled, cut }: { size?: number; color: string; filled?: boolean; cut: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 256 256" fill="none" stroke={filled ? cut : color} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round">
      {filled ? <Path d="M184 24H72a16 16 0 0 0-16 16v176a16 16 0 0 0 16 16h112a16 16 0 0 0 16-16V40a16 16 0 0 0-16-16Z" fill={color} stroke="none" /> : <Rect x={56} y={24} width={144} height={208} rx={16} />}
      <Path d="M56 104h144M88 60v20M88 128v36" />
    </Svg>
  );
}
