// method -01

let arr = [1,2,3,4,5];
let arr2 = [4,5,6,7,9];

let res = [...arr,...arr2];
console.log(res);



// method - 02
let res2 = arr.concat(arr2);
console.log(res2);



// method - 03
let res3 = [];

for (let i = 0; i < arr.length; i++) {
    res3.push(arr[i]);
}
for (let i = 0; i < arr2.length; i++) {
    res3.push(arr2[i]);
}

console.log(res3);