// var arr =[10,20,30,40];


var arr2 =[
    {user: "aniket", age:30},
    {user: "mohil", age:27},
    {user: "saturabh", age:22},

]
// arr.forEach((data, index)=>{
//     console.log(index + " " + data);
// })



// var arr1 = arr.map((data)=> data.age);

// console.log(arr1);


var arr = [10,20,3,45,18,2,8,11];

var arr1 = arr.filter((data)=> data>10);

var arr3 = arr2.filter((data)=> data.age > 18);

var arr4 = arr.reduce((curr, nxt)=> curr+nxt , 0);

console.log(arr4);
console.log(arr3);
console.log(arr);
console.log(arr1);