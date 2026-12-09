let arr = [1,2,6,7,5];

// let res = [arr[arr.length-1]];
// for (let i = 0; i < arr.length-1; i++) {
//     res.push(arr[i])
// }
// console.log(res);

// method - 02
let add = arr.pop();
arr.unshift(add);
console.log(arr)