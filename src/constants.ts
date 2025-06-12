export const ceresTextureSrc = "https://raw.githubusercontent.com/n-nicholas-s/RAW/main/moon_final.jpg";
export const ceresDisplacementSrc = "https://raw.githubusercontent.com/n-nicholas-s/RAW/main/moon_final.jpg";

export const sectionIds = ["","I.", "II.", "III.", "IV.", "V."] as const;
export const sections = [
  "",
  "About Us",
  "Our Menu",
  "Wareisthehaus",
  "Our Keepsakes",
  "Collaborations",
] as const;

export type Section = typeof sections[number];