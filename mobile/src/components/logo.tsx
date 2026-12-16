import { View } from "react-native";
import Svg, { Circle, Defs, G, Mask, Path, Rect } from "react-native-svg";

import { BITE, BRAND, CRACKER_HOLES, CRACKER_PATH } from "@/shared/brand";
import { T } from "./ui";

export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <Mask id="bite">
          <Rect x={-8} y={-8} width={80} height={80} fill="#fff" />
          {BITE.map(([cx, cy, r]) => (
            <Circle key={cx} cx={cx} cy={cy} r={r} fill="#000" />
          ))}
        </Mask>
      </Defs>
      <G mask="url(#bite)">
        <Path d={CRACKER_PATH} fill={BRAND.crust} />
        <Path d={CRACKER_PATH} fill={BRAND.dough} transform="translate(32 32) scale(.86) translate(-32 -32)" />
        <G fill={BRAND.holes} opacity={0.6}>
          {CRACKER_HOLES.map(([x, y]) => (
            <Circle key={`${x}-${y}`} cx={x} cy={y} r={2.1} />
          ))}
        </G>
      </G>
    </Svg>
  );
}

export function Logo() {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }} accessibilityRole="header" accessibilityLabel="CrunchLy">
      <LogoMark size={36} />
      <T variant="display" style={{ fontSize: 30, lineHeight: 34 }}>
        CrunchLy
      </T>
    </View>
  );
}
