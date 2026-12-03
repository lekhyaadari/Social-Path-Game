// Lyrics
let lyricStages = [

    {
        lyric: "Gave up my...",
        bad: "youth",
        good: "future"
    },

    {
        lyric: "I just want to...",
        bad: "give up",
        good: "rise up stronger"
    },

    {
        lyric: "Where am I right now?",
        bad: "never ending night",
        good: "waiting for tomorrow"
    },

    {
        lyric: "We're heading towards a moment that will never happen again",
        bad: "look at it lightly",
        good: "withstand temptations"
    },

    {
        lyric: "I know it's gon' be lonely",
        bad: "cold eyes keep looking down",
        good: "embrace new surroundings"
    },

    {
        lyric: "I'm still in the crowd",
        bad: "alien of the town",
        good: "wake up the demon"
    },

    {
        lyric: "You only get to live one life",
        bad: "listen to the voices",
        good: "take that chance no matter what"
    },

    {
        lyric: "This path was meant to be...",
        bad: "My regret",
        good: "My dream"
    },
    

    {
        lyric: "Passion always burns...",
        bad: "let it die",
        good: "eternally"
    },

    {
        lyric: "No regrets",
        bad: "I should stop",
        good: "I love this feeling"
    },

    {
        lyric: "No way back to the past",
        bad: "let them get in front",
        good: "step ahead"
    },

    {
        lyric: "The broken map connections are pushed out",
        bad: "alone in a rugged place",
        good: "run on top like before"
    },

    {
        lyric: "Down on this road...",
        bad: "turn back",
        good: "take the social path"
    }

];

let currentStage = 0;
let stageComplete = false;

// Game states
let gameStarted = false;
let gameFinished = false;

// Title image
let titleImg;

// Lyric fade transition
let lyricAlpha = 255;
let lyricFading = false;
let fadeDirection = 1;

const numberOfGoodChoices = 2;
const numberOfBadChoices = 6;

// Background
let bgImg1;
let yOffset = 0;
const scrollSpeed = 0.5;

// Demon
let demonPacman;
const demonStageIndex = 5;
let goodChoiceEaten = false;
let demonX = 0;
let demonY = 0;
let demonVisible = false;
let demonStartTime = 0;
const demonDuration = 1000;

// Text statements
let texts = [];

// Good and bad statements
let goodChoices = [
  "this path is my dream",
  "this is my passion",
  "shake off bad thoughts",
  "I will keep going",
  "I believe in myself",
  "my future is bright"
];

let badChoices = [
  "give in to the thoughts",
  "this path will be your regret",
  "you are not good enough",
  "you should give up",
  "you are not capable",
  "nothing will work out",
  "stay lonely",
  "tomorrow won't come",
  "the work is not worth it",
  "don't give up on your youth"
];

// Meters
let youth = 0;
let future = 100;

// Timing
let lastSpawnTime = 0;
const spawnInterval = 500;
const textLifetime = 1800;

// Choice spawning
let choicesToSpawn = [];
let spawnIndex = 0;
let stageStarted = false;

// Setup
async function setup() {
    createCanvas(800, 600);

    bgImg1 = await loadImage("assets/bgImg1.png");
    demonPacman = await loadImage("assets/demonPacman.gif");
    titleImg = await loadImage("assets/title.png");

    textAlign(CENTER, CENTER);
    textSize(16);
}

// Draw
function draw() {
    background(220);

    // INTRO
    if (!gameStarted) {
        drawIntro();
        return;
    }

    // OUTRO
    if (gameFinished) {
        drawOutro();
        return;
    }

    drawBackground();
    drawCurrentLyric();
    spawnText();
    updateTexts();
    drawDemon();
    // loadDemon();
    drawMeters();
}

// Background
function drawBackground() {

    let imgWidth = width;
    let imgHeight = (bgImg1.height / bgImg1.width) * width;

    image(bgImg1, 0, -yOffset, imgWidth, imgHeight);

    // Only scroll while the game is active
    if (gameStarted && !gameFinished) {
        yOffset += scrollSpeed;
    }

    if (yOffset >= imgHeight - height) {
        yOffset = 0;
    }
}

