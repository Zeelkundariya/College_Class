// // Q-1.
// //  Count Positive, Negative, and Zero
// function countpos(arr) {
//   let pos = 0;
//   let neg = 0;
//   let zero = 0;
//   for (let i = 0; i < arr.length; i++) {
//     if (arr[i] > 0) {
//       pos++;
//     } else if (arr[i] < 0) {
//       neg++;
//     }
//     else {
//       zero++;
//     }
//     console.log("Positive numbers: " + pos)
//     console.log("Negative numbers: " + neg)
//     console.log("Zero numbers: " + zero)
//   }
//   countpos([1, -2, 0, 3, -4, 0, 5])
// }







// // Q2
// // . Triple Each Element
// function triple(arr) {
//   let result = [];
//   for (let i = 0; i < arr.length; i++) {
//     arr[i] = arr[i] * 3;
//   }
//   console.log(arr);

// }
// triple([1, 2, 3, 4, 5])




// //Q-3


// function absolute(arr) {
//   for (let i = 0; i < arr.length; i++) {
//     // Math.abs() converts negative numbers to positive
//     arr[i] = Math.abs(arr[i]);
//   }
//   console.log(arr);
// }

// absolute([3, -4, 5, -65, 45]); // Output: [3, 4, 5, 65, 45]






// // Q-4
// //  all element even
// function valueCount(arr) {
//   for (let i = 0; i < arr.length; i++) {
//     if (arr[i] % 2 != 0) {
//       console.log("Contains odd elements");
//       return;
//     }
//   }
//   console.log("Contains all even elements");
// }
// valueCount([6, 2, 8, 10]);




// //Q-5


// function even(arr) {
//   for (let i = 0; i < arr.length; i++) {
//     if (arr[i] % 2 === 0) {
//       return true;
//     }
//   }
//   return false;
// }



// //Q-6

// function positive(arr) {
//   for (let i = 0; i < arr.length; i++) {
//     if (arr[i] <= 0) {
//       return false;
//     }
//   }
//   return true;
// }



// //Q-7

// function greater(arr, k) {
//   let count = 0;

//   for (let i = 0; i < arr.length; i++) {
//     if (arr[i] > k) {
//       count++;
//     }
//   }
//   return count;
// }




// //Q-8

// function indexmax(arr) {
//   let max = arr[0];
//   let index = 0;

//   for (let i = 1; i < arr.length; i++) {
//     if (arr[i] > max) {
//       max = arr[i];
//       index = i;
//     }
//   }
//   return index;
// }



// //Q-9

// function indexmin(arr) {
//   let min = arr[0];
//   let index = 0;

//   for (let i = 1; i < arr.length; i++) {
//     if (arr[i] < min) {
//       min = arr[i];
//       index = i;
//     }
//   }
//   return index;
// }



//Q-10
//Merthod -1
//object


// let obj = {};
// for (let i = 0; i < arr.length; i++) {
//   if (obj[arr[i]] == undefined) {
//     obj[arr[i]] = 1;
//   }
//   else {
//     obj[arr[i]]++
//   }
// }
// for (let char of obj) {
//   if (obj[char] > 1) {
//     console.log(true);
//     return;
//   }
// }
// console.log(false);

// console.log(duplicate([1, 2, 3, 1]));




// //Methodn -2
// // sort
// function duplicate(arr) {

//   let sortedArr = arr.sort((a, b) => a - b);
//   for (let i = 0; i < arr.length; i++) {
//     if (arr[i] == srr[i + 1]) {
//       console.log(true);
//       return;
//     }
//   }
//   console.log(false);
// }

// duplicate([1, 2, 3, 6, 9, 4, 5]);









// //Q-11
// //Method-1
// //using array


// function unique(arr) {
//   let res = [];
//   for (let i = 0; i < arr.length; i++) {
//     let have = true;
//     for (let j = 0; j < res.length; j++) {
//       if (arr[1] = -res[j]) {
//         have = false;
//         break;
//       }
//     }
//     if (have) {
//       res.push(arr[i]);
//     }
//   }
//   console.log(res);
// }
// unique([1, 2, 2, 3, 3, 3]);





// //Method -2
// // using object


// function unique(arr) {
//     let obj = {};
//     let result = [];

//     for (let i = 0; i < arr.length; i++) {
//         if (!obj[arr[i]]) {
//             obj[arr[i]] = true;
//             result.push(arr[i]);
//         }
//     }

