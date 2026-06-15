const TILE_SIZE = 24;
const MAP_COLS = 26;
const MAP_ROWS = 26;

const TILE = {
  EMPTY: 0,
  BRICK: 1,
  STEEL: 2,
  WATER: 3,
  BASE: 4,
  GRASS: 5
};

const LEVELS = [
  // Level 1
  [
    "00000000000000000000000000",
    "00000000000000000000000000",
    "00111100011100111000011100",
    "00111100011100111000011100",
    "00000000000000000000000000",
    "00011100001111110000111000",
    "00011100001111110000111000",
    "00000000000000000000000000",
    "00110011110000001111001100",
    "00110011110000001111001100",
    "00000000000000000000000000",
    "00001110001111110001111000",
    "00001110001111110001111000",
    "00000000000000000000000000",
    "00111100000000000000111100",
    "00111100000000000000111100",
    "00000000000000000000000000",
    "00000000001111110000000000",
    "00000000001111110000000000",
    "00000000000000000000000000",
    "00110000000000000000001100",
    "00110000000000000000001100",
    "00000000001111110000000000",
    "00000000001111110000000000",
    "00000000001144110000000000",
    "00000000001144110000000000"
  ],
  // Level 2
  [
    "00111100111100111100111100",
    "00000000000000000000000000",
    "00000000000000000000000000",
    "00111100000000000000111100",
    "00111100000000000000111100",
    "00000000111111111100000000",
    "00000000111111111100000000",
    "00111100000000000000111100",
    "00111100000000000000111100",
    "00000000001111110000000000",
    "00000000001111110000000000",
    "00111100000000000000111100",
    "00111100000000000000111100",
    "00000000111111111100000000",
    "00000000111111111100000000",
    "00111100000000000000111100",
    "00111100000000000000111100",
    "00000000000000000000000000",
    "00000000000000000000000000",
    "00111100111100111100111100",
    "00000000000000000000000000",
    "00000000000000000000000000",
    "00111100000000000000111100",
    "00000000002222220000000000",
    "00000000002244220000000000",
    "00000000002244220000000000"
  ],
  // Level 3
  [
    "00111111111111111111111100",
    "00000000000000000000000000",
    "00110000001111110000001100",
    "00110000001111110000001100",
    "00000011000000000011000000",
    "00000011000000000011000000",
    "00111100001111110000111100",
    "00111100001111110000111100",
    "00000000000000000000000000",
    "00000000000000000000000000",
    "00111100111111111100111100",
    "00000000111111111100000000",
    "00000000111111111100000000",
    "00111100000000000000111100",
    "00111100000000000000111100",
    "00000000111111111100000000",
    "00000000111111111100000000",
    "00111100000000000000111100",
    "00111100000000000000111100",
    "00000000111111111100000000",
    "00000000111111111100000000",
    "00111100111111111100111100",
    "00000000000000000000000000",
    "00000000001222210000000000",
    "00000000001244120000000000",
    "00000000001244120000000000"
  ]
];

class GameMap {
  constructor() {
    this.tiles = [];
    this.baseAlive = true;
  }

  loadLevel(levelIndex) {
    this.baseAlive = true;
    const levelData = LEVELS[(levelIndex - 1) % LEVELS.length];
    this.tiles = [];
    for (let row = 0; row < MAP_ROWS; row++) {
      const rowArr = [];
      for (let col = 0; col < MAP_COLS; col++) {
        rowArr.push(parseInt(levelData[row][col]));
      }
      this.tiles.push(rowArr);
    }
  }

  getTile(tx, ty) {
    if (tx < 0 || tx >= MAP_COLS || ty < 0 || ty >= MAP_ROWS) return TILE.STEEL;
    return this.tiles[ty][tx];
  }

  setTile(tx, ty, value) {
    if (tx < 0 || tx >= MAP_COLS || ty < 0 || ty >= MAP_ROWS) return;
    this.tiles[ty][tx] = value;
  }

  isSolid(tx, ty) {
    const tile = this.getTile(tx, ty);
    return tile === TILE.BRICK || tile === TILE.STEEL || tile === TILE.WATER;
  }

  hitTile(tx, ty) {
    const tile = this.getTile(tx, ty);
    if (tile === TILE.BRICK) {
      this.setTile(tx, ty, TILE.EMPTY);
      return true;
    }
    if (tile === TILE.BASE) {
      this.setTile(tx, ty, TILE.EMPTY);
      this.baseAlive = false;
      return true;
    }
    return false;
  }

  render(ctx) {
    for (let row = 0; row < MAP_ROWS; row++) {
      for (let col = 0; col < MAP_COLS; col++) {
        const tile = this.tiles[row][col];
        const x = col * TILE_SIZE;
        const y = row * TILE_SIZE;
        switch (tile) {
          case TILE.EMPTY:
            ctx.fillStyle = '#000';
            ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
            break;
          case TILE.BRICK: {
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#A0522D';
            ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(x + TILE_SIZE / 2 - 1, y + 2, 2, TILE_SIZE - 4);
            ctx.fillRect(x + 2, y + TILE_SIZE / 2 - 1, TILE_SIZE - 4, 2);
            break;
          }
          case TILE.STEEL: {
            ctx.fillStyle = '#777';
            ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#aaa';
            ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
            ctx.fillStyle = '#999';
            ctx.fillRect(x + 6, y + 6, TILE_SIZE - 12, TILE_SIZE - 12);
            ctx.fillStyle = '#bbb';
            ctx.fillRect(x + 8, y + 8, TILE_SIZE - 16, TILE_SIZE - 16);
            break;
          }
          case TILE.WATER: {
            ctx.fillStyle = '#1a3a7a';
            ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#2a5aaa';
            ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
            break;
          }
          case TILE.BASE: {
            ctx.fillStyle = '#444';
            ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#ffcc00';
            ctx.beginPath();
            ctx.moveTo(x + TILE_SIZE / 2, y + 4);
            ctx.lineTo(x + TILE_SIZE - 4, y + TILE_SIZE - 4);
            ctx.lineTo(x + 4, y + TILE_SIZE - 4);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#cc9900';
            ctx.lineWidth = 2;
            ctx.stroke();
            break;
          }
          case TILE.GRASS: {
            ctx.fillStyle = '#000';
            ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#228B22';
            ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
            break;
          }
        }
      }
    }
  }
}