// Draw Intro
function drawIntro() {

    // Static background
    let imgWidth = width;
    let imgHeight = (bgImg1.height / bgImg1.width) * width;

    image(bgImg1, 0, 0, imgWidth, imgHeight);

    // Dark overlay
    fill(0, 0, 0, 100);
    rect(0, 0, width, height);

    // Title image
    imageMode(CENTER);

    image(
        titleImg,
        width / 2,
        height / 2 - 60,
        710,
        114
    );

    imageMode(CORNER);

    // Start button
    push();

    textAlign(CENTER, CENTER);
    textFont("Rajdhani");
    textSize(28);

    fill(255);

    text(
        "START",
        width / 2,
        height / 2 + 50
    );

    pop();
}

// Draw Outro
function drawOutro() {

    // Keep the background completely still
    let imgWidth = width;
    let imgHeight = (bgImg1.height / bgImg1.width) * width;

    image(bgImg1, 0, -yOffset, imgWidth, imgHeight);

    // Dark overlay
    fill(0, 0, 0, 130);
    rect(0, 0, width, height);

    push();

    textAlign(CENTER, CENTER);

    textFont("Rajdhani");

    textSize(42);

    fill(255);

    stroke(0);
    strokeWeight(3);

    text(
        "YOU'VE REACHED THE END",
        width / 2,
        height / 2 - 30
    );

    // Future > 50%
    if (future > 50) {

        textSize(24);

        noStroke();

        text(
            "gave up your youth",
            width / 2,
            height / 2 + 30
        );
    }

    pop();
}

//Reload Gif
async function loadDemon() {
    demonPacman = await loadImage("assets/demonPacman.gif");
}

// Text Logic
function spawnText() {
    if (stageComplete) {
        return;
    }

    if (currentStage >= lyricStages.length) {
        return;
    }

    if (!stageStarted) {
        let stage = lyricStages[currentStage];
        choicesToSpawn = [];

        if (!goodChoiceEaten) {
            choicesToSpawn.push({
                statement: stage.good,
                isGood: true,
                isBad: false
            });
        }

        choicesToSpawn.push({
                statement: stage.bad,
                isGood: true,
                isBad: true
            });

        for (let i = 0; i < numberOfBadChoices; i++) {
            choicesToSpawn.push({
                statement: random(badChoices),
                isGood: false,
                isBad: true
            });
        }

        choicesToSpawn = shuffle(choicesToSpawn);
        spawnIndex = 0;
        lastSpawnTime = millis();
        stageStarted = true;
    }

    if (
        spawnIndex < choicesToSpawn.length &&
        millis() - lastSpawnTime >= spawnInterval
    ) {
        let choice = choicesToSpawn[spawnIndex];
        texts.push({
            statement: choice.statement,
            x: random(70, width - 70),
            y: random(150, height - 60),
            isGood: choice.isGood,
            isBad: choice.isBad,
            clicked: false,
            spawnTime: millis(),
            size: random(16, 22),
            shakeAmount: 0,
            moveAmount: random(0.5, 2),
            blocked: false
        });
        spawnIndex++;
        lastSpawnTime = millis();
    }

    if (
        spawnIndex >= choicesToSpawn.length &&
        texts.length === 0
    ) {
        stageStarted = false;
    }
}

// Update
function updateTexts() {
    for (let i = texts.length - 1; i >= 0; i--) {
        let t = texts[i];

        if (
            !t.clicked &&
            millis() - t.spawnTime > textLifetime
        ) {
            texts.splice(i, 1);
            continue;
        }

        drawText(t);
    }
}

// Text Display
function drawText(t) {
    push();
    let displayX = t.x;
    let displayY = t.y;
    let currentSize = t.size;

    if (t.isGood && !t.clicked && !t.isBad) {
        let distanceFromMouse = dist(
            mouseX,
            mouseY,
            t.x,
            t.y
        );

        if (distanceFromMouse < 150) {
            let intensity = map(
                distanceFromMouse,
                150,
                0,
                5,
                40
            );
            displayX += random(-intensity, intensity);
            displayY += random(-intensity, intensity);
            currentSize = 20 + sin(frameCount * 0.6) * 8;
        }
    }

    textSize(currentSize);

    if (t.isGood && !t.isBad) {
        fill(100, 200, 150);
    } else if (t.isGood && t.isBad) {
        fill(100, 200, 150);
    } else {
        fill(200, 200, 200);
    }

    if (t.clicked) {
        stroke(255);
        strokeWeight(2);
    } else {
        noStroke();
    }

    text(t.statement, displayX, displayY);
    pop();
}