//     return result;
// }
// console.log(unique([1, 2, 2, 3, 3, 3])); 



// //Q-12
// //Method-1
// // using array


// function strictly(arr) {
//   for (let i = 1; i < arr.length; i++) {
//     if (arr[i] <= arr[i - 1]) {
//       return false;
//     }
//   }
//   return true;
// }


// function unique(arr){
// for(let i=0;i<arr.length-1;i++){
// if(arr[1]>=arr[i+1]{
// console.log(false);
// return
// console.log(true);
// unique(1, 2, 31);




// //Q-13
// //Method-1



// function movenegative(arr) {
//   let result = [];

//   for (let i = 0; i < arr.length; i++) {
//     if (arr[i] < 0) {
//       result.push(arr[i]);
//     }
//   }

//   for (let i = 0; i < arr.length; i++) {
//     if (arr[i] >= 0) {
//       result.push(arr[i]);
//     }
//   }

//   return result;
// }


// //Q-13
// //Method-1
// // usnig array one pointer appoarch
// function unique(arr){
//   let i=0;
//   for(let j=0; j<arr.length;j++){
//     if (arr[j]<0){
//       [arr[i], arr[j]] = [arr[j], arr[i]];
//       i++;
//     }
//   }

//   console.log(arr);
// }

// unique([1,-2,3,-4,0]);





// //Q-14
// //using Method-1

// function difference(arr){
//   let max=-Infinity;
//   let min=Infinity;

//   for(let i=0;i<arr.length;i++){
//     if(arr[i]>max){
//       max=arr[i];
//     }
//     if(arr[i]<min){
//       min=arr[i];
//     }
//   }
//   console.log(max-min)
// }
// difference([10,20,10]);



// //Q-15
// // Method-1


// function elements(arr) {
//   let result = [];

//   for (let i = 0; i < arr.length; i += 2) {
//     result.push(arr[i]);
//   }

//   return result;
// }



// //Q-16
// //Method-1


// function elements(arr) {
//   let result = [];

//   for (let i = 1; i < arr.length; i += 2) {
//     result.push(arr[i]);
//   }

//   return result;
// }

// console.log(elements([10,20,30,40,50])); 








// //Q-17

// //Method-1
// //using loop
// var arr = ["hi", "hello", "hey", "Java"];
// let count = 0;

// for (let i = 0; i < arr.length; i++) {
//     if(arr[i].length > 3)
//     {
//         count++
//     }
// }
// console.log(count);


// // method - 02
// //  using reduce method
// var result = arr.reduce((count,word)=>{
//         word.length > 3 ? count++ : count;
//     return count;
// },0)
// console.log(result);


// // method - 03 
// // using filter method
// var result = arr.filter((word => word.length > 3)).length;
// console.log(result);




// //Q-18
// // using loop

// function first(arr) {
//   let result = [];

//   for (let i = 0; i < arr.length; i++) {
//     result.push(arr[i][0]);
//   }

//   return result;
// }

// console.log(first(["apple", "banana", "cherry"])); 




// //using map

// function first(arr) {
//   return arr.map(str => str[0]);
// }

// console.log(first(["apple", "banana", "cherry"]));




//Q-19
//Method-1
// using loop

function remove(arr) {
  let result = [];

  for (let i = 0; i < arr.length; i++) {
    if (arr[i] !== "") {
      result.push(arr[i]);
    }
  }

  return result;
}

console.log(remove(["z", "", "e", "", "e"]));



//Method-2
//using filter

function remove(arr) {
  return arr.filter(str => str !== "");
}

console.log(remove(["z", "", "e", "", "e"]));




//Mehtod -3
//using slice



function remove(arr) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === "") {
      arr = arr.slice(0, i).concat(arr.slice(i + 1));
      i--; 
    }
  }
  return arr;
}

console.log(remove(["z", "", "e", "", "e"]));




//Q-20
//Method-1
// using loop

function sum(arr) {
  let sum = 0;

  for (let i = 0; i < arr.length; i++) {
    if (arr[i] % 2 === 0) {
      sum += arr[i];
    }
  }

  return sum;
}

console.log(sum([1, 2, 3, 4, 5])); 



//Method-2
// using reduce

function sum(arr) {
  return arr.reduce((total, num) => {
    if (num % 2 === 0) {
      total += num;
    }
    return total;
  }, 0);
}


console.log(sum([1, 2, 3, 4, 5])); 


