var para = document.querySelector("p");
var clickBtn = document.querySelector(".clickBtn");
var stopBtn = document.querySelector(".stopBtn");
var id;

function randomColor() {
    var red = Math.floor(Math.random() * 256);
    var green = Math.floor(Math.random() * 256);
    var blue = Math.floor(Math.random() * 256);
    return `rgb(${red}, ${green}, ${blue})`;
}

clickBtn.addEventListener("click", () => {
    id = setInterval(() => {
        para.style.fontSize = "20px";
        para.style.color = randomColor();
    }, 1000);
})
stopBtn.addEventListener("click" , ()=>{
    clearInterval(id);
    para.style.color = "black";
    para.textContent += " User Clicked on end Button"
})