// Demon GIF Display
function drawDemon() {

    if (!demonVisible) {
        return;
    }

    // Hide the demon after its eating animation
    if (millis() - demonStartTime >= demonDuration) {

        demonVisible = false;

        return;
    }

    push();

    imageMode(CENTER);

    image(
        demonPacman,
        demonX,
        demonY,
        100,
        100
    );

    pop();

}

// Lyric Display
function drawCurrentLyric() {
    if (currentStage >= lyricStages.length) {
        return;
    }

    let stage = lyricStages[currentStage];
    push();
    textAlign(CENTER, CENTER);
    textFont("Rajdhani");
    textSize(28);
    fill(255, lyricAlpha);
    stroke(0, lyricAlpha);
    strokeWeight(3);
    text(
        stage.lyric,
        width / 2,
        height / 2
    );
    pop();

    if (lyricFading) {
        lyricAlpha += fadeDirection * 8;

        if (fadeDirection === -1 && lyricAlpha <= 0) {
            lyricAlpha = 0;
            fadeDirection = 1;
        }

        if (fadeDirection === 1 && lyricAlpha >= 255) {
            lyricAlpha = 255;
            lyricFading = false;
        }
    }
}

// Meters
function drawMeters() {
    push();

    fill(50);
    rect(20, 20, 300, 25);

    // Youth 
    fill(200, 50, 50);
    rect(20, 20, 300 * (youth / 100), 25);

    fill(50);
    rect(480, 20, 300, 25);

    // Future 
    fill(50, 200, 100);
    rect(480, 20, 300 * (future / 100), 25);

    fill(255);
    textSize(14);

    textAlign(LEFT, CENTER);
    text("Youth: " + youth + "%", 30, 32);
    textAlign(RIGHT, CENTER);
    text("Future: " + future + "%", 770, 32);

    pop();
}

// Mouse Pressed
function mousePressed(event) {
    if (!gameStarted) {
        if (
            mouseX > width / 2 - 100 &&
            mouseX < width / 2 + 100 &&
            mouseY > height / 2 + 20 &&
            mouseY < height / 2 + 80
        ) {
            gameStarted = true;
            yOffset = 0;
            currentStage = 0;
            stageStarted = false;
            texts = [];
            choicesToSpawn = [];
            spawnIndex = 0;
            console.log("Game started!");
        }
        return;
    }

    if (gameFinished) {
        return;
    }
    
    for (let i = texts.length - 1; i >= 0; i--) {
        let t = texts[i];

        if (t.clicked) {
            continue;
        }

        let currentX = t.x;
        let currentY = t.y;
        let currentSize = t.size;

        if (t.isGood) {
            let distanceFromMouse = dist(
                mouseX,
                mouseY,
                t.x,
                t.y
            );

            if (distanceFromMouse < 150) {
                currentX += random(-10, 10);
                currentY += random(-10, 10);
                currentSize = 20 + sin(frameCount * 0.2) * 5;
            }
        }

        textSize(currentSize);
        let textW = textWidth(t.statement);
        let textH = currentSize;

        if (
            mouseX > currentX - textW / 2 &&
            mouseX < currentX + textW / 2 &&
            mouseY > currentY - textH / 2 &&
            mouseY < currentY + textH / 2
        ) {
            t.clicked = true;
            if (t.isGood && !t.isBad) {
                if (currentStage >= demonStageIndex) {
                    goodChoiceEaten = true;
                    demonX = t.x;
                    demonY = t.y;
                    demonStartTime = millis();
                    demonVisible = true;
                    texts.splice(i, 1);
                    choicesToSpawn = choicesToSpawn.filter(
                        choice => !choice.isGood
                    );
                    return;
                } else {
                    youth == 10;
                    future += 10;
                    youth = constrain(youth, 0, 100);
                    future = constrain(future, 0, 100);
                }
            } else {
                youth += 10;
                future -= 10;
                youth = constrain(youth, 0, 100);
                future = constrain(future, 0, 100);
            }
            currentStage++;
            if (currentStage >= lyricStages.length) {
                gameFinished = true;
                texts = [];
                choicesToSpawn = [];
                stageStarted = false;
                demonVisible = false;
            } else {
                lyricAlpha = 0;
                lyricFading = true;
                fadeDirection = 1;
            }
            goodChoiceEaten = false;
            texts = [];
            choicesToSpawn = [];
            spawnIndex = 0;
            stageStarted = false;
            stageComplete = false;
        }
    }
}