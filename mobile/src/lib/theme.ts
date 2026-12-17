import { useColorScheme } from "react-native";

import { dishColour } from "@/shared/covers";

/** The same names and values as app/globals.css on the web. */
const light = {
  counter: "#ffffff",
  paper: "#ffffff",
  wash: "#f5f3f0",
  wash2: "#eae6e1",
  ink: "#17130f",
  ink2: "#5f5852",
  ink3: "#716a63",
  line: "#e8e4df",
  accent: "#17130f",
  accentInk: "#ffffff",
  accentText: "#c22a19",
  basil: "#1f6b3b",
  haldi: "#ffc531",
  haldiInk: "#17130f",
  beet: "#c22a19",
};

const dark: typeof light = {
  counter: "#1c1920",
  paper: "#28242d",
  wash: "#28242d",
  wash2: "#37313e",
  ink: "#f6f1ea",
  ink2: "#beb6c0",
  ink3: "#a79eaa",
  line: "#39333f",
  accent: "#ffc531",
  accentInk: "#17130f",
  accentText: "#ff8d78",
  basil: "#7ccf97",
  haldi: "#ffc531",
  haldiInk: "#17130f",
  beet: "#ff8d78",
};

export type Palette = typeof light;

/** Follows the phone's light or dark setting. */
export function useTheme(): Palette {
  return useColorScheme() === "dark" ? dark : light;
}

export const fonts = {
  regular: "FamiljenGrotesk_400Regular",
  medium: "FamiljenGrotesk_500Medium",
  semibold: "FamiljenGrotesk_600SemiBold",
  bold: "FamiljenGrotesk_700Bold",
};

/** Space at the sides of every screen. */
export const GUTTER = 16;

/** True when text on this dish's packet is white, so the status bar can match. */
export const isDarkDish = (title: string, slug: string) => dishColour(title, slug).fg === "#ffffff";
