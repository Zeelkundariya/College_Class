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