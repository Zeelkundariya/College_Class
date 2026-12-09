        var card = document.querySelector("#hoverCard");

       console.log(card);

    //   card.addEventListener("mouseenter", ()=>{
    //   card.style.backgroundColor = "red";

    // });

    //       card.addEventListener("mouseleave", ()=>{
    //   card.style.backgroundColor = "blue";
    // });


      card.addEventListener("mouseenter", ()=>{
      card.style.backgroundColor = "red";

    });

          card.addEventListener("mouseleave", ()=>{
      card.style.backgroundColor = "blue";
    });


   card.addEventListener("mousemove",(event)=>{
        // console.log(event.clientX);
        // console.log(event.clientY);
        console.log("current x-axis is  " + event.clientX + "current y-axis is " + event.clientY);
    })

document.addEventListener("click" , (event)=>{
    console.log(event.target);
    console.log(event.target.getAttribute("id"));
    event.target.setAttribute("class" , "document");
    // console.log(event.target.getAttribute("class"));
});


document.addEventListener("wheel",(event)=>{
    if(event.deltaY > 0){
        console.log("downward direction");
    }
    else if(event.deltaY < 0){
        console.log("upward direction");
    }
    else{
        console.log("static position");
    }
    
})
