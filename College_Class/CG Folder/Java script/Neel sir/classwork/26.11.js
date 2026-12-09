var rollnum = 13;
var Bdate = "13/04/2007";

console.log(rollnum);
console.log(Bdate);
console.log("My rollnumber is "+rollnum+ " & " +"My dob "+Bdate);


var num = 10;
var num2 = 12;
var num3 = 15;


var obj ={
"id": 1,
"title": "Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops",
"price": 109.95,
"description": "Your perfect pack for everyday use and walks in the forest. Stash your laptop (up to 15 inches) in the padded sleeve, your everyday",
"category": "men's clothing",
"image": "https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_t.png",
"rating": {
"rate": 3.9,
"count": 120
}
}
// console.log(obj.id);
// console.log(obj.price);
// console.log(obj.category);
// console.log(obj.rating.rate);
// console.log(obj.rating.count);



console.log(`For the above obj id is ${obj.id} Price is ${obj.price} from category ${obj.category} and has rating of ${obj.rating.rate} from ${obj.rating.count} members`);






var num1 = 10;
var num2 = 15;
var num3;
var num4 ;
function num(){
    var num3 = 20;      
    var num4 = 139// functional scope
console.log("Functional scope",num1, num2,num3,num4);
}
num();
console.log("Global scope:",num1, num2,num3,num4);    //global scope
