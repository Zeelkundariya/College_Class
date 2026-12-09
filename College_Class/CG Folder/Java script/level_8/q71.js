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

