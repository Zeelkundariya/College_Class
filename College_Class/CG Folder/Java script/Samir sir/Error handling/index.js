var btn = document.querySelector('.btn');
var para = document.querySelector('p');

function loadData(){
//     try{
//         fetch("https://www.themealdb.com/api/json/v1/1/search.php?f=a")
//         .then((response)=>response.json())
//         .then((data)=>{
//             console.log(data);
//         });
//     }
//     catch(error){
//         para.textContent = "you got the error";
//     }

// finally{

// }


fetch("https://www.themealdb.com/api/json/v1/1/search.php?f=a")
.then((response)=> response.json())
.then((data)=> console.log(data))
.catch((error)=>{console.log("got an erro")})
.finally(()=>{
    para.style.color = "red";
})
}
btn.addEventListener("click",loadData)