// // Q-4
// //Method-1


// let arr = [1, 2, 3];

// let copy = arr.map(item => item);

// console.log(copy); 


// let arr1 = ["x", "y"];
// let copyB = arr1.map(item => item);
// console.log(arr1); 



// //Method-2

// let arr2 = [1, 2, 3];
// let copyC = [];

// for (let i = 0; i < arr.length; i++) {
//     copy[i] = arr[i];
// }

// console.log(copyC);  






// //Q-5


// //Method-1
// //using loop

// let arr = [1, 2, 3];
// let value = 3;

// let found = false;

// for (let i = 0; i < arr.length; i++) {
//     if (arr[i] === value) {
//         found = true;
//         break;
//     }
// }

// console.log(found);  



// //Method-2 
// // indexOf()

// let arr1 = [1, 2, 3];
// let value1 = 5;

// let result = arr1.indexOf(value1) !== -1;
// console.log(result);  




// //Method-3
// //includes()

// let arr2 = [1, 2, 3];
// let value2 = 2;

// let result1 = arr2.includes(value2);
// console.log(result1);  




// //Q-6


// //Method-1
// //using loop

// let arr = [10, 20, 30];
// let value = 40;

// let index = -1;

// for (let i = 0; i < arr.length; i++) {
//     if (arr[i] === value) {
//         index = i;
//         break;
//     }
// }

// console.log(index);   


// //Method-2
// //using indexOf



// let arr1 = [10, 20, 30];
// let value1 = 20;

// let index1 = arr.indexOf(value1);
// console.log(index1); 





// // Method-3
// //findIndex()


// let arr2 = ["a", "b"];
// let value2 = "b";

// let index2 = arr.findIndex(item => item === value);
// console.log(index2); 









// // //Q-7

// //Method-1
// //Using loop

// let arr = [1, 2, 2, 3, 2];
// let value = 2;

// let count = 0;

// for (let i = 0; i < arr.length; i++) {
//     if (arr[i] === value) {
//         count++;
//     }
// }

// console.log(count); 


 








// //Method-3
// //using object


// function getFrequency(arr, value) {
//   // 1. Create an empty object to store frequencies
//   const frequencyMap = {};

//   // 2. Iterate over the array to build the map
//   for (let num of arr) {
//     // If the key exists, increment it; otherwise, set it to 1
//     frequencyMap[num] = (frequencyMap[num] || 0) + 1;
//   }

//   // 3. Return the count for the specific value (or 0 if not found)
//   return frequencyMap[value] || 0;
// }

// // --- Test Cases ---
// console.log(getFrequency([1, 2, 2, 3, 2], 2)); // Output: 3
// console.log(getFrequency([5, 5, 5], 5));       // Output: 3
// console.log(getFrequency([1, 2, 3], 4));       // Output: 0






// //Method-2
// //using filter 
// let arr1 = [5, 5, 5];
// let value1 = 5;

// let count1 = arr.filter(item => item === value).length;

// console.log(count1);  







// //Q-8
// //Method-
// //using loop


// function Sorted(arr) {
//     for (let i = 1; i < arr.length; i++) {
//         if (arr[i] < arr[i - 1]) {
//             return false;
//         }
//     }
//     return true;
// }

// console.log(Sorted([1,2,3,4]));
// console.log(Sorted([1,2,2,3])); 
// console.log(Sorted([3,2,1]));   


// //Method-2
// //

// let arr =[1,1,1,1,2,3,78,99];

// for(let i=0;i<arr.length;i++){
//     if(i==0){
//         continue;
//     }
//     else if(arr[i]>=arr[i-1]){
//         continue;
//     }
//     else{
//         console.log("unsorted");
//         return;
//     }
// }
// console.log("array is sorted")


 



// //Q-9
// //Method-1
// // loop

// function secondLargest(arr) {
//     let largest = 0;
//     let second = 0;

//     for (let num of arr) {
//         if (num > largest) {
//             second = largest;
//             largest = num;
//         } else if (num > second && num !== largest) {
//             second = num;
//         }
//     }
//     return second;
// }


// console.log(secondLargest([10, 5, 8, 20])); 
// console.log(secondLargest([3, 1, 2])); 
// console.log(secondLargest([100, 50])); 





