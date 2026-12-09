var btn = document.querySelector(".btn");
var para = document.querySelector('p');
var container = document.querySelector(".card");
var input = document.querySelector('#inputcharacter')

function createCard(data){
    console.log(data);
    var div = document.createElement('div');
    div.style.alignItems = "center"
    div.style.border = "1px solid black"
    div.style.borderRadius = "2vw"
    div.style.padding = "2.5vw"
    div.style.width = "25vw"

var img = document.createElement('img');
img.setAttribute("src", data.strMealThumb)
img.style.width = "250px"

var p1 = document.createElement('p');
p1.textContent = `id: ${data.idMeal}`;

var p2 = document.createElement('p');
p2.textContent = `meal: ${data.strMeal}`;

var p3 = document.createElement('p');
p3.textContent = `Instruction: ${data.strInstructions}`;

var p4 = document.createElement('p');
p4.textContent = `Area: ${data.strArea}`;

var p5 = document.createElement('p');
p5.textContent = `category: ${data.strCategory}`;

div.appendChild(img);
div.appendChild(p1);
div.appendChild(p2);
div.appendChild(p3);
div.appendChild(p4);
div.appendChild(p5);

container.appendChild(div);
// container.style.border = "1px solid black"
container.style.display = "flex"
container.style.flexWrap = "wrap"
container.style.gap = "2vw"
container.style.justifyContent = "center"
console.log(div);
}

function loadApi(){
    fetch("https://themealdb.com/api/json/v1/1/search.php?f=" + input.value)
.then((response) => response.json())
.then((data) => { 
    for (let i = 0; i <= 23; i++){
createCard(data.meals[i])
}
})
}
btn.addEventListener("click",loadApi);

