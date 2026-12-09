var array = [1,2,3,1,5,6,2,8,8,9,3];
var newArr = [];


// method - 01 using for loop
// function removeDuplicate(array) {
//     for (let i = 0; i < array.length; i++) {
//         let check = true;
//         for (let j = 0; j < newArr.length; j++) {
//             if(array[i] == newArr[j])
//             {
//             check = false;
//             }
//         }
//         if(check == true)
//         {
//             newArr.push(array[i]);
//         }
//     }
//     console.log(newArr);
// }
// removeDuplicate(array);


// method - 02 using set    set return the unique value only in the array
// newArr = new Set(array);
// console.log(newArr);
// console.log([...newArr]);


// method - 03 using object
let obj = {};

for (let i = 0; i < array.length; i++) {
    if(obj[array[i]])
    {
        obj[array[i]]++
    }
    else{
        obj[array[i]] = 1;
    }
}

console.log(obj);

for (let char in obj) {
    newArr.push(Number(char));
}
console.log(newArr);