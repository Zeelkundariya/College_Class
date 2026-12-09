const boxes= document.querySelectorAll(".box");

let player =true; 

const winner = [
[0, 1, 2, 3, 4, 5],
  [6, 7, 8, 9, 10, 11],
  [12, 13, 14, 15, 16, 17],
  [18, 19, 20, 21, 22, 23],
  [24, 25, 26, 27, 28, 29],
  [30, 31, 32, 33, 34, 35],
  [0, 6, 12, 18, 24, 30],
  [1, 7, 13, 19, 25, 31],
  [2, 8, 14, 20, 26, 32],
  [3, 9, 15, 21, 27, 33],
  [4, 10, 16, 22, 28, 34],
  [5, 11, 17, 23, 29, 35],
  [0, 7, 14, 21, 28, 35],
  [5, 10, 15, 20, 25, 30]
];

function checkWinner(){
    for(let data of winner){
        const btn1 = boxes[data[0]].innerHTML;
        const btn2 = boxes[data[1]].innerHTML;
        const btn3 = boxes[data[2]].innerHTML;
        const btn4 = boxes[data[3]].innerHTML;
        const btn5 = boxes[data[4]].innerHTML;
        const btn6 = boxes[data[5]].innerHTML;
        
                
if (btn1 != "" && btn2 != "" && btn3 != "" && btn4 != "" && btn5 != "" && btn6 != "") {
    if (btn1 === btn2 && btn2 === btn3 && btn3 === btn4 && btn4 === btn5 && btn5 === btn6 ) {
        const winnerSymbol = btn1;
        const loserSymbol = winnerSymbol === "X" ? "O" : "X";
        console.log("The winner is " + winnerSymbol);
        console.log("The loser is " + loserSymbol);

        for (let box of boxes) {
            box.disabled = true;
        }
      }
     }
    }
};

boxes.forEach((box)=>{
    
    box.addEventListener("click",()=>{
        
        if(player){
            box.innerHTML = "O";
             player=false;
            //  box.style.color="blue";
            //  box.style.fontSize="60px";
            //  box.style.textShadow = "4px 4px  18px blue"
        }
        else{
            box.innerHTML = "X";
            player=true;
            // box.style.color="red";
            // box.style.fontSize="60px";
            //  box.style.textShadow = "4px 4px  18px red"

        }
        box.disabled =true;
        checkWinner();
    });
});

function resetBoard() {
    boxes.forEach((box) => {
        box.textContent = "";
        box.disabled = false;
        box.style.backgroundColor = "";
        box.style.color = "";
        box.style.fontSize = "";
    });
    player = true;
}

const newGameBtn = document.getElementById("newGame");
const resetBtn = document.getElementById("resetGame");

newGameBtn.addEventListener("click", () => {
    resetBoard();
    console.log("New game started!");
});

resetBtn.addEventListener("click", () => {
    resetBoard();
    console.log("Board reset.");
});