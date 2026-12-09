var array = [1,2,3,4,5,6,7,8,9,10];
var newArr = [];

// function removeEven(array) {
//     for (let i = 0; i < array.length; i++) {
//         if(array[i]%2!=0)
//         {
//             newArr.push(array[i]);
//         }
//     }
//     console.log(newArr)
// }
// removeEven(array)


// 2nd Method using filter

var newOdd = array.filter((value)=>{
    return value%2 != 0
})

console.log(newOdd);




//Q-2

// var array = [1,2,3,1,5,6,2,8,8,9,3];
// var newArr = [];


// // method - 01 using for loop
// // function removeDuplicate(array) {
// //     for (let i = 0; i < array.length; i++) {
// //         let check = true;
// //         for (let j = 0; j < newArr.length; j++) {
// //             if(array[i] == newArr[j])
// //             {
// //             check = false;
// //             }
// //         }
// //         if(check == true)
// //         {
// //             newArr.push(array[i]);
// //         }
// //     }
// //     console.log(newArr);
// // }
// // removeDuplicate(array);


// // method - 02 using set    set return the unique value only in the array
// // newArr = new Set(array);
// // console.log(newArr);
// // console.log([...newArr]);


// // method - 03 using object
// let obj = {};

// for (let i = 0; i < array.length; i++) {
//     if(obj[array[i]])
//     {
//         obj[array[i]]++
//     }
//     else{
//         obj[array[i]] = 1;
//     }
// }

// console.log(obj);

// for (let char in obj) {
//     newArr.push(Number(char));
// }
// console.log(newArr);





//Q-3


// // method -01

// let arr = [1,2,3,4,5];
// let arr2 = [4,5,6,7,9];

// let res = [...arr,...arr2];
// console.log(res);



// // method - 02
// let res2 = arr.concat(arr2);
// console.log(res2);



// // method - 03
// let res3 = [];

// for (let i = 0; i < arr.length; i++) {
//     res3.push(arr[i]);
// }
// for (let i = 0; i < arr2.length; i++) {
//     res3.push(arr2[i]);
// }

// console.log(res3);




//Q-4


// let arr = [1,2,2,2,3];
// let arr2 = [1,2,3];
// let res = [];


// // Method - 01
// for (let i = 0; i < arr.length; i++) {
//     for (let j = 0; j < arr2.length; j++) {
//         if(arr[i] == arr2[j])
//         {
//             res.push(arr[i]);
//             break;
//         }
//         else{
//             continue;
//         }
//     }
// }
// console.log(res);



// method - 02 using two pointer method
// let arr = [1,2,3,4];
// let arr2 = [1,2,2];
// let res = [];

// let i = 0;
// let j = 0;

// while(i<arr.length && j<arr2.length){

// }





//Q-5



// let arr = [1,2,6,7,5];

// // let res = [arr[arr.length-1]];
// // for (let i = 0; i < arr.length-1; i++) {
// //     res.push(arr[i])
// // }
// // console.log(res);

// // method - 02
// let add = arr.pop();
// arr.unshift(add);
// console.log(arr)



//Q-6


// var arr = [1, 2, 3, 4];
// var left = arr.shift();
// arr.push(left);
// console.log(arr);



//Q-7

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





//Q-8

var arr = [1, 2, 3];
let small = arr[0];
let large = arr[0];

// using for-of loop
// for (const i of arr) {
//     i > large ? large = i : large;
//     i < small ? small = i : small;
// }

// using for loop
for (let i = 0; i < arr.length; i++) {
    if(arr[i] > large)  large = arr[i]
    if(arr[i] < small)  small = arr[i]
}
console.log("Largest Number",large);
console.log("Smallest Number",small);





// //Q-9

// var arr = [1, 2, 3];
// let small = arr[0];
// let large = arr[0];

// // using for-of loop
// // for (const i of arr) {
// //     i > large ? large = i : large;
// //     i < small ? small = i : small;
// // }

// // using for loop
// for (let i = 0; i < arr.length; i++) {
//     if(arr[i] > large)  large = arr[i]
//     if(arr[i] < small)  small = arr[i]
// }
// console.log("Largest Number",large);
// console.log("Smallest Number",small);





// //Q-10

// var arr = [1,2,3,4,5,6,7,8];

// var even = arr.filter((n) => n%2==0);
// console.log("Even No. Array",even);
// var odd = arr.filter((n) => n%2!=0);
// console.log("Odd No. Array",odd);
