//Q-1
function count(n) {
    n = Math.abs(n); 

    if (n === 0) return 1;

    let count = 0;

    while (n > 0) {
        n = Math.floor(n / 10); 
        count++;
    }

    return count;
}

console.log(count(1234));  




//Q-2

function sum(n) {
    n = Math.abs(n); 
    
    let sum = 0;

    while (n > 0) {
        let lastDigit = n % 10;
        
        sum += lastDigit;
        
        n = Math.floor(n / 10);
    }

    return sum;
}

console.log(sum(123)); 




//Q-3

function product(n) {
    if (n === 0) return 0;

    n = Math.abs(n);

    let product = 1;

    while (n > 0) {
        let lastDigit = n % 10;     
        product = product * lastDigit; 
        n = Math.floor(n / 10);   
    }

    return product;
}

console.log(product(131618)); 



//Q-4

function reverse(n) {
    let rev = 0;
    
    const Negative = n < 0; 
    n = Math.abs(n);

    while (n > 0) {
        let lastDigit = n % 10;       
        rev = (rev * 10) + lastDigit;   
        n = Math.floor(n / 10);         
    }

    return Negative ? -rev : rev;
}

console.log(reverse(131618));



//Q-5

function Palindrome(n) {
    if (n < 0) return false; 

    let original = n;
    let rev = 0;

    while (n > 0) {
        let lastDigit = n % 10;
        rev = (rev * 10) + lastDigit;
        n = Math.floor(n / 10);
    }

    if (original === rev) {
        return true;  
    } else {
        return false;
    }
}

console.log(Palindrome(111));






//Q-6

function Prime(n, i = 2) {
    // 1. Base Cases
    if (n <= 1) return false;
    if (i * i > n) return true; // Checked up to sqrt(n) without finding a divisor

    // 2. Check divisibility
    if (n % i === 0) return false;

    // 3. Recursive Step: Check the next number
    return Prime(n, i + 1);
}

// --- Test Cases ---
console.log(`Output: ${Prime(2)}`);



function Prime(n) {
    // 1. Edge Case: Numbers less than or equal to 1 are not prime
    if (n <= 1) {
        return false;
    }

    // 2. Loop from 2 up to the square root of n
    for (let i = 2; i <= Math.sqrt(n); i++) {
        if (n % i === 0) {
            return false; // Found a divisor, so it's not prime
        }
    }

    // 3. If the loop finishes without finding a divisor, it is prime
    return true;
}

// --- Test Cases ---
console.log(` Output: ${Prime(13)}`);






//Q-7


function Prime(N) {
    let result = [];

    // Loop through every number from 2 to N
    for (let num = 2; num <= N; num++) {
        
        // --- Start Prime Check Logic ---
        let isPrime = true;
        for (let i = 2; i <= Math.sqrt(num); i++) {
            if (num % i === 0) {
                isPrime = false;
                break;
            }
        }
        // --- End Prime Check Logic ---

        // If it is prime, add it to our list
        if (isPrime) {
            result.push(num);
        }
    }

    // Join the array with spaces to match your output format
    return result.join(" ");
}

// --- Test Cases ---
console.log(` Output: ${Prime(13)}`);



//Q-8

//Method-1
function Fibonacci(n) {
    // 1. Handle edge case for 0 or negative inputs
    if (n <= 0) return "";
    
    // 2. Initialize the array with the first two numbers
    // The sequence always starts with 0 and 1
    let fib = [0, 1];

    // 3. Generate the rest of the numbers
    // We start loop from 2 because we already have index 0 and 1
    for (let i = 2; i < n; i++) {
        // Next number = Sum of previous two numbers
        fib[i] = fib[i - 1] + fib[i - 2];
    }

    // .slice(0, n) handles the case where n=1 (it trims the extra '1')
    return fib.slice(0, n).join(" ");
}

console.log(` Output: ${Fibonacci(13)}`);




//Method-2 fibonacci


    let n = 10;
let res = [];
for(let i=1;i<=n;i++)
{
    if(i==1)
    {
        res.push(0)
        continue;
    }
    if(i==2)
    {
        res.push(1)
        continue;
    }
    res.push(res[i-3] + res[i-2]);
}
console.log(res);







//Q-9


let f=20;
let s=100;

let smallest=Math.min(f,s);

for (let i =smallest; i>=1;i--){
    if((f%i==0)&&(s%i==0)){
        console.log(i);
        return;
    }
}




//Q-10



let l=44;
let c=90;

let largest=Math.max(l,c);
for (let i =largest; i<=l*c;i++){
    if(i%l==0 && i%c==0){
        console.log(i);
        return;
    }
}

