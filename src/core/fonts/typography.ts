import { Fonts } from "./fonts";

export const Typography = {
  "Large Title / Regular": {
    fontSize: 34,
    lineHeight: 41,
    fontFamily: Fonts.Regular,
  },
  "Large Title / Emphasized": {
    fontSize: 34,
    lineHeight: 41,
    fontFamily: Fonts.SemiBold,
  },

  "Title 1 / Regular": {
    fontSize: 28,
    lineHeight: 34,
    fontFamily: Fonts.Regular,
  },
  "Title 1 / Emphasized": {
    fontSize: 28,
    lineHeight: 34,
    fontFamily: Fonts.SemiBold,
  },

  "Title 2 / Regular": {
    fontSize: 22,
    lineHeight: 28,
    fontFamily: Fonts.Regular,
  },
  "Title 2 / Emphasized": {
    fontSize: 22,
    lineHeight: 28,
    fontFamily: Fonts.SemiBold,
  },

  "Title 3 / Regular": {
    fontSize: 20,
    lineHeight: 24,
    fontFamily: Fonts.Regular,
  },
  "Title 3 / Emphasized": {
    fontSize: 20,
    lineHeight: 24,
    fontFamily: Fonts.SemiBold,
  },

  "Headline / Regular": {
    fontSize: 17,
    lineHeight: 22,
    fontFamily: Fonts.Regular,
  },
  "Headline / Italic": {
    fontSize: 17,
    lineHeight: 22,
    fontFamily: Fonts.Regular,
    fontStyle: "italic",
  },

  "Body / Regular": {
    fontSize: 17,
    lineHeight: 22,
    fontFamily: Fonts.Regular,
  },
  "Body / Emphasized": {
    fontSize: 17,
    lineHeight: 22,
    fontFamily: Fonts.SemiBold,
  },
  "Body / Italic": {
    fontSize: 17,
    lineHeight: 22,
    fontFamily: Fonts.Regular,
    fontStyle: "italic",
  },
  "Body / Emphasized Italic": {
    fontSize: 17,
    lineHeight: 22,
    fontFamily: Fonts.SemiBold,
    fontStyle: "italic",
  },

  "Callout / Regular": {
    fontSize: 16,
    lineHeight: 21,
    fontFamily: Fonts.Regular,
  },
  "Callout / Emphasized": {
    fontSize: 16,
    lineHeight: 21,
    fontFamily: Fonts.SemiBold,
  },
  "Callout / Italic": {
    fontSize: 16,
    lineHeight: 21,
    fontFamily: Fonts.Regular,
    fontStyle: "italic",
  },
  "Callout / Emphasized Italic": {
    fontSize: 16,
    lineHeight: 21,
    fontFamily: Fonts.SemiBold,
    fontStyle: "italic",
  },

  "Subheadline / Regular": {
    fontSize: 15,
    lineHeight: 20,
    fontFamily: Fonts.Regular,
  },
  "Subheadline / Emphasized": {
    fontSize: 15,
    lineHeight: 20,
    fontFamily: Fonts.SemiBold,
  },
  "Subheadline / Italic": {
    fontSize: 15,
    lineHeight: 20,
    fontFamily: Fonts.Regular,
    fontStyle: "italic",
  },
  "Subheadline / Emphasized Italic": {
    fontSize: 15,
    lineHeight: 20,
    fontFamily: Fonts.SemiBold,
    fontStyle: "italic",
  },

  "Footnote / Regular": {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: Fonts.Regular,
  },
  "Footnote / Emphasized": {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: Fonts.SemiBold,
  },
  "Footnote / Italic": {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: Fonts.Regular,
    fontStyle: "italic",
  },
  "Footnote / Emphasized Italic": {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: Fonts.SemiBold,
    fontStyle: "italic",
  },

  "Caption 1 / Regular": {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: Fonts.Regular,
  },
  "Caption 1 / Emphasized": {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: Fonts.SemiBold,
  },
  "Caption 1 / Italic": {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: Fonts.Regular,
    fontStyle: "italic",
  },
  "Caption 1 / Emphasized Italic": {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: Fonts.SemiBold,
    fontStyle: "italic",
  },

  "Caption 2 / Regular": {
    fontSize: 11,
    lineHeight: 13,
    fontFamily: Fonts.Regular,
  },
  "Caption 2 / Emphasized": {
    fontSize: 11,
    lineHeight: 13,
    fontFamily: Fonts.SemiBold,
  },
  "Caption 2 / Italic": {
    fontSize: 11,
    lineHeight: 13,
    fontFamily: Fonts.Regular,
    fontStyle: "italic",
  },
  "Caption 2 / Emphasized Italic": {
    fontSize: 11,
    lineHeight: 13,
    fontFamily: Fonts.SemiBold,
    fontStyle: "italic",
  },
} as const;

export type TypographyKey = keyof typeof Typography;