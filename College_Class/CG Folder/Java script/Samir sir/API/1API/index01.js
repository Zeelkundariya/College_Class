var btn = document.querySelector(".btn");
var para = document.querySelector('p');
var container = document.querySelector(".card");

function createCard(data){
    console.log(data);
    var div = document.createElement('div');

var img = document.createElement('img');
img.setAttribute("src", "https://www.themealdb.com/images/category/beef.png")

var p1 = document.createElement('p');
p1.textContent = `id: ${data.meals}`;

var p2 = document.createElement('p');
p2.textContent = `meal: ${data.strMeal}`;

var p3 = document.createElement('p');
p3.textContent = `description: ${data.strInstructions}`;

var p4 = document.createElement('p');
p4.textContent = `description: ${data.strArea}`;

var p5 = document.createElement('p');
p5.textContent = `description: ${data.strCategory}`;



div.appendChild(img);
div.appendChild(p1);
div.appendChild(p2);    
div.appendChild(p3);
div.appendChild(p4);
div.appendChild(p5);


container.appendChild(div);
console.log(div);
}

function loadApi(){
    fetch("https://www.themealdb.com/api/json/v1/1/search.php?f=a")
.then((response) => response.json())
.then((data) => { 
    for (let i = 0; i <= 23; i++){
createCard(data.meals[i])
}
})
}
btn.addEventListener("click",loadApi);

