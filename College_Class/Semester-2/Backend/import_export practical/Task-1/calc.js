import add from "./add.js";
import sub from "./sub.js";
import mult from "./mult.js";
import div from "./div.js";

var a = document.querySelector('.inputA');
var b = document.querySelector('.inputB');
var button = document.querySelector('button');

button.addEventListener("click" , ()=>{
    add(Number(a.value),Number(b.value));
    sub(Number(a.value),Number(b.value));
    mult(Number(a.value),Number(b.value));
    div(Number(a.value),Number(b.value));

})