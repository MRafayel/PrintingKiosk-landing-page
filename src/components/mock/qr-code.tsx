import { cn } from "@/lib/cn";

/** Modules per side of the smallest QR code. */
const SIZE = 21;
/** Top-left corners of the three finder squares. */
const FINDERS = [
  [0, 0],
  [SIZE - 7, 0],
  [0, SIZE - 7],
] as const;

function inFinder(column: number, row: number): boolean {
  return FINDERS.some(([x, y]) => column >= x - 1 && column <= x + 7 && row >= y - 1 && row <= y + 7);
}

/** A fixed scatter of modules: the look of a QR code, deliberately not a readable one. */
const MODULES: readonly (readonly [number, number])[] = (() => {
  const modules: [number, number][] = [];
  let seed = 7;
  for (let row = 0; row < SIZE; row += 1) {
    for (let column = 0; column < SIZE; column += 1) {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      if (!inFinder(column, row) && seed % 100 < 47) modules.push([column, row]);
    }
  }
  return modules;
})();

/** A picture of a QR code in the current text colour. Decorative. */
export function QrCode({ className }: { className?: string }) {
  return (
    <svg viewBox={`-1 -1 ${SIZE + 2} ${SIZE + 2}`} aria-hidden="true" className={cn("fill-current", className)}>
      {MODULES.map(([column, row]) => (
        <rect key={`${column}-${row}`} x={column} y={row} width={1.02} height={1.02} />
      ))}
      {FINDERS.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <path fillRule="evenodd" d={`M${x} ${y}h7v7h-7ZM${x + 1} ${y + 1}v5h5v-5Z`} />
          <rect x={x + 2} y={y + 2} width={3} height={3} />
        </g>
      ))}
    </svg>
  );
}
