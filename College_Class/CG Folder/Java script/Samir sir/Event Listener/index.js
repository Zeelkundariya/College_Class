var btn = document.querySelector("#btn");
console.log(btn);


function nameCheck(){
     var name1 = document.querySelector("#name1");

     name1 = name1.value.split("");

     console.log(name1);

     name1.forEach((data)=>{
        if(data != "@" && data != "#" ){
            console.log(data + "This particular element doesn't contains any symbol");
        }
        else{
            console.log(data + "This particular element does contains any symbol")
        }
     })
}


btn.addEventListener("click",nameCheck);


// btn.addEventListener("click",()=>{
//     var name1 = document.querySelector("#name1");
//     console.log(name1.value);
//     name1.value = "";
// });


// btn.addEventListener("click",function(){
//     var name1 = document.querySelector("#name1");
//     console.log(name1.value);
//     name1.value = "";
// });

// btn.addEventListener("dblclick", namePrint);
// btn.addEventListener("keypress", (event)=>{
//     if(event.key == "Enter"){
//         namePrint();
//     }
// })

// var name1 = document.querySelector("#name1");
// name1.addEventListener("input", (event)=>{
//     console.log(event.target.value)
// })

// function namePrint(){
//         var name1 = document.querySelector("#name1");
//     console.log(name1.value);
//     name1.value = "";

// }