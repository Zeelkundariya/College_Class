// var arr = ["hello" , "tapan" , "vachhani"];
// let longest = arr[0];

// for (let i = 0; i < arr.length; i++) {
//     if(arr[i].length > longest.length)
//     {
//         longest = arr[i];
//     }
// }
// console.log(longest);



// method - 02 using for of loop
var arr = ["hello" , "tapan" , "vachhani"];
let longest = arr[0];
for (const i of arr) {
    if(i.length > longest.length)
    {
        longest = i
    }
}
console.log(longest);