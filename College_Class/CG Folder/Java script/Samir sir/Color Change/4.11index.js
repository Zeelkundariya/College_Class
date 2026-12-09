const colorDisplay = document.querySelector('#colorDisplay');
const messageDisplay = document.querySelector('#message');
const currentStreakDisplay = document.querySelector('#currentStreak');
const bestStreakDisplay = document.querySelector('#bestStreak');
const livesDisplay = document.querySelector('#livesDisplay'); // NEW: Lives display element

const colorBoxes = document.querySelectorAll('.color-box');
const newRoundBtn = document.querySelector('#newRoundBtn');
const easyBtn = document.querySelector('#easyBtn');
const hardBtn = document.querySelector('#hardBtn');
const resetStreakBtn = document.querySelector('#resetStreakBtn');

// variables
var currentStreak = 0;
var bestStreak = 0;
var pickCorrectColor = 0;
var color = [];
var num = 6; // number of boxes (default hard mode)
var lives = 3; // NEW: Starting number of lives
const MAX_LIVES = 3; // NEW: Constant for max lives

function webLoad() {
    onLoad();
    setGame();
    displayContent();
}

function onLoad() {
    // fetch previous best streak from localStorage
    var temp = localStorage.getItem('highBestStreak');
    if (temp != null) {
        bestStreak = parseInt(temp, 10);
    } else {
        bestStreak = 0;
    }
}

function displayContent() {
    currentStreakDisplay.textContent = currentStreak;
    bestStreakDisplay.textContent = bestStreak;
    livesDisplay.textContent = lives; // NEW: Update lives display
}

function colorGenerate() {
    var a = Math.floor(Math.random() * 256);
    var b = Math.floor(Math.random() * 256);
    var c = Math.floor(Math.random() * 256);
    // ✅ fixed template literal
    return `rgb(${a}, ${b}, ${c})`;
}

// generate an array of random colors
function generateColors(num) {
    var arr = [];
    for (var i = 0; i < num; i++) {
        arr.push(colorGenerate());
    }
    return arr;
}

// pick a random color from the array
function pickGenerate() {
    const index = Math.floor(Math.random() * color.length);
    return color[index];
}

// setup game
function setGame() {
    color = generateColors(num);
    pickCorrectColor = pickGenerate();
    colorDisplay.textContent = pickCorrectColor;
    colorDisplay.style.backgroundColor = '';
    
    // Reset lives only on NEW ROUND button press, mode switch, or reset
    lives = MAX_LIVES; 
    displayContent();

    for (var i = 0; i < colorBoxes.length; i++) {
        if (color[i]) {
            colorBoxes[i].style.display = 'block';
            colorBoxes[i].style.backgroundColor = color[i];
            colorBoxes[i].style.pointerEvents = "auto";
        } else {
            colorBoxes[i].style.display = 'none';
            colorBoxes[i].style.pointerEvents = "none";
        }
    }
    messageDisplay.textContent = '';
}

function reset() {
    currentStreak = 0;
    bestStreak = 0;
    localStorage.removeItem('highBestStreak');
    messageDisplay.textContent = 'You reset your Best Streak!';
    lives = MAX_LIVES;
    displayContent();
    setGame();
}

function newRound() {
    if (currentStreak > bestStreak) {
        bestStreak = currentStreak;
        localStorage.setItem('highBestStreak', bestStreak);
    }
    lives = MAX_LIVES; 
    setGame();
    messageDisplay.textContent = 'New Round Started!';
    displayContent();
}

function winGuess(event) {
    var tempBox = event.target;
    
    if (lives <= 0 || messageDisplay.textContent === 'You WON!') {
        messageDisplay.textContent = "Start a New Round!";
        return; 
    }

    const clickedColor = window.getComputedStyle(tempBox).backgroundColor;

    if (pickCorrectColor === clickedColor) {
        messageDisplay.textContent = 'You WON!';
        currentStreak++;
        displayContent();

        colorBoxes.forEach((box) => {
            if (box.style.display !== 'none') {
                box.style.backgroundColor = pickCorrectColor;
                box.style.pointerEvents = "none";
            }
        });
        colorDisplay.style.backgroundColor = pickCorrectColor;

    } else {
        lives--;
        displayContent();

        if (lives > 0) {
            // ✅ fixed message formatting
            messageDisplay.textContent = `Try Again! (${lives} lives left)`;
            tempBox.style.backgroundColor = '#808080';
            tempBox.style.pointerEvents = "none";

        } else {
            messageDisplay.textContent = 'GAME OVER! You lost all lives.';
            currentStreak = 0;
            displayContent();

            colorBoxes.forEach((box) => {
                if (box.style.display !== 'none') {
                    box.style.backgroundColor = pickCorrectColor;
                    box.style.pointerEvents = "none";
                }
            });
            colorDisplay.style.backgroundColor = pickCorrectColor;
        }
    }
}

colorBoxes.forEach((box) => {
    box.addEventListener('click', winGuess);
});

resetStreakBtn.addEventListener('click', reset);
newRoundBtn.addEventListener('click', newRound);

easyBtn.addEventListener('click', function() {
    num = 3;
    messageDisplay.textContent = 'Easy Mode';
    setGame();
});

hardBtn.addEventListener('click', function() {
    num = 6;
    messageDisplay.textContent = 'Hard Mode';
    setGame();
});

webLoad();



















