var empty = document.querySelector(".empty");
var clickBtn = document.querySelector(".clickBtn");
var id;

function randomColor() {
    var red = Math.floor(Math.random() * 256);
    var green = Math.floor(Math.random() * 256);
    var blue = Math.floor(Math.random() * 256);
    return `rgb(${red}, ${green}, ${blue})`;
}

clickBtn.addEventListener("click" , ()=>{
    clickBtn.disabled = true;
    fetch("https://api.chucknorris.io/jokes/random")
    .then((response => response.json()))
    .then((data)=>{
        var img = document.createElement('img');
        img.setAttribute("src" , data.icon_url);
        empty.appendChild(img);
        var p1 = document.createElement('p');
        p1.textContent = data.value;
        empty.appendChild(p1);
    })
    setTimeout(()=>{
        document.body.style.backgroundColor = randomColor(); 
        clickBtn.disabled = false
    },4000)
})