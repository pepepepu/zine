const CELL_WIDTH = 55;
const CELL_HEIGHT = 82.5;
const LEFT = 38.5;
const TOP = 25;

export const SHEET = {
  width: 297,
  height: 210,
  left: LEFT,
  top: TOP,
  right: LEFT + CELL_WIDTH * 4,
  bottom: TOP + CELL_HEIGHT * 2,
  middle: TOP + CELL_HEIGHT,
  columns: [1, 2, 3].map((column) => LEFT + CELL_WIDTH * column),
};

export const SHEET_CELLS = Array.from({ length: 8 }, (_, index) => ({
  index,
  x: LEFT + (index % 4) * CELL_WIDTH,
  y: TOP + Math.floor(index / 4) * CELL_HEIGHT,
  width: CELL_WIDTH,
  height: CELL_HEIGHT,
  upsideDown: index < 4,
}));

const SCISSORS_X = SHEET.width / 2;
const SCISSORS_Y = SHEET.middle;

export const SCISSORS = {
  radius: 0.9,
  handles: [
    [SCISSORS_X - 3.2, SCISSORS_Y - 1.4],
    [SCISSORS_X - 3.2, SCISSORS_Y + 1.4],
  ],
  blades: [
    [SCISSORS_X - 2.4, SCISSORS_Y - 1, SCISSORS_X + 3.4, SCISSORS_Y + 1.3],
    [SCISSORS_X - 2.4, SCISSORS_Y + 1, SCISSORS_X + 3.4, SCISSORS_Y - 1.3],
  ],
};
