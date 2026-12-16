import { useColorScheme } from "react-native";

const light = {
  paper: "#ffffff",
  wash: "#f3f4ef",
  wash2: "#e8ebe3",
  ink: "#17231a",
  ink2: "#4b5a4f",
  ink3: "#7b887e",
  line: "#dde2d8",
  basil: "#2e6a3f",
  basilInk: "#ffffff",
  saffron: "#f4b73a",
  beet: "#9b2f4f",
  cardStock: "#ffffff",
  rule: "#dbe7f1",
  margin: "#eab3b3",
  tape: "rgba(244,183,58,0.6)",
  stamp: "#b3324f",
};

const dark: typeof light = {
  paper: "#111611",
  wash: "#1a211b",
  wash2: "#232c24",
  ink: "#edf1eb",
  ink2: "#b6c0b7",
  ink3: "#829084",
  line: "#2b352c",
  basil: "#7cc28d",
  basilInk: "#0e1a11",
  saffron: "#f6c457",
  beet: "#e07a98",
  cardStock: "#1b221c",
  rule: "#26302a",
  margin: "#5a3a3e",
  tape: "rgba(246,196,87,0.38)",
  stamp: "#e8829d",
};

export type Palette = typeof light;

export function useTheme(): Palette {
  return useColorScheme() === "dark" ? dark : light;
}

export const fonts = {
  regular: "BricolageGrotesque_400Regular",
  semibold: "BricolageGrotesque_600SemiBold",
  display: "BricolageGrotesque_800ExtraBold",
  hand: "Kalam_400Regular",
};
