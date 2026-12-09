//Q-1
// using function

function Multiple(n) {
  return n % 10 === 0;
}

console.log(Multiple(20)); 
console.log(Multiple(15)); 
console.log(Multiple(0));  






//Q-2
// using function

function min(a, b) {
  return a < b ? a : b;
}

console.log(min(5, 9));  
console.log(min(-3,-4));
console.log(min(7,7));






//Q-3
//using function

function min(a, b, c) {
  let min = a;

  if (b < min) min = b;
  if (c < min) min = c;

  return min;
}

console.log(min(3, 7, 5));    
console.log(min(10, 10, 5));    







//Q-4
//usnig function

function print(n) {
  let result = "";

  for (let i = n; i >= 1; i--) {
    result += i + " ";
  }

  console.log(result.trim());
}

print(5);
print(1); 
print(3); 







//Q-5
//usong function

function sum(n) {
  let sum = 0;

  for (let i = 1; i <= n; i++) {
    if (i % 2 === 0) {
      sum += i;
    }
  }

  return sum;
}

console.log(sum(6));
console.log(sum(5)); 
console.log(sum(1)); 






//Q-6
//using function

function sum(n) {
  let sum = 0;

  for (let i = 1; i <= n; i++) {
    if (i % 2 !== 0) {
      sum += i;
    }
  }

  return sum;
}

console.log(sum(5)); 
console.log(sum(6)); 
console.log(sum(1));







//Q-7
//using method

function count(n) {
  let count = 0;

  for (let i = 1; i <= n; i++) {
    if (i % 2 === 0 || i % 3 === 0) {
      count++;
    }
  }

  return count;
}

console.log(count(6));  
console.log(count(10)); 
console.log(count(1));  





//Q-8
//using function

function count(n) {
  let count = 0;

  for (let i = 1; i <= n; i++) {
    if (i % 10 === 0) {
      count++;
    }
  }

  return count;
}

console.log(count(20)); 
console.log(count(9)); 
console.log(count(10)); 







//Q-9
//using function

function Perfect(n) {
  if (n <= 1) return false;

  let sum = 0;

  for (let i = 1; i <= n / 2; i++) {
    if (n % i === 0) {
      sum += i;
    }
  }

  return sum === n;
}

console.log(Perfect(6));   
console.log(Perfect(28));  
console.log(Perfect(10));  






//Q-10
//using function

function areCoprime(a, b) {
  let x = a;
  let y = b;

  while (y !== 0) {
    let temp = y;
    y = x % y;
    x = temp;
  }

  return x === 1;
}

console.log(areCoprime(8, 15));
console.log(areCoprime(12, 18)); 
console.log(areCoprime(7, 9));   





//Q-11 
// using function

function largestDigit(n) {
  n = Math.abs(n);
  let max = 0;

  while (n > 0) {
    let digit = n % 10;
    if (digit > max) max = digit;
    n = Math.floor(n / 10);
  }
  return max;
}

console.log(largestDigit(5823)); 









//Q-12
// using function


function smallestDigit(n) {
  n = Math.abs(n);
  let min = 9;

  while (n > 0) {
    let digit = n % 10;
    if (digit < min) min = digit;
    n = Math.floor(n / 10);
  }

  return min;
}

console.log(smallestDigit(709)); 





//Q-13
// using function

function countEvenDigits(n) {
  n = Math.abs(n);
  let count = 0;

  while (n > 0) {
    let digit = n % 10;
    if (digit % 2 === 0) count++;
    n = Math.floor(n / 10);
  }

  return count;
}

console.log(countEvenDigits(1234));





//Q-14
//using function

function countOddDigits(n) {
  n = Math.abs(n);
  let count = 0;

  while (n > 0) {
    let digit = n % 10;
    if (digit % 2 !== 0) count++;
    n = Math.floor(n / 10);
  }

  return count;
}

console.log(countOddDigits(5050)); 





//Q-15
// using function

function absoluteDifference(a, b) {
  return Math.abs(a - b);
}

console.log(absoluteDifference(3, 10));







//Q-16
//using function

function isThreeDigit(n) {
  n = Math.abs(n);
  return n >= 100 && n <= 999;
}

console.log(isThreeDigit(150)); 






//Q-17
//using function

function squares(n) {
  let sum = 0;

  for (let i = 1; i <= n; i++) {
    sum += i * i;
  }

  return sum;
}

console.log(squares(4));





//Q-18
// using function


function cubes(n) {
  let sum = 0;

  for (let i = 1; i <= n; i++) {
    sum += i * i * i;
  }

  return sum;
}

console.log(cubes(3));







//Q-19


function harshad(n) {
  let sum = 0;
  let temp = n;

  while (temp > 0) {
    sum += temp % 10;
    temp = Math.floor(temp / 10);
  }

  return n % sum === 0;
}

console.log(harshad(18)); 
console.log(harshad(21)); 




//Q-20
// using function

function automorphic(){
  let length =String(n).length;

  squares=n*n;

if(squares%10**length==n){
  console.log(true);
}
else{
  console.log(false)
}
}



