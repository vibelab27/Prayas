class Game {
    constructor() {
        this.board = document.getElementById('game-board');
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('highScore');
        this.livesDisplay = document.getElementById('lives-display');
        this.readyText = document.getElementById('ready-text');
        this.score = 0;
        this.lives = 3;
        this.gridSize = 28;  // Larger grid for more authentic maze
        this.grid = [];
        this.pacman = { x: 14, y: 23 };  // Starting position
        this.ghosts = {
            blinky: { x: 14, y: 11, type: 'blinky' },
            pinky: { x: 14, y: 14, type: 'pinky' },
            inky: { x: 12, y: 14, type: 'inky' },
            clyde: { x: 16, y: 14, type: 'clyde' }
        };
        this.dots = 0;
        this.gameStarted = false;

        this.initializeGame();
        this.setupEventListeners();
        this.updateLives();
        
        // Show READY! text for 3 seconds before starting
        setTimeout(() => {
            this.readyText.style.display = 'none';
            this.gameStarted = true;
            this.gameLoop();
        }, 3000);
    }

    createGhostElement(type) {
        const ghost = document.createElement('div');
        ghost.className = `ghost ${type}`;
        
        const body = document.createElement('div');
        body.className = 'ghost-body';
        
        const eyes = document.createElement('div');
        eyes.className = 'ghost-eyes';
        
        const leftEye = document.createElement('div');
        leftEye.className = 'ghost-eye';
        
        const rightEye = document.createElement('div');
        rightEye.className = 'ghost-eye';
        
        eyes.appendChild(leftEye);
        eyes.appendChild(rightEye);
        
        ghost.appendChild(body);
        ghost.appendChild(eyes);
        
        return ghost;
    }

    initializeGame() {
        // Set up the game board grid
        this.board.style.gridTemplateColumns = `repeat(${this.gridSize}, 24px)`;
        
        // Initialize the maze layout
        const mazeLayout = this.getMazeLayout();
        
        for (let y = 0; y < this.gridSize; y++) {
            this.grid[y] = [];
            for (let x = 0; x < this.gridSize; x++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                
                if (mazeLayout[y][x] === 'W') {
                    cell.classList.add('wall');
                    this.grid[y][x] = 'wall';
                } else if (mazeLayout[y][x] === '.') {
                    const dot = document.createElement('div');
                    dot.className = 'dot';
                    cell.appendChild(dot);
                    this.grid[y][x] = 'dot';
                    this.dots++;
                } else {
                    this.grid[y][x] = 'empty';
                }
                
                this.board.appendChild(cell);
            }
        }
        
        // Place Pacman
        this.updatePacmanPosition();
        
        // Place Ghosts
        Object.values(this.ghosts).forEach(ghost => {
            this.updateGhostPosition(ghost);
        });
    }

    getMazeLayout() {
        // Return a 28x28 array representing the maze
        // W = Wall, . = Dot, ' ' = Empty
        return [
            "WWWWWWWWWWWWWWWWWWWWWWWWWWWW",
            "W............WW............W",
            "W.WWWW.WWWW.WW.WWWW.WWWW.W",
            "W.WWWW.WWWW.WW.WWWW.WWWW.W",
            "W.WWWW.WWWW.WW.WWWW.WWWW.W",
            "W..........................W",
            "W.WWWW.WW.WWWWWW.WW.WWWW.W",
            "W.WWWW.WW.WWWWWW.WW.WWWW.W",
            "W......WW....WW....WW....W",
            "WWWWWW.WWWWW WW WWWWW.WWWW",
            "     W.WWWWW WW WWWWW.W   ",
            "     W.WW          WW.W   ",
            "     W.WW WWW--WWW WW.W   ",
            "WWWWWW.WW W      W WW.WWWW",
            "      .   W      W   .    ",
            "WWWWWW.WW W      W WW.WWWW",
            "     W.WW WWWWWWWW WW.W   ",
            "     W.WW          WW.W   ",
            "     W.WW WWWWWWWW WW.W   ",
            "WWWWWW.WW WWWWWWWW WW.WWWW",
            "W............WW............W",
            "W.WWWW.WWWW.WW.WWWW.WWWW.W",
            "W.WWWW.WWWW.WW.WWWW.WWWW.W",
            "W...WW................WW..W",
            "WWW.WW.WW.WWWWWW.WW.WW.WWW",
            "WWW.WW.WW.WWWWWW.WW.WW.WWW",
            "W......WW....WW....WW....W",
            "WWWWWWWWWWWWWWWWWWWWWWWWWW"
        ].map(row => row.split(''));
    }

    updateLives() {
        this.livesDisplay.innerHTML = '';
        for (let i = 0; i < this.lives; i++) {
            const life = document.createElement('div');
            life.className = 'life-icon';
            this.livesDisplay.appendChild(life);
        }
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            if (!this.gameStarted) return;
            
            const key = e.key;
            const newPosition = { ...this.pacman };

            switch (key) {
                case 'ArrowUp':
                    newPosition.y--;
                    break;
                case 'ArrowDown':
                    newPosition.y++;
                    break;
                case 'ArrowLeft':
                    newPosition.x--;
                    break;
                case 'ArrowRight':
                    newPosition.x++;
                    break;
            }

            if (this.isValidMove(newPosition)) {
                this.movePacman(newPosition);
            }
        });
    }

    isValidMove(position) {
        return position.x >= 0 && 
               position.x < this.gridSize && 
               position.y >= 0 && 
               position.y < this.gridSize && 
               this.grid[position.y][position.x] !== 'wall';
    }

    movePacman(newPosition) {
        const currentCell = this.board.children[this.pacman.y * this.gridSize + this.pacman.x];
        currentCell.innerHTML = '';

        if (this.grid[newPosition.y][newPosition.x] === 'dot') {
            this.grid[newPosition.y][newPosition.x] = 'empty';
            this.score += 10;
            this.scoreElement.textContent = this.score;
            this.dots--;
            
            if (this.dots === 0) {
                this.win();
            }
        }

        this.pacman = newPosition;
        this.updatePacmanPosition();
        
        // Check collision with ghosts
        Object.values(this.ghosts).forEach(ghost => {
            if (this.pacman.x === ghost.x && this.pacman.y === ghost.y) {
                this.handleGhostCollision();
            }
        });
    }

    updatePacmanPosition() {
        const cell = this.board.children[this.pacman.y * this.gridSize + this.pacman.x];
        cell.innerHTML = '';
        const pacman = document.createElement('div');
        pacman.className = 'pacman';
        cell.appendChild(pacman);
    }

    updateGhostPosition(ghost) {
        const oldCell = this.board.children[ghost.y * this.gridSize + ghost.x];
        oldCell.querySelector('.ghost')?.remove();
        
        // Simple ghost AI - move towards Pacman
        const dx = this.pacman.x - ghost.x;
        const dy = this.pacman.y - ghost.y;
        
        const newPosition = { ...ghost };
        
        if (Math.abs(dx) > Math.abs(dy)) {
            newPosition.x += Math.sign(dx);
        } else {
            newPosition.y += Math.sign(dy);
        }
        
        if (this.isValidMove(newPosition)) {
            ghost.x = newPosition.x;
            ghost.y = newPosition.y;
        }
        
        const newCell = this.board.children[ghost.y * this.gridSize + ghost.x];
        newCell.appendChild(this.createGhostElement(ghost.type));
        
        if (ghost.x === this.pacman.x && ghost.y === this.pacman.y) {
            this.handleGhostCollision();
        }
    }

    handleGhostCollision() {
        this.lives--;
        this.updateLives();
        
        if (this.lives === 0) {
            this.gameOver();
        } else {
            // Reset positions
            this.pacman = { x: 14, y: 23 };
            Object.values(this.ghosts).forEach(ghost => {
                ghost.x = ghost.x;
                ghost.y = ghost.y;
            });
            this.updatePacmanPosition();
            Object.values(this.ghosts).forEach(ghost => {
                this.updateGhostPosition(ghost);
            });
        }
    }

    gameLoop() {
        if (!this.gameStarted) return;
        
        Object.values(this.ghosts).forEach(ghost => {
            this.updateGhostPosition(ghost);
        });
        
        setTimeout(() => this.gameLoop(), 400);
    }

    gameOver() {
        this.gameStarted = false;
        this.readyText.textContent = 'GAME OVER';
        this.readyText.style.display = 'block';
        if (this.score > parseInt(this.highScoreElement.textContent)) {
            this.highScoreElement.textContent = this.score;
        }
        setTimeout(() => location.reload(), 3000);
    }

    win() {
        this.gameStarted = false;
        this.readyText.textContent = 'YOU WIN!';
        this.readyText.style.display = 'block';
        if (this.score > parseInt(this.highScoreElement.textContent)) {
            this.highScoreElement.textContent = this.score;
        }
        setTimeout(() => location.reload(), 3000);
    }
}

// Start the game when the page loads
window.onload = () => {
    new Game();
};