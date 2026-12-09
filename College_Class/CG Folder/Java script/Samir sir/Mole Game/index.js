// DOM Elements
const scoreDisplay = document.querySelector('#score');
const timeLeftDisplay = document.querySelector('#timeLeft');
const maxScoreDisplay = document.querySelector('#maxScore');
const startBtn = document.querySelector('#startBtn');
const holes = document.querySelectorAll('.hole');
const moles = document.querySelectorAll('.mole');

// Variables
let score = 0;
let time = 30;
let bestScore = 0;
let gameId = null;
let moleTimeout = null; // Unused but kept
let gameActive = false;

// Load data when page loads
function webLoad() {
  // ✅ Corrected key to 'highScoreGame' (was 'heighScoreGame' in endGame)
  const savedScore = localStorage.getItem('highScoreGame');
  bestScore = savedScore ? parseInt(savedScore) : 0;
  displayContent();
}
window.addEventListener('load', webLoad);

// Update score/time display
function displayContent() {
  scoreDisplay.textContent = score;
  timeLeftDisplay.textContent = time;
  maxScoreDisplay.textContent = bestScore;
}

// Generate random hole
function randomHole() {
  const index = Math.floor(Math.random() * holes.length);
  return holes[index];
}

// Generate random time
function randomTime(min, max) {
  return Math.floor(Math.random() * (max - min) + min);
}

// Pop up moles
function popImageGame() {
  if (!gameActive) return;

  const hole = randomHole();
  const mole = hole.querySelector('.mole');
  const timeVisible = randomTime(500, 1000);

  // Clear any existing mole timeout to ensure only one is scheduled at a time
  clearTimeout(moleTimeout);
  
  mole.classList.add('up');

  // Remove after random time
  moleTimeout = setTimeout(() => {
    mole.classList.remove('up');
    if (gameActive) popImageGame(); // keep repeating
  }, timeVisible);
}

// ✅ Refined endGame implementation for clarity and error fixing
function endGame() {
  clearInterval(gameId); // Stop the timer
  gameActive = false;
  startBtn.disabled = false;
  
  // ✅ Use the correct key and object: localStorage.setItem, not localStoreg.setItem
  // ✅ Corrected string interpolation syntax (backticks)
  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem('highScoreGame', bestScore); // Correct key
    alert(`Congratulations! Your score of ${score} is a new high score!`);
  } else {
    alert(`Time's up! Your score is: ${score}`);
  }
  displayContent();
}

// Start Game
function startGame() {
  // Clear any residual mole pop-up activity
  clearTimeout(moleTimeout); 
  
  startBtn.disabled = true;
  gameActive = true;
  score = 0;
  time = 30;
  displayContent();

  popImageGame(); // start moles

  gameId = setInterval(() => {
    time--;
    timeLeftDisplay.textContent = time;

    if (time <= 0) {
      endGame(); // ✅ Call the dedicated endGame function
    }
  }, 1000);
}

// Whack mole to score
// Moles already have 'click' listeners for scoring, so we keep this one.
moles.forEach(mole => {
  mole.addEventListener('click', () => {
    if (!gameActive || !mole.classList.contains('up')) return;
    score++;
    mole.classList.remove('up');
    // Clear the current mole timeout so the next mole appears immediately
    clearTimeout(moleTimeout); 
    popImageGame(); 
    displayContent();
  });
});

// Button listener
startBtn.addEventListener('click', startGame);

// ✅ Removed the duplicate and incorrect event listener loop
// moles.forEach((box)=>{
//     box.addEventListener('click',bonk); // 'bonk' function is not defined and this duplicates the scoring logic
// })