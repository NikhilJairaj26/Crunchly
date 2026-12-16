import { View, type ViewStyle } from "react-native";
import Svg, { G, Path, Rect, Text as SvgText } from "react-native-svg";

import { fonts, useTheme } from "@/lib/theme";
import { T } from "./ui";

export const RULE = 26;

/** Blue ruled lines and a red margin, drawn behind card text. */
export function Ruled({ children, style, inset = 34 }: { children: React.ReactNode; style?: ViewStyle; inset?: number }) {
  const c = useTheme();
  return (
    <View style={[{ backgroundColor: c.cardStock, overflow: "hidden" }, style]}>
      <View pointerEvents="none" style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 40 }, (_, i) => (
          <View key={i} style={{ position: "absolute", left: 0, right: 0, top: (i + 1) * RULE + 6, height: 1, backgroundColor: c.rule }} />
        ))}
        <View style={{ position: "absolute", top: 0, bottom: 0, left: inset - 8, width: 1.5, backgroundColor: c.margin }} />
      </View>
      <View style={{ paddingLeft: inset }}>{children}</View>
    </View>
  );
}

/** A strip of masking tape with a word written on it. */
export function Tape({ label, style }: { label: string; style?: ViewStyle }) {
  const c = useTheme();
  return (
    <View style={[{ position: "absolute", zIndex: 2, backgroundColor: c.tape, paddingHorizontal: 14, paddingVertical: 2, transform: [{ rotate: "-2deg" }] }, style]}>
      <T style={{ fontFamily: fonts.hand, fontSize: 15, lineHeight: 20, color: "#17231a" }}>{label}</T>
    </View>
  );
}

/** The inked "Tasted" stamp. */
export function TastedStamp({ width = 96, style }: { width?: number; style?: ViewStyle }) {
  const c = useTheme();
  return (
    <View pointerEvents="none" style={[{ position: "absolute", transform: [{ rotate: "-12deg" }], opacity: 0.9 }, style]}>
      <Svg width={width} height={(width * 64) / 140} viewBox="0 0 140 64">
        <G fill="none" stroke={c.stamp}>
          <Rect x={4} y={4} width={132} height={56} rx={9} strokeWidth={4} />
          <Rect x={11} y={11} width={118} height={42} rx={5} strokeWidth={1.6} />
        </G>
        <SvgText x={70} y={41} textAnchor="middle" fill={c.stamp} fontFamily={fonts.display} fontSize={25} letterSpacing={3}>
          TASTED
        </SvgText>
      </Svg>
    </View>
  );
}

/** Small rubber-stamp glyph for the Tasted button. */
export function StampIcon({ size = 20, color, filled }: { size?: number; color: string; filled?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M9.5 3.5h5a1.5 1.5 0 0 1 1.5 1.5v1.2c0 .9-.6 1.6-1.4 2l-.6.3v2h-4v-2l-.6-.3c-.8-.4-1.4-1.1-1.4-2V5a1.5 1.5 0 0 1 1.5-1.5Z"
        fill={filled ? color : "none"}
        stroke={color}
        strokeWidth={1.6}
      />
      <Rect x={4.5} y={10.5} width={15} height={5} rx={1.4} fill={filled ? color : "none"} stroke={color} strokeWidth={1.6} />
      <Path d="M5 19.5h14" stroke={color} strokeWidth={1.8} strokeLinecap="round" opacity={filled ? 1 : 0.45} />
    </Svg>
  );
}

/** Serrated paper edge for order tickets. */
export function TicketEdge({ flip }: { flip?: boolean }) {
  const c = useTheme();
  const teeth = 40;
  const w = 7;
  let d = `M0 ${flip ? 0 : 7}`;
  for (let i = 0; i < teeth; i++) d += ` L${i * w + w / 2} ${flip ? 7 : 0} L${(i + 1) * w} ${flip ? 0 : 7}`;
  d += ` L${teeth * w} ${flip ? 0 : 7} Z`;
  return (
    <Svg width="100%" height={7} viewBox={`0 0 ${teeth * w} 7`} preserveAspectRatio="none">
      <Path d={d} fill={c.cardStock} />
    </Svg>
  );
}
