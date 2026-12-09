// DOM Elements
const textDisplay = document.querySelector('#textDisplay');
const typingArea = document.querySelector('#typingArea');
const timerDisplay = document.querySelector('#timer');
const wpmDisplay = document.querySelector('#wpm');
const accuracyDisplay = document.querySelector('#accuracy');
const bestWPMDisplay = document.querySelector('#bestWPM');
const startBtn = document.querySelector('#startBtn');
const resetBtn = document.querySelector('#resetBtn');
// Test texts
const testTexts = [

"The quick brown fox jumps over the lazy dog. Practice makes perfect when learning to type faster.",
"Technology has revolutionized the way we communicate and work in the modern digital era.",
"Typing speed is an essential skill for anyone working with computers in today's workplace."
];
// Game state
let currentText = '';
let timeLeft = 60;
let timerInterval = null;
let startTime = null;
let isTestActive = false;
let bestWPM = 0;

function onLoad(){
    var temp = sessionStorage.getItem('getHighwpm');
    if(temp != null){
        bestWPM = parseInt(temp);
    }
    else{

        bestWPM = 0;
    }
}

function displayContent(){
    timerDisplay.textContent = timeLeft;
    bestWPMDisplay.textContent = bestWPM;
}

function webLoad(){


onLoad();
displayContent();
}

function endGame(){
    clearInterval(timerInterval);
    timeLeft = 60;
    startBtn.disabled = true;
    displayContent();
}

function startGame(){
    timeLeft= 60;
    startBtn.disabled = true;

    currentText = testTexts[Math.floor(Math.random()*testTexts.length)];
    textDisplay.textContent = currentText;


    typingArea.disabled = false;
    typingArea.value = "";
    typingArea.setAttribute('placeholder','Now the input is enabled, use it to write something...');


    timerInterval = setInterval(function(){
        timeLeft--;
        if(timeLeft <= 0){
            // clearInterval(timerInterval);
            endGame();
        }
        displayContent();//so that it shows the decreasing time as in 30  29  28...
    },1000);
}


function updateStatus(){
    const minute = Math.floor((Date.now()-startTime)/1000/60);
    const word = typed.trim().split(/\s+/).filter(w => w.length > 0);
    console.log(word);
    const wpm = minute > 0 ?  Math.floor(word.length / minute): 0;
    wpmDisplay.textContent = wpm;
}



function highlight(){
    var typed = typingArea.value;
    var highText = '';
for (let i = 0; i < currentText.length; i++)
     {
        if (i < typedText.length)
             {
            if (typedText[i] === currentText[i])
                 {
                highText += `<span class="correct">${currentText[i]}</span>`;
            } 
            else
                {
                highText += `<span class="incorrect">${currentText[i]}</span>`;
            }
        } 
        else if (i === typedText.length)
             {
            highText += `<span class="current">${currentText[i]}</span>`;
        }  
        else
             {
            highText += currentText[i];
        }
    }
    
    textDisplay.innerHTML = highText;
}


function typeControl(){
    if(startTime == null){
        startTime = Date.now();
    }
    console.log(startTime);
}

startBtn.addEventListener('click',startGame);

typingArea.addEventListener('input',typeControl);