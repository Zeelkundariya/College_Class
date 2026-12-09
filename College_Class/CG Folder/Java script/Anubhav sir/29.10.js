// function sortedArray(arr){
//     let count=0;
//     for(let i of arr){
//         for(let j=i;j<arr.length;j++){
//             if(arr[i]>arr[j]){
//                 count++;
//             }
//         }
//     }
//     if(count==0){
//     console.log("array is sorted");
//     return;
//     }
//     sort(arr);
//     console.log(arr)
// }

// function sort(arr){
//     for(let i=0;i<arr.length;i++){
//         for(let j=i+1;j<arr.length;j++){
//             if(arr[i]>arr[j]){
//                 [arr[i],arr[j]]=[arr[j],arr[i]]
//             }
//         }
//     }
//     return arr;
// }
// sortedArray([1,10,2,7,3,21,4,5])







// function pallindrome(str){
// let str2=reverse(str);
// if(str===str2){
//     console.log('pallindrome')
// }
// else
// {
//     console.log("string is not pallindrome")
// }
// }
// function reverse(str){
//     let res=""
//     for(let i=str.length-1;i>=0;i--){
//         res+=str[i]
//     }
//     return res;
// }
// pallindrome("madam");


// OR Second method




function pallindrome(str)
{
    let i=0;
    let j=str.length-1;
    while (i<=j)
    {
    if (str[i]!=str[j])
    {
        console.log("String is not pallindrome");
        return;
    }
    i++;
    j--;
    }
    console.log("String is pallondrome");
}
pallindrome("madam")