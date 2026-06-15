const canvas = document.getElementById('gameCanvas');
const game = new Game(canvas);

document.getElementById('startBtn').addEventListener('click', () => game.start());
document.getElementById('restartBtn').addEventListener('click', () => game.restart());
document.getElementById('restartBtn2').addEventListener('click', () => game.restart());

game.loop();
