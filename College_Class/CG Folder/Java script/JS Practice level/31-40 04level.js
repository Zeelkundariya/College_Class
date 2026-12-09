//Q-1
// Method 1: Using loop
function length1(str) {
  let count = 0;
  for (let ch of str)
    count++;
  return count;
}

// Method 2: Built-in
function length2(str) {
  return str.length;
}

console.log(`${StringLength("hello")}`);
console.log(`${StringLength("Javascript")}`);
console.log(`${StringLength("")}`);




//Q-2

// Method 2: Loop
function printChars2(str){
  for(let i=0;i<str.length;i++){
    console.log(str[i]);
  }
}


// Method 2: Built-in
function printChars2(str) {
  str.split("").forEach(ch => console.log(ch));
}

Char("cat");
Char("hi");




//Q-3 
// Method 1: Loop
function countVowels1(str) {
  let count = 0;
  let vowels = "aeiou";
  for (let ch of str.toLowerCase()) {
    if (vowels.includes(ch)) count++;
  }
  return count;
}

// Method 2: Built-in
function countVowels2(str) {
  return str.toLowerCase().split("")
           .filter(ch => "aeiou".includes(ch)).length;
}




//Q-4
// Method 1
function countConsonants1(str) {
  let count = 0;
  for (let ch of str.toLowerCase()) {
    if (ch >= 'a' && ch <= 'z' && !"aeiou".includes(ch)) count++;
  }
  return count;
}

// Method 2
function countConsonants2(str) {
  return str.toLowerCase().split("")
    .filter(ch => ch >= 'a' && ch <= 'z' && !"aeiou".includes(ch)).length;
}






//Q-5


// Method 1
function toUpper1(str) 
  let result = "";
  for (let ch of str) {
    if (ch >= 'a' && ch <= 'z')
      result += String.fromCharCode(ch.charCodeAt(0) - 32);
    else result += ch;
  }
  return result;


// Method 2
function toUpper2(str) {
  return str.toUpperCase();
}


//Q-6

// Method 1
function toLower1(str) {
  let result = "";
  for (let ch of str) {
    if (ch >= 'A' && ch <= 'Z')
      result += String.fromCharCode(ch.charCodeAt(0) + 32);
    else result += ch;
  }
  return result;
}

// Method 2
function toLower2(str) {
  return str.toLowerCase();
}

console.log(`"${Lower("123ABC")}"`);
console.log(`"${Lower("HELLOOOO")}"`);



//Q-7


// Method 1
function reverse(str) {
  let res = "";
  for (let i = str.length - 1; i >= 0; i--) res += str[i];
  return res;
}

// Method 2
function reverse2(str) {
  return str.split("").reverse().join("");
}
console.log(`"${reverse("hello")}"`);
console.log(`"${reverse("123abc")}"`);




//Q-10

// Method 1
function removeSpaces1(str) {
  let result = "";
  for (let ch of str) {
    if (ch !== ' ') result += ch;
  }
  return result;
}

// Method 2
function removeSpaces2(str) {
  return str.replaceAll(" ", "");
}
console.log(`"${Remove("hello world")}"`);



//Q-9

// Method 1
function countA1(str) {
  let count = 0;
  for (let ch of str.toLowerCase()) {
    if (ch === 'a') count++;
  }
  return count;
}

// Method 2
function countA2(str) {
  return str.toLowerCase().split("")
           .filter(ch => ch === 'a').length;
}



//Q-8
// Method 1: Built-in
function palindrome1(str){
  return str === str.split("").reverse().join("");
}

// Method 2: Loop
function palindrome2(str){
  let i=0, j=str.length-1;
  while(i<j){
    if(str[i]!=str[j]) return false;
    i++; j--;
  }
  return true;
}
