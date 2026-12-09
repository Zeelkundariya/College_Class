var count = 0;
function add() { 
    count++;
    var a = prompt("Enter first number");
    var b = prompt("Enter second number");
     
     if (count < 5) {
         console.log("Sum:", a + b);
    }
    else { 
        
        clearInterval(id);
        console.log("stop after 5 runs");
    }
}

var id = setInterval(add, 5000);