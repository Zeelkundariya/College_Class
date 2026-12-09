// var arr = [1,2,3,8,5,4,2,4,5];
// var sum = 0;
// for (let i = 0; i < arr.length; i++) {
//     sum += arr[i];
// }

// let average = sum/arr.length;
// let count = 0;

// for (let j = 0; j < arr.length; j++) {
//     if(arr[j] > average)
//     {
//         count++;
//     }
// }
// console.log(count);




// method - 02 using reduce to find the sum
// var arr = [1,2,3,4,5,3,5,9];
// var sum = arr.reduce((a,b) => a+b,0);
// console.log(sum);
// let count = 0;
// for (let i = 0; i < arr.length; i++) {
//     arr[i] > sum/arr.length ? count++ : count
// }
// console.log(count);



// method - 03 using reduce to find the sum and filter to check the condition
var arr = [1,2,3,4,5];
var average = arr.reduce((a,b) => a+b,0) / arr.length
let count = arr.filter((n) => n>average).length;
console.log(count);