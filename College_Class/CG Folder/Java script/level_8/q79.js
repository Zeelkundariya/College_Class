var arr = [0, 1, 0, 1, 0, 0, 1];

// using filter to count zero
// let zerocont = arr.filter((n) => n === 0).length;

// using reduce to count zero
// let zerocont = arr.reduce((count,n) => {
//     return n===0 ? count+1 : count;
// },0)


// method - 02 using for loops
// let countZero = 0;
// let countOne = 0;
// for (let i = 0; i < arr.length; i++) {
//     if(arr[i] === 0) countZero++;
//     if(arr[i] === 1) countOne++;
// }
// console.log("One Count : ",countOne);
// console.log("Zero Count : ",countZero);



// method - 03 using an object;
var obj = {
    0 : 0,
    1 : 0
}
for (const value of arr) {
    if(value == 0) obj[value] ++ 
    if(value == 1) obj[value] ++ 
}
console.log("Zeros : ",obj[0]);
console.log("Ones : ",obj[1]);