export type FilterId =
  | "original"
  | "grayscale"
  | "muted"
  | "warm"
  | "cool"
  | "vivid"
  | "noir"
  | "sepia"
  | "soft-film";

export type FilterOption = {
  id: FilterId;
  name: string;
};

export const FILTERS: FilterOption[] = [
  { id: "original", name: "Original" },
  { id: "grayscale", name: "Grayscale" },
  { id: "muted", name: "Muted" },
  { id: "warm", name: "Warm" },
  { id: "cool", name: "Cool" },
  { id: "vivid", name: "Vivid" },
  { id: "noir", name: "Noir" },
  { id: "sepia", name: "Sepia" },
  { id: "soft-film", name: "Soft Film" },
];

function clampByte(value: number) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function getLuma(red: number, green: number, blue: number) {
  return 0.299 * red + 0.587 * green + 0.114 * blue;
}

export function applyFilterToImageData(pixels: Uint8ClampedArray, filterId: FilterId) {
  if (filterId === "original") return;

  for (let index = 0; index < pixels.length; index += 4) {
    const red = pixels[index];
    const green = pixels[index + 1];
    const blue = pixels[index + 2];
    const luma = getLuma(red, green, blue);
    let nextRed = red;
    let nextGreen = green;
    let nextBlue = blue;

    switch (filterId) {
      case "grayscale":
        nextRed = luma;
        nextGreen = luma;
        nextBlue = luma;
        break;
      case "muted": {
        const blend = (channel: number) => (channel * 0.55 + luma * 0.45 - 128) * 0.85 + 138;
        nextRed = blend(red);
        nextGreen = blend(green);
        nextBlue = blend(blue);
        break;
      }
      case "warm":
        nextRed = red * 1.12 + 8;
        nextGreen = green * 1.03;
        nextBlue = blue * 0.84 - 4;
        break;
      case "cool":
        nextRed = red * 0.86;
        nextGreen = green * 1.01;
        nextBlue = blue * 1.14 + 8;
        break;
      case "vivid": {
        const saturated = (channel: number) => luma + (channel - luma) * 1.4;
        nextRed = (saturated(red) - 128) * 1.13 + 128;
        nextGreen = (saturated(green) - 128) * 1.13 + 128;
        nextBlue = (saturated(blue) - 128) * 1.13 + 128;
        break;
      }
      case "noir": {
        const dramatic = (luma - 118) * 1.65 + 112;
        nextRed = dramatic;
        nextGreen = dramatic;
        nextBlue = dramatic;
        break;
      }
      case "sepia":
        nextRed = red * 0.393 + green * 0.769 + blue * 0.189;
        nextGreen = red * 0.349 + green * 0.686 + blue * 0.168;
        nextBlue = red * 0.272 + green * 0.534 + blue * 0.131;
        break;
      case "soft-film": {
        const soften = (channel: number) => ((channel - 128) * 0.86 + 128) * 0.92 + 20;
        nextRed = soften(red) + 4;
        nextGreen = soften(green) + 1;
        nextBlue = soften(blue) - 3;
        break;
      }
    }

    pixels[index] = clampByte(nextRed);
    pixels[index + 1] = clampByte(nextGreen);
    pixels[index + 2] = clampByte(nextBlue);
  }
}