// //Q-10
// //Method-1
// //loop

// function secondSmallest(arr) {
//     let smallest = Infinity;
//     let secondSmallest = Infinity;

//     for (let num of arr) {
//         if (num < smallest) {
//             secondSmallest = smallest;  
//             smallest = num;
//         } else if (num < secondSmallest && num !== smallest) {
//             secondSmallest = num;
//         }
//     }

//     return secondSmallest;
// }

// console.log(secondSmallest([10, 5, 8, 20])); 
// console.log(secondSmallest([3, 1, 2]));     
// console.log(secondSmallest([100, 50]));   






//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// let arr =[1,2,4,5,9,7];

// for(let i=0;i<arr.length;i++){

//     if(arr[i]%2==0){
        
//         arr.splice(i,1)
//         i=i-1
//     }
// }
// console.log(arr)



////////////////////change


// let arr =[1,2,3,4,5,5,7,7];

// let res=[];

// for (let i=0;i<arr.length;i++){
//     let notpresent=true;
//     for(let j=0;j<res.length;j++){
//      if(arr[i]==res[j]){
//         notpresent=false;
//         break;
//      }
//     }
//     if(notpresent==true){
//         res.push(arr[i]);
//     }
// }
// console.log(res)








//////////////change

// let res=[];

// let obj={};

// for(let i=0;i<arr.length;i++){
//     if(obj[arr[i]]){
//         obj[arr[i]]++
//     }
//     else{
//         obj[arr[i]]=1;
//     }
// }
// for(let char in obj){
//     res.push(Number(char))
// }
 



//////////change


// let arr=[1,2,3];
// let arr2=[4,5,5,7,7]

// let res=[...arr,...arr2];
// console.log(res);

// const res2=arr.concat(arr2);
// console.log(res2);

// let res3=[];


// for(let i=0;i<arr.length;i++){
//     res3.push(arr[i])
// }

// for(let i=0;i<arr2.length;i++){
//     res3.push(arr[i])
// }
// console.log(res3)





/////////change


let arr =[1,2,3,4];
let arr2 =[1,2,3];

let res=[];
let i=0;
let j=0;


while(i<arr.length && j<arr.length){
    if(arr[i]==arr2[j]){
        res.push(arr[i]);
        i++;
        j++;
    }
   else if(arr[i]>arr[j]){
        i++;
    }
    else{
        j++
    }
}
console.log(res)








//Q-1

var array = [10,4,3,56,43];
var newArr = [];

function doubleAll(array) {
    for (let i = 0; i < array.length; i++) {
        array[i] = array[i]*2;
        newArr.push(array[i]);  // For pushing the value of array[i] we are using the newArr.push(array[i]) which pushed the element at the end. //
    }    
    console.log(newArr);
}
doubleAll(array);






//Q-2

var array = [2,3,6,7,8,12,19];
var newArr = []

function squareElement(array) {
    for (let i = 0; i < array.length; i++) {
        array[i] = array[i]*array[i];
        newArr.push(array[i]);
    } 
    console.log(newArr)
}
squareElement(array);





//Q-3


var array = [10,20,30,40,50,60,70];
var newArr = [];

function reverseArray(array) {
    for (let i = array.length-1; i >= 0; i--) {
        newArr.push(array[i])
    }
    console.log(newArr)
}
reverseArray(array)





//Q-4

// Method - 01 using for loop
var array = [1,2,3,4,5,6,7,8,9,10];
// var copyArr = [];

// function copyArray(array) {
//     for (let i = 0; i < array.length; i++) {
//         copyArr.push(array[i]);
//     }
//     console.log("Original Array is : "+array);
//     console.log("Copied Array is : "+copyArr);
// }
// copyArray(array);


// Method - 02 using MAP
var newArr = array.map((data)=>data)
console.log("New Array is : ",newArr);




//Q-5


var array = [1,2,3,4,5,6,7,8,9,10];
var value = 5;

// function checkValue(array) {
//     for (let i = 0; i < array.length; i++) {
//         if(array[i] === value)
//         {
//             console.log("True")
//             return;
//         }
//     }
//     console.log("False");
// }
// checkValue(array)


// Method - 02

let result = array.indexOf(value);
console.log("Index of given ",result);
