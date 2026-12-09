//Q-191

function binarySearch(arr, target) {
    let left = 0;
    let right = arr.length - 1;

    while (left <= right) {
        let mid = Math.floor((left + right) / 2);

        if (arr[mid] === target) {
            return mid;                 // element found
        } 
        else if (arr[mid] < target) {
            left = mid + 1;             // search right half
        } 
        else {
            right = mid - 1;            // search left half
        }
    }

    return -1;                          // not found
}









//Q-200

// function countOccurences(arr){
//     let left=null;
//     let right=null;

//     let i=0;
//     let j=arr.length-1;

//     while(j>=i){
//         let mid=Math.floor((i+j)/2)
//         if(arr[mid]==k){
//             left=mid;
//             j=mid-1;
//         }
//         else if (arr[mid]>k){
//             j=mid-1;
//         }
//         else{
//             i=mid+1;
//         }
//     }
//     i=0;
//     j=arr.length-1
//         while(j>=i){
//             let
//         let mid=Math.floor((i+j)/2)
//         if(arr[mid]==k){
//             right=mid;
//             i=mid+1;
//         }
//         else if (arr[mid]>k){
//             j=mid-1;
//         }
//         else{
//             i=mid+1;
//         }
//     }
// console.log(j-i-1);

// }

// countOccurences()






// //Q-193




// function triplet(arr, target) {

//     for (let i = 0; i < arr.length; i++) {
//         for (let j = i + 1; j < arr.length; j++) {
//             for (let k = j + 1; k < arr.length; k++) {

//                 if (arr[i] + arr[j] + arr[k] === target) {
//                     console.log("Triplet:", arr[i], arr[j], arr[k]);
//                     return true;
//                 }

//             }
//         }
//     }

//     return false;
// }

// console.log(triplet([1,2,3,4,5,6]),15)






// //Q-194


// //Method-1
// function arraySum(arr) {
//     let maxSum = arr[0];  

//     for (let i = 0; i < arr.length; i++) {
//         let currentSum = 0;

//         for (let j = i; j < arr.length; j++) {
//             currentSum += arr[j];    
//             if (currentSum > maxSum) {
//                 maxSum = currentSum;  
//             }
//         }
//     }

//     return maxSum;
// }



// console.log(arraySum([1,5,8,7,13,16]))




//Method-2
function maxSum(arr){
    let max=-Infinity;
    for (let i=0;i<arr.length;i++){
    let sum=0;
    for(let j=i;j<i+k-1;j++){
        sum=sum+arr[j];
    }
    if(sum>max){
        max=sum
    }
    }
    console.log(max)
}

maxSum([1,2,-3,4],4)



//Q-197


function nonRepeating(str){

}













    