// function printNumbers() {
   
//     for (let i = 1; i <= 10; i++) {
//         console.log(i);
//     }
// }
// printNumbers();




// function print(n) {
//     for (let i = 1; i <= n; i++) {
//         console.log(i);
//     }
// }

// print(13);



// function Even(n) {
//     for (let i = 1; i <= n; i++) {
//         if (i % 2 === 0) {
//             console.log(i);
//         }
//     }
// }
// Even(10);




// function Odd(n) {
//     for (let i = 1; i <= n; i++) {
//         if (i % 2 !== 0) {
//             console.log(i);
//         }
//     }
// }
// Odd(13)


    // function sum(n) {
    //     let sum = 0; 

    //     for (let i = 1; i <= n; i++) {
    //         sum = sum + i; 
    //     }
        
    //     console.log(`Sum of 1 to ${n} is: ${sum}`);
    // }


    // sum(13)




// function product(n) {
//     let product = 1;

//     for (let i = 1; i <= n; i++) {
//         product = product * i;
//     }

//     console.log(`Product of 1 to ${n} is: ${product}`);
// }

// product(13)



// function printTable(n) {
//     let output = "";

//     for (let i = 1; i <= 10; i++) {
//         let product = n * i;
        
//         output = output + product + " ";
//     }

//     console.log(output.trim());
// }

// printTable(5); 




// function Divisible(n) {
//     let count = 0; 

//     for (let i = 1; i <= n; i++) {
//         if (i % 3 === 0) {
//             count++; 
//         }
//     }

//     console.log(`N = ${n}  Output: ${count}`);
// }

// Divisible(13)





// function factorial(n) {
//     if (n < 0) {
//         console.log("Factorial is not defined for negative numbers.");
//         return;
//     }

//     let result = 1;

//     for (let i = 1; i <= n; i++) {
//         result = result * i;
//     }

//     console.log(`N = ${n}  Output: ${result}`);
// }

// factorial(5)





function print(n) {
    let output = ""; 

    for (let i = 1; i <= n; i++) {
        let multiple = 16 * i;
        
        output = output + multiple + " ";
    }

    console.log(`N = ${n}  Output: ${output.trim()}`);
}


print(13)