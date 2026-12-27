import { CanvasTexture, LinearMipmapLinearFilter } from "three";

/** Texture size in pixels: an A4 page (1 : 1.414). */
const WIDTH = 256;
const HEIGHT = 362;

const PAPER = "#fbfdff";
const HEADING = "#0a3d66";
const TEXT_LINE = "#c3d2e2";
const ACCENT = "#0669b7";

/** What a page carries besides its lines of text. */
type Layout = "letter" | "chart" | "table";
const LAYOUTS: readonly Layout[] = ["letter", "chart", "table"];

function drawLines(context: CanvasRenderingContext2D, top: number, bottom: number, widths: readonly number[]) {
  context.fillStyle = TEXT_LINE;
  let row = 0;
  for (let y = top; y < bottom; y += 15) {
    const width = widths[row % widths.length];
    context.fillRect(28, y, (WIDTH - 56) * width, 6);
    row += 1;
  }
}

function drawPage(context: CanvasRenderingContext2D, layout: Layout) {
  context.fillStyle = PAPER;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.fillStyle = HEADING;
  context.fillRect(28, 34, 118, 13);
  context.fillStyle = ACCENT;
  context.fillRect(WIDTH - 46, 32, 18, 18);

  if (layout === "letter") {
    drawLines(context, 74, HEIGHT - 40, [1, 0.94, 0.98, 0.72, 1, 0.9, 0.55]);
  } else if (layout === "chart") {
    drawLines(context, 74, 132, [1, 0.9, 0.62]);
    const bars = [0.45, 0.7, 0.55, 0.9, 0.65];
    bars.forEach((height, index) => {
      context.fillStyle = index === 3 ? ACCENT : "#a9cbe8";
      context.fillRect(34 + index * 40, 250 - height * 96, 26, height * 96);
    });
    context.fillStyle = TEXT_LINE;
    context.fillRect(28, 252, WIDTH - 56, 3);
    drawLines(context, 276, HEIGHT - 36, [0.96, 0.8, 0.5]);
  } else {
    drawLines(context, 74, 118, [1, 0.7]);
    context.strokeStyle = TEXT_LINE;
    context.lineWidth = 2;
    for (let row = 0; row <= 6; row += 1) {
      context.beginPath();
      context.moveTo(28, 138 + row * 24);
      context.lineTo(WIDTH - 28, 138 + row * 24);
      context.stroke();
    }
    context.fillStyle = "#e3eef9";
    context.fillRect(28, 139, WIDTH - 56, 22);
    drawLines(context, 304, HEIGHT - 30, [0.88, 0.6]);
  }
}

/** One texture per page layout, drawn once on a 2D canvas. */
export function createSheetTextures(anisotropy: number): CanvasTexture[] {
  return LAYOUTS.map((layout) => {
    const canvas = document.createElement("canvas");
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const context = canvas.getContext("2d");
    if (context) drawPage(context, layout);
    const texture = new CanvasTexture(canvas);
    texture.minFilter = LinearMipmapLinearFilter;
    texture.anisotropy = anisotropy;
    return texture;
  });
}
