export const Fonts = {
  Regular: "Inter-Regular",
  Medium: "Inter-Medium",
  SemiBold: "Inter-SemiBold",
  Bold: "Inter-Bold",
  ExtraBold: "Inter-ExtraBold",
  Black: "Inter-Black",
} as const;

export type FontKey = keyof typeof Fonts;
