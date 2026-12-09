// // function checkSq(number) {
// //     for (let i = 1; i*i <= number; i++) {
// //         if(i*i == number)
// //         {
// //             return true;
// //         }
// //     }
// //     return false;
// // }
// // console.log(checkSq(18));



// // method - 02 using inbuild method math.sqrt();

// function isPerfectSquare(n) {
//     if (n < 0) return false;

//     let root = Math.sqrt(n);
//     return root === Math.floor(root);
// }

// console.log(isPerfectSquare(18)); 


// method - 03 using math.sqrt in different condition check

function checkSq(number) {
    number = Math.sqrt(number);
    if (number % 1 == 0) {
        return true;
    }
    else {
        return false;
    }
}
console.log(checkSq(16));