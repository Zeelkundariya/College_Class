var btn = document.querySelector('.btn');
var card = document.querySelector('.card');
var word = document.querySelector('#inputcharacter');


function loadData() {
    fetch('https://imdb232.p.rapidapi.com/api/news/get-by-category?limit=25&category=CELEBRITY&rapidapi-key=87b3f9f3afmsh2db4fe231c0368fp1de84bjsn15edbad7e706')
    .then((response) => response.json())
    .then((data1)=>{
        for (let i = 0; i < 25; i++) {

            if(data1.data.news.edges[i].node.byline.includes(word.value))
            {
            var para = document.createElement('p');
            para.textContent = data1.data.news.edges[i].node.text.plainText;
            para.style.color = "red";

            var anchor = document.createElement('a');
            anchor.setAttribute("href" , data1.data.news.edges[i].node.source.homepage.url);
            anchor.textContent = "click the link";

            card.appendChild(para);
            card.appendChild(anchor);
            card.style.border = "1px solid black"
            }
        }
    })
}


btn.addEventListener("click" , loadData);