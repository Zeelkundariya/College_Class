// var arr = ["hello" , "vachhani" , "tapanVachhani"];
// var res = [];

// for (let i = 0; i < arr.length; i++) {
//     res.push(arr[i].length);
// }
// console.log(res);



// method - 02 using map because we want new array as an output
// let arr = ["hello" , "Tapan" , "Vachhani"];
// console.log(arr.map(arr => arr.length));



let arr = ["hello" , "Tapan" , "Vachhani"];
let res = [];
for(let i of arr) {
    res.push(i.length);
}
console.log(res);