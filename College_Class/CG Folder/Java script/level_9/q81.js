// var number = prompt("Enter any number here : ");
var number = 5;

function printStar(number) {
    for (let i = 0; i < number; i++) {
        let row = ""
        for (let j = 0; j < number; j++) {
            row += "* "  // for number `${j }`
        }
        console.log(row);
    }
}
printStar(number);


// this for for information it print the number instead of star
// var number = 5;

// function printStar(number) {
//     for (let i = 0; i < number; i++) {
//         let row = ""
//         for (let j = 0; j < number; j++) {
//             row += `${j} `   // for number `${j }`
//         }
//         console.log(row);
//     }
// }
// printStar(number);