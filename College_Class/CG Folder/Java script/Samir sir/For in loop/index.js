var obj1 ={
    user: "mohil",
    age: 56,
    mob_num: [34732864, 3686328, 6863283],
};

// for (var key in obj1){
//     console.log(key +"->" + obj1[key]);
// }  


 var key1 = Object.keys(obj1); // return the data which contains only key in array format

console.log(key1);

for(var key of key1){
    console.log(obj1[key]);
}


var value1 = Object.values(obj1);
console.log(value1);

