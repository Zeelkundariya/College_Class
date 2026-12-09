// function calculateGrade(marks) {
//     if (marks >= 90 && marks <= 100) {
//         return "A";
//     } else if (marks >= 80 && marks < 90) {
//         return "B";
//     } else if (marks >= 70 && marks < 80) {
//         return "C";
//     } else if (marks >= 60 && marks < 70) {
//         return "D";
//     } else if (marks >= 0 && marks < 60) {
//         return "F";
//     } else {
//         return "Invalid Marks"; 
//     }
// }

// console.log("92 Grade:", calculateGrade(92));
// console.log("75 Grade:", calculateGrade(75));
// console.log("40 Grade:", calculateGrade(40)); 




// function calculateGrade(marks) {
//     let grade;

//     switch (true) {
//         case (marks >= 90 && marks <= 100):
//             grade = "A";
//             break;
            
//         case (marks >= 80 && marks <= 89):
//             grade = "B";
//             break;

//         case (marks >= 70 && marks <= 79):
//             grade = "C";
//             break;

//         case (marks >= 60 && marks <= 69):
//             grade = "D";
//             break;

//         case (marks >= 0 && marks <= 59):
//             grade = "F";
//             break;

//         default:
//             grade = "Invalid Input";
//     }

//     return grade;
// }

// console.log("92 :", calculateGrade(92)); 
// console.log("75 :", calculateGrade(75)); 
// console.log("40 :", calculateGrade(40));





// let number=10
// function divisibility(){
//   if(number%5==0){
//     console.log("Divisible by 5");
//   }
//   else{
//     console.log("Not divisible by 5");
//   }

//   console.log(number%5===0 ? "Number is divisible by 5" : "Number is not divisible by 5");
// }

// divisibility()





// let number=17
// function divisibility(){
//   if(number%3==0 && number%5==0){
//     console.log("Divisible by 3 and 5 both");
//   }
//   else{
//     console.log("Not divisible by 3 and 5 both");
//   }

//   console.log(number%5===0 ? "Number is divisible by 3 and 5 both" : "Number is not divisible by 3 and 5 both");
// }

// divisibility()




function range() {
    if (number >= 10 && number <= 50) {
        console.log("in range");
    } else {
        console.log("out of range");
    }
}

range(30)


