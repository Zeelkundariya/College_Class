// //Q-1
// //Method -1
// // using loop


// function sum(arr) {
//   let sum = 0;

//   for (let i = 0; i < arr.length; i++) {
//     if (arr[i] % 2 != 0) {
//       sum += arr[i];
//     }
//   }

//   return sum;
// }

// console.log(sum([1, 2, 3, 4, 5])); 




// //Method-2
// //using reduce
// function sum(arr) {
//   return arr.reduce((total, num) => {
//     if (num % 2 != 0) {
//       total += num;
//     }
//     return total;
//   }, 0);
// }

// console.log(sum([1, 2, 3, 4, 5])); 




//Q-2
//Method-1
//

// function swap(arr, i, j) {
//   for (let k = 0; k < arr.length; k++) {
//     if (k === i) {
//       let temp = arr[i];
//       arr[i] = arr[j];
//       arr[j] = temp;
//       break;    
//     }
//   }
//   return arr;
// }

// console.log(swap([1, 2, 3, 4], 1, 3));




//Q-3
//Method-1







//Q-6
// Method-1



// function bubbleSort(arr){
//   let num;
//   for(let i=0;i<arr.length;i++){
//     for(let j=0;j<arr.length;j++){
//       if(arr[j]>arr[j+1]){
//         swap;
//       }
//     }
//   }
// }

// console.log(sorted([1,34,54,4,6,5]));





// //Selected sort

// function selectionsort(arr) {
//   for (let i = 0; i < arr.length - 1; i++) {
   

//     for (let j = i + 1; j < arr.length; j++) {
//       if (arr[j] < arr[minIndex]) {
//         minIndex = j;
//       }
//     }
//     if (minIndex !== i) {
//       [arr[i], arr[minIndex]] = [arr[minIndex], arr[i]];
//     }
//   }

//   console.log(arr);
// }

// selectionsort([12,3,4,2,34,65,34,9,65,76])  


//Selection Sort
function selectionSort(arr){
  for(let i=0;i<arr.length;i++){
    let max=-Infinity;
    let index=0;
    for(let j=0;j<arr.length-i;j++){
      if(arr[j]>max){
        max=arr[j];
        index=j;
      }
    }
    [arr[index],arr[arr.length-1-i]]=[arr[arr.length-1-i],arr[index]];
  }
  console.log(arr);
}

selectionSort([3,1,2,4,6])





function insertionSort(arr){
  for(let i=0;i<arr.length;i++){
    if(arr[i]>arr[i+1]){
      for(let j=i+1;j>=0;j--){
        if(arr[j]<arr[j-1]){
          [arr[j],arr[j-1]]=[arr[j-1],arr[j]]
        }
        else{
          break;
        }
      }
    }
  }
  console.log(arr)
}

insertionSort([7,10,4,3,20,15]);



// que 189
function kthSmallest(arr, k) {
    for (let i = 0; i < arr.length - 1; i++) {
        for (let j = 0; j < arr.length - 1 - i; j++) {

            if (arr[j] > arr[j + 1]) {
                // swap
                let temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
            }
        }
    }

    return arr[k - 1];
}
console.log(kthSmallest([7, 10, 4, 3, 20, 15], 3));
console.log(kthSmallest([5, 5, 5], 2));    


function binarySearch(arr,x){
  let low=0;
  let heigh=arr.length;
  let mid=low+Math.floor(heigh-low)/2
  while(high>=low){
    if(arr[mid]==x){
    return mid;
    }
    else if(arr[mid]>=x){
      high=mid-1
    }
    else{
      low=mid+1
    }
    return -1;

  let searchNum=binary([1,2,3,4,5,6,7,65],7)
  if(searchNum==-1){
    console.log("numis not present in arry" +" "+searchNum);

  }
  else{
    console.log("num is present in arry" + " " +searchNum)

  }

  }

}

// que 192
