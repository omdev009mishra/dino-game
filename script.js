const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const GAME_WIDTH = canvas.width;
const GAME_HEIGHT = canvas.height;

// Game variables
let score;
let scoreText;
let highscore;
let highscoreText;
let player;
let gravity;
let obstacles = [];
let gameSpeed;
let keys = {};
let isPlaying = false;

// Event Listeners for player input
document.addEventListener('keydown', function (evt) {
    keys[evt.code] = true;
});
document.addEventListener('keyup', function (evt) {
    keys[evt.code] = false;
});

class Player {
    constructor (x, y, w, h, c) {
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
        this.c = c;

        this.dy = 0; // Direction in Y axis
        this.jumpForce = 15;
        this.originalHeight = h;
        this.grounded = false;
        this.jumpTimer = 0;
    }

    Animate () {
        // Jump
        if (keys['Space'] || keys['KeyW']) {
            this.Jump();
        } else {
            this.jumpTimer = 0;
        }

        // Duck
        if (keys['ShiftLeft'] || keys['KeyS']) {
            this.h = this.originalHeight / 2;
        } else {
            this.h = this.originalHeight;
        }

        this.y += this.dy;

        // Gravity
        if (this.y + this.h < GAME_HEIGHT) {
            this.dy += gravity;
            this.grounded = false;
        } else {
            this.dy = 0;
            this.grounded = true;
            this.y = GAME_HEIGHT - this.h;
        }

        this.Draw();
    }

    Jump () {
        if (this.grounded && this.jumpTimer == 0) {
            this.jumpTimer = 1;
            this.dy = -this.jumpForce;
        } else if (this.jumpTimer > 0 && this.jumpTimer < 15) {
            this.jumpTimer++;
            this.dy = -this.jumpForce - (this.jumpTimer / 50);
        }
    }

    Draw () {
        ctx.beginPath();
        ctx.fillStyle = this.c;
        ctx.fillRect(this.x, this.y, this.w, this.h);
        ctx.closePath();
    }
}

class Obstacle {
    constructor (x, y, w, h, c) {
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
        this.c = c;
        this.dx = -gameSpeed;
    }

    Update () {
        this.x += this.dx;
        this.Draw();
        this.dx = -gameSpeed;
    }

    Draw () {
        ctx.beginPath();
        ctx.fillStyle = this.c;
        ctx.fillRect(this.x, this.y, this.w, this.h);
        ctx.closePath();
    }
}

class Text {
    constructor (t, x, y, a, c, s) {
        this.t = t;
        this.x = x;
        this.y = y;
        this.a = a;
        this.c = c;
        this.s = s;
    }

    Draw () {
        ctx.beginPath();
        ctx.fillStyle = this.c;
        ctx.font = this.s + "px sans-serif";
        ctx.textAlign = this.a;
        ctx.fillText(this.t, this.x, this.y);
        ctx.closePath();
    }
}

// Game Functions
function SpawnObstacle () {
    let size = RandomIntInRange(20, 70);
    let type = RandomIntInRange(0, 1);
    let obstacle = new Obstacle(GAME_WIDTH + size, GAME_HEIGHT - size, size, size, '#535353');

    if (type == 1) {
        obstacle.y -= player.originalHeight - 10;
    }
    obstacles.push(obstacle);
}

function RandomIntInRange (min, max) {
    return Math.round(Math.random() * (max - min) + min);
}

function Start () {
    // Reset game state
    isPlaying = true;
    obstacles = [];
    score = 0;
    gameSpeed = 3;
    gravity = 1;
    
    // Create Player
    player = new Player(25, GAME_HEIGHT - 50, 50, 50, '#535353');

    // Create Score and Highscore Text
    scoreText = new Text("Score: " + score, 25, 25, "left", "#535353", "20");
    highscore = localStorage.getItem('highscore') ? parseInt(localStorage.getItem('highscore')) : 0;
    highscoreText = new Text("Highscore: " + highscore, GAME_WIDTH - 25, 25, "right", "#535353", "20");
    
    requestAnimationFrame(Update);
}

let initialSpawnTimer = 200;
let spawnTimer = initialSpawnTimer;

function Update () {
    if (!isPlaying) return;

    requestAnimationFrame(Update);
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    spawnTimer--;
    if (spawnTimer <= 0) {
        SpawnObstacle();
        spawnTimer = initialSpawnTimer - (gameSpeed * 8);
        if (spawnTimer < 60) {
            spawnTimer = 60;
        }
    }

    // Spawn Enemies
    for (let i = 0; i < obstacles.length; i++) {
        let o = obstacles[i];

        if (o.x + o.w < 0) {
            obstacles.splice(i, 1);
        }

        // Collision Detection
        if (
            player.x < o.x + o.w &&
            player.x + player.w > o.x &&
            player.y < o.y + o.h &&
            player.y + player.h > o.y
        ) {
            isPlaying = false; // Game Over
            if(score > highscore) {
                highscore = score;
                localStorage.setItem('highscore', highscore);
            }
            // Show Game Over message
            ctx.font = "30px sans-serif";
            ctx.fillStyle = "#535353";
            ctx.textAlign = "center";
            ctx.fillText("Game Over! Press Space to Restart.", GAME_WIDTH / 2, GAME_HEIGHT / 2);
        }
        
        o.Update();
    }

    player.Animate();

    score++;
    scoreText.t = "Score: " + score;
    scoreText.Draw();
    
    highscoreText.t = "Highscore: " + highscore;
    highscoreText.Draw();

    gameSpeed += 0.003;
}

// Initial prompt to start the game
function showStartScreen() {
    ctx.font = "30px sans-serif";
    ctx.fillStyle = "#535353";
    ctx.textAlign = "center";
    ctx.fillText("Press Space to Start", GAME_WIDTH / 2, GAME_HEIGHT / 2);
}

// Listen for space key to start/restart the game
document.addEventListener('keydown', function(evt) {
    if (evt.code === 'Space' && !isPlaying) {
        Start();
    }
});

showStartScreen();
