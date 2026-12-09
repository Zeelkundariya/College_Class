const card = document.querySelector(".card");
const enterCounter = document.getElementById("enterCounter");
const leaveCounter = document.getElementById("leaveCounter");
const saveBtn = document.querySelector(".saveBtn");   

let enterCount = 0;
let leaveCount = 0;

function getRandomColor() {
  const r = Math.floor(Math.random() * 256);
  const g = Math.floor(Math.random() * 256);
  const b = Math.floor(Math.random() * 256);  
  return `rgb(${r}, ${g}, ${b})`; // <-- fixed
}

card.addEventListener("mouseenter", () => {
  enterCount++;
  enterCounter.textContent = "IN: " + enterCount;
  card.style.backgroundColor = getRandomColor();
});

card.addEventListener("mouseleave", () => {
  leaveCount++;
  leaveCounter.textContent = "OUT: " + leaveCount;
  card.style.backgroundColor = getRandomColor();
});

saveBtn.addEventListener("click", () => {
  localStorage.setItem("enter", enterCount);
  localStorage.setItem("leave", leaveCount);

  alert("Game Saved!");
});



document.addEventListener("DOMContentLoaded", ()=>{
    document.querySelector("p").textContent = "hello";
});

window.addEventListener("load", ()=>{
    document.querySelector("p").textContent = "hello";
    document.querySelector("p").style.color = "red";
})