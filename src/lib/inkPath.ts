type Point = [number, number];

const createRandom = (seed: number) => {
  let state = (seed * 2654435761 + 1013904223) >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
};

const format = (value: number) => value.toFixed(2);

export const inkRectPath = (
  width: number,
  height: number,
  inset: number,
  seed: number,
  amplitude: number,
) => {
  const random = createRandom(seed);
  const jitter = () => (random() * 2 - 1) * amplitude;
  const right = width - inset;
  const bottom = height - inset;
  const corners: Point[] = [
    [inset, inset],
    [right, inset],
    [right, bottom],
    [inset, bottom],
  ].map(([x, y]) => [x + jitter(), y + jitter()]);

  const [startX, startY] = corners[0];
  const commands = [`M${format(startX)} ${format(startY)}`];

  corners.forEach(([fromX, fromY], index) => {
    const [toX, toY] = corners[(index + 1) % corners.length];
    const segments = Math.max(
      1,
      Math.round(Math.hypot(toX - fromX, toY - fromY) / 64),
    );
    for (let i = 1; i <= segments; i++) {
      const middle = (i - 0.5) / segments;
      const end = i / segments;
      const drift = i === segments ? 0 : 0.5;
      const controlX = fromX + (toX - fromX) * middle + jitter();
      const controlY = fromY + (toY - fromY) * middle + jitter();
      const endX = fromX + (toX - fromX) * end + jitter() * drift;
      const endY = fromY + (toY - fromY) * end + jitter() * drift;
      commands.push(
        `Q${format(controlX)} ${format(controlY)} ${format(endX)} ${format(endY)}`,
      );
    }
  });

  return `${commands.join("")}Z`;
};

export const inkHatchPath = (
  width: number,
  height: number,
  inset: number,
  seed: number,
) => {
  const random = createRandom(seed);
  const jitter = () => (random() * 2 - 1) * 1.2;
  const inner = inset + 2;
  const right = width - inner;
  const bottom = height - inner;
  const span = right - inner + (bottom - inner);
  const commands: string[] = [];

  for (let offset = 5; offset < span; offset += 6 + jitter()) {
    const topX = Math.min(right, inner + offset);
    const topY = inner + Math.max(0, offset - (right - inner));
    const leftY = Math.min(bottom, inner + offset);
    const leftX = inner + Math.max(0, offset - (bottom - inner));
    commands.push(
      `M${format(topX)} ${format(topY)}Q${format((topX + leftX) / 2 + jitter())} ${format((topY + leftY) / 2 + jitter())} ${format(leftX)} ${format(leftY)}`,
    );
  }

  return commands.join("");
};
