var btn = document.querySelector('.btn');
var card = document.querySelector('.card');



function loadData(){
    fetch('https://imdb232.p.rapidapi.com/api/news/get-by-category?limit=25&category=CELEBRITY&rapidapi-key=8dc25864e1msh91331654e5a60c7p1818d9jsn5ac52c6f3ee2')
    .then((response) => response.json())
    .then((data1)=>{
        console.log(data1.data.news.edges);
        for (var i=0;i<25;i++){
            var para = document.createElement("p");
            para.textContent = data1.data.news.edges[i].node.text.plainText;
            para.style.color = "red";


            var anchor = document.createElement("a");
            anchor.setAttribute("href", data1.data.news.edges[i].node.source.homepage.url);
            anchor.textContent = "Click the link";

            card.appendChild(para);
            card.appendChild(anchor);
        }
    })
}

btn.addEventListener("click" , loadData);



