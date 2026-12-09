//Q-1
//using multiplication

function squareNumber(n) {
    return n * n;
}

console.log(squareNumber(2));   
console.log(squareNumber(-3));  
console.log(squareNumber(0));   




//Q-2
// using function

function sum(a, b) {
    return a + b;
}

console.log(sum(5, 7));    
console.log(sum(2, 10));  






//Q-3
// using function

function greet(name) {
    return "Hello, " + name + "!";
}

console.log(greet("Zeel"));  
console.log(greet("Tapan")); 



//Q-4
// using modulus

function isEven(n) {
    return n % 2 === 0;
}

console.log(isEven(4)); 
console.log(isEven(7)); 
console.log(isEven(0)); 





//Q-5
// using modulus

function isOdd(n) {
    return n % 2 !== 0;
}

console.log(isOdd(5));
console.log(isOdd(8));
console.log(isOdd(0));





//Q-6
//using logical operator


function Between(n) {
    return n >= 1 && n <= 100;
}

console.log(Between(50));  
console.log(Between(1));   
console.log(Between(150)); 



//Q-7
//function

function FirstGreater(a, b) {
    return a > b;
}

console.log(FirstGreater(10, 5));
console.log(FirstGreater(3, 9)); 
console.log(FirstGreater(7, 7)); 




//Q-8
//function

function isLengthGreaterThan5(str) {
    return str.length > 5;
}

console.log(isLengthGreaterThan5("hello"));     
console.log(isLengthGreaterThan5("javascript"));




//Q-9
//function


function firstChar(str) {
    return str[0];
}

console.log(firstChar("hello"));
console.log(firstChar("A"));    
console.log(firstChar("js"));   




//Q-10
// using string length


function lastChar(str) {
    return str[str.length - 1];
}

console.log(lastChar("hello")); 
console.log(lastChar("A"));     
console.log(lastChar("js"));    





//Q-11
//using function

function longerString(str1, str2) {
  if (str1.length >= str2.length) {
    return str1;   
  } else {
    return str2;
  }
}

// Examples
console.log(longerString("hi", "hello"));       
console.log(longerString("javascript", "js"));  
console.log(longerString("abc", "xyz"));       





//Q-12
//using function

function average(a, b, c) {
  return (a + b + c) / 3;
}

console.log(average(3, 6, 9));    
console.log(average(0, 0, 0)); 
console.log(average(10, 20, 25)); 





//Q-13
//using function

function sign(n) {
  if (n > 0) {
    return "positive";
  } else if (n < 0) {
    return "negative";
  } else {
    return "zero";
  }
}

console.log(sign(5));  
console.log(sign(-3));  
console.log(sign(0));  






//Q-14
//using function

function Eligible(age) {
  return age >= 18;
}

console.log(Eligible(17));
console.log(Eligible(18)); 
console.log(Eligible(25)); 




//Q-14
//using function
function hours(hours) {
  return hours * 60;
}

console.log(hours(1));  
console.log(hours(2.5));  
console.log(hours(0));   





//Q-15
//using function

function minutes(minutes) {
  return minutes * 60;
}

console.log(minutes(1));  
console.log(minutes(5)); 
console.log(minutes(0)); 





//Q-16
//using function

function celsius(c) {
  return (c * 9 / 5) + 32;
}

console.log(celsius(0));  
console.log(celsius(25));   
console.log(celsius(100));  




//Q-17
// using function

function fahrenheitToCelsius(f) {
  return (f - 32) * 5 / 9;
}

console.log(celsius(32));    
console.log(celsius(212));  
console.log(celsius(98.6));  



//Q-18
//using function

function fahrenheit(f) {
  return (f - 32) * 5 / 9;
}

console.log(fahrenheit(32)); 
console.log(fahrenheit(212));   
console.log(fahrenheit(98.6));  





//Q-19
//using function

function triangle(base, height) {
  return 0.5 * base * height;
}

console.log(triangle(10, 5)); 
console.log(triangle(3, 4));  
console.log(triangle(0, 10)); 






//Q-20
//using function

function circle(r) {
  return Math.PI * r * r;
}

console.log(circle(1)); 
console.log(circle(3)); 
console.log(circle(0)); 

