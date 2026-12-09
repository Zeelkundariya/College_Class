const currentScore = document.querySelector('#currentScore');
const highScore = document.querySelector('#highScore');
const timer = document.querySelector('#timer');
const clickButton = document.querySelector('#clickButton');
const startButton = document.querySelector('#startButton');
const resetButton = document.querySelector('#resetButton');
const statusMessage = document.querySelector('#statusMessage');
const stopButton = document.querySelector('#stopButton');
const resumeButton = document.querySelector('#resumeButton');   
const flashMessage = document.querySelector('#flashMessage');
const cpsDisplay = document.querySelector('#cpsDisplay');
const cpsValue = document.querySelector('#cpsValue');
const confettiContainer = document.querySelector('#confettiContainer');

var current = 0;        
var high = 0;          
var time = 10;      
var timeId = null;      
var flag = false;
var count = 0;
var paused = false;
var playerName = ""; 
var buttonScale = 1; // Track current button scale
var cps = 0; // Clicks per second

function onWebsite() {
    loadData();
    displayContent();
    askPlayerName();
    updateCPSDisplay();
}

function loadData() {
    var temp = localStorage.getItem('highScore');
    if (temp !== null) {
        high = parseInt(temp);
    } else {
        high = 0;
    }
}

function askPlayerName() {
    if (!playerName) {
        playerName = prompt("Welcome! Please enter your name:");
        if (!playerName || playerName.trim() === "") {
            playerName = "Player";
        }
        localStorage.setItem('playerName', playerName);
    }
}

function displayContent() { 
    currentScore.textContent = current;
    highScore.textContent = high;
    timer.textContent = time;
    
    // Make current score red when it exceeds 20
    if (current > 20) {
        currentScore.classList.add('high-score');
    } else {
        currentScore.classList.remove('high-score');
    }
}

function updateCPSDisplay() {
    cpsValue.textContent = cps.toFixed(1);
    
    // Highlight CPS display for high performance
    if (cps > 5) {
        cpsDisplay.classList.add('high-cps');
    } else {
        cpsDisplay.classList.remove('high-cps');
    }
}

function calculateCPS() {
    // Calculate clicks per second (total clicks / 10 seconds)
    cps = current / 10;
    updateCPSDisplay();
    return cps;
}

function statusMsg(msg) {
    statusMessage.textContent = msg;
}

function showFlashMessage(text) {
    flashMessage.textContent = text;
    flashMessage.classList.add('show');
    
    // Remove the flash message after 1 second
    setTimeout(() => {
        flashMessage.classList.remove('show');
    }, 1000);
}

function createConfetti() {
    // Create confetti particles
    for (let i = 0; i < 100; i++) {
        const confetti = document.createElement('div');
        confetti.classList.add('confetti');
        
        // Random position and animation delay
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.animationDelay = Math.random() * 2 + 's';
        
        // Random size
        const size = Math.random() * 10 + 5;
        confetti.style.width = size + 'px';
        confetti.style.height = size + 'px';
        
        confettiContainer.appendChild(confetti);
        
        // Remove confetti after animation
        setTimeout(() => {
            confetti.remove();
        }, 3000);
    }
}

function celebrateHighScore() {
    // Change background to gold
    document.body.classList.add('high-score-celebration');
    
    // Create confetti effect
    createConfetti();
    
    // Reset background after 1 second
    setTimeout(() => {
        document.body.classList.remove('high-score-celebration');
    }, 1000);
}

function growButton() {
    // Increase button scale by 10% (max 2x size)
    if (buttonScale < 2) {
        buttonScale = Math.min(buttonScale + 0.1, 2);
        clickButton.style.setProperty('--button-scale', buttonScale);
        clickButton.style.transform = `scale(${buttonScale})`;
    }
}

function resetButtonSize() {
    buttonScale = 1;
    clickButton.style.setProperty('--button-scale', 1);
    clickButton.style.transform = 'scale(1)';
}

function stopGame() {
    if (flag && timeId !== null) {
        clearInterval(timeId);
        timeId = null;
        flag = false;
        paused = true;
        startButton.disabled = false;
        clickButton.disabled = true;
        statusMsg("⏸️ Game paused. Click 'Resume' to continue!");
    }
}

function resumeGame() {
    if (!paused) {
        statusMsg("⚠️ Game is not paused. Start or pause it first!");
        return;
    }
    flag = true;
    paused = false;
    clickButton.disabled = false;
    statusMsg("▶️ Game resumed! Keep clicking!");
    timeId = setInterval(function () {
        time--;
        if (time <= 0) {
            endGame();
        }
        displayContent();
    }, 1000);
}

function endGame() {
    clearInterval(timeId);
    flag = false;
    clickButton.disabled = true;
    startButton.disabled = false;
    
    // Change Start button to "Play Again"
    startButton.textContent = "Play Again";
    startButton.classList.add('play-again');
    
    // Calculate and display CPS
    const finalCPS = calculateCPS();
    
    if (current > high) {
        high = current;
        localStorage.setItem('highScore', current);
        highScore.textContent = current;
        
        // Celebrate new high score with confetti and gold background
        celebrateHighScore();
        
        statusMsg(`🎉 Congratulations ${playerName}! You have the highest score! You clicked ${finalCPS.toFixed(1)} times per second! 🚀`);
    }
    else { 
        statusMsg(`🏁 Game Over! Your score: ${current}. You clicked ${finalCPS.toFixed(1)} times per second! Better luck next time 😊`);
    }
    
    current = 0;
    displayContent(); // Reset the score color
    resetButtonSize(); // Reset button size when game ends
}

function startGame() { 
    clickButton.disabled = false;
    flag = true;
    time = 10;
    current = 0; // Reset current score
    cps = 0; // Reset CPS
    updateCPSDisplay();
    displayContent();
    paused = false;
    startButton.disabled = true;
    
    // Reset button text and style when starting new game
    startButton.textContent = "Game in Progress...";
    startButton.classList.remove('play-again');
    
    statusMsg(`🎯 ${playerName}, hurry up! The game has started 🎉`);
    
    // Reset button size when starting new game
    resetButtonSize();
    
    // Show "Click Me!" flash message
    showFlashMessage("Click Me!");
    
    timeId = setInterval(function () {
        time--;  
        if (time <= 0) {
            endGame();
        }
        displayContent();
    }, 1000);
}

function userClick() {
    if (flag) {
        current++;
        displayContent();
        
        // Grow the button on each click
        growButton();
    }
}

function resetHighScore() {
    clearInterval(timeId);
    timeId = null;
    flag = false;
    paused = false;
    localStorage.removeItem('highScore');
    high = 0;
    current = 0;
    time = 10;
    cps = 0;
    clickButton.disabled = true;
    startButton.disabled = false;
    
    // Reset button text and style
    startButton.textContent = "Start Game";
    startButton.classList.remove('play-again');
    
    displayContent();
    updateCPSDisplay();
    resetButtonSize(); // Reset button size when resetting
    statusMsg("High Score has been reset to 0 🔄 Good to go to start a new game");
}

onWebsite();

startButton.addEventListener('click', startGame);
clickButton.addEventListener('click', userClick);
resetButton.addEventListener('click', resetHighScore);
stopButton.addEventListener('click', stopGame); 
resumeButton.addEventListener('click', resumeGame);