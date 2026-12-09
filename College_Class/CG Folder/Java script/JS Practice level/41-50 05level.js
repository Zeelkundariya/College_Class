//Q-1
// Method 1: Loop
function count(str){
  let count = 0, inWord = false;
  for(let ch of str){
    if(ch !== " " && !inWord){
      count++; inWord = true;
    }
    if(ch === " ") inWord = false;
  }
  return count;
}


// Method 2: Built-in
function count(str) {
  return str.trim().split(/\s+/).length;
}

console.log(count("Hello world"));          
console.log(count("  this   is   spaced  "));





//Q-2


// Method 1: Loop
function replace(str) {
  let res = "";
  for (let ch of str) {
    res += (ch === 'a') ? 'e' : ch;
  }
  return res;
}

// Method 2: Built-in
function replace(str) {
  return str.replaceAll('a', 'e');
}

console.log(replace("banana")); 
console.log(replace("apple"));  
console.log(replace("cat"));    




//Q-3
// Method 1
function checkChar(str, ch) {
  for (let c of str) {
    if (c === ch) return true;
  }
  return false;
}

// Method 2
function checkChar(str, ch) {
  return str.includes(ch);
}

console.log(checkChar("hello", "e")); 
console.log(checkChar("hello", "a")); 




//Q-4
//Method-1
// Method 1
function compare(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

// Method 2
function compare(a, b) {
  return a === b;
}

console.log(compare("hello", "hello"));
console.log(compare("JS","js"));




//Q-5
// Method 1
function count(str) {
  let count = 0;
  for (let ch of str) {
    if (ch >= '0' && ch <= '9') count++;
  }
  return count;
}

// Method 2
function count(str) {
  return str.replace(/\D/g, "").length;
}
console.log(`"abc123" ${count("abc123")}`);        
console.log(`"2025 year" ${count("2025 year")}`); 
console.log(`"x9y8z7" ${count("x9y8z7")}`); 






//Q-6


// Method 1
function Upper(str) {
  let count = 0;
  for (let ch of str) {
    if (ch >= 'A' && ch <= 'Z') count++;
  }
  return count;
}

// Method 2
function Upper(str) {
  return str.match(/[A-Z]/g)?.length || 0;
}
console.log(`"ABC" ${Upper("ABC")}`);        
console.log(`"YeAr" ${Upper("YeAr")}`); 
console.log(`"XyYz" ${Upper("XyYz")}`); 










//Q-7

// Method 1
function count(str) {
  let count = 0;
  for (let ch of str) {
    if (ch >= 'a' && ch <= 'z') count++;
  }
  return count;
}

// Method 2
function count(str) {
  return str.match(/[a-z]/g)?.length || 0;
}


console.log(`"HeLLo" ${count("HeLLo")}`);        
console.log(`"JAVASCRIPT" ${count("JAVASCRIPT")}`); 
console.log(`"Js 101" ${count("Js 101")}`);   






//Q-8

//Method-1

// Method 1
function removeVowels1(str) {
  let res = "";
  for (let ch of str.toLowerCase()) {
    if (!"aeiou".includes(ch)) res += ch;
  }
  return res;
}

// Method 2
function removeVowels2(str) {
  return str.replace(/[aeiou]/gi, "");
}
console.log(remove("hello"));


//Method-3
function remove(str) {
    let result = "";

    for (let i = 0; i < str.length; i++) {
        let c = str.charCodeAt(i);

        if (
            !(c === 97 || c === 101 || c === 105 || c === 111 || c === 117 ||
              c === 65 || c === 69 || c === 73 || c === 79 || c === 85)
        ) {
            result += str[i];
        }
    }
    return result;
}

console.log(remove("hello"));
console.log(remove("JavaScript"));
console.log(remove("AEIOU"));




//Method-4

function remove(str) {
    let vowels = {
        a: true, e: true, i: true, o: true, u: true,
        A: true, E: true, I: true, O: true, U: true
    };

    let result = "";

    for (let i = 0; i < str.length; i++) {
        if (!vowels[str[i]]) {
            result += str[i];
        }
    }
    return result;
}

console.log(remove("hello"));
console.log(remove("JavaScript"));
console.log(remove("AEIOU"));


//Method-5


var obj = {
    'a' : 1,
    'e' : 1,
    'i' : 1,
    'o' : 1,
    'u' : 1,
}

var fin = []

var string = "HEEllo World";
string = string.toLowerCase();

for (let i = 0; i < string.length; i++) {
    if(obj[string[i]] == undefined)
    {
        fin += string[i];
    }
    else{
        continue;
    }
}
console.log(fin);




//Q-9

// Method 1
function removeDigits1(str) {
  let res = "";
  for (let ch of str) {
    if (!(ch >= '0' && ch <= '9')) res += ch;
  }
  return res;
}

// Method 2
function removeDigits2(str) {
  return str.replace(/\d/g, "");
}


console.log(remove("abc123"));
console.log(remove("2025"));
console.log(remove("Js 101 course"));


//Method-2

function remove(str) {
    const digits = {
        '0': true, '1': true, '2': true, '3': true, '4': true,
        '5': true, '6': true, '7': true, '8': true, '9': true
    };

    let result = "";

    for(let i = 0; i < str.length; i++) {
        if(!digits[str[i]]) {
            result += str[i];
        }
    }

    return result;
}

console.log(remove("abc123"));
console.log(remove("Js 101 course"));
console.log(remove("2025"));







//Q-10


//Method-1
function toggle(str) {
    let result = "";

    for (let i = 0; i < str.length; i++) {
        let code = str.charCodeAt(i);

        if (code >= 65 && code <= 90) {
            result += String.fromCharCode(code + 32);
        }
        else if (code >= 97 && code <= 122) {
            result += String.fromCharCode(code - 32);
        }
        else {
            result += str[i];
        }
    }

    return result;
}

console.loi(toggle("Hello"));
console.log(toggle("abcDEF"));
console.log(toggle("Js 101"));





//Method-2

function toggle(str) {
    let result = "";

    for (let ch of str) {
        if (ch >= 'a' && ch <= 'z') {
            result += ch.toUpperCase();
        } else if (ch >= 'A' && ch <= 'Z') {
            result += ch.toLowerCase();
        } else {
            result += ch;
        }
    }

    return result;
}

console.log(toggle("HeLLo"));  
console.log(toggle("abcDEF")); 
console.log(toggle("Js 101")); 




// Method 1
function toggle1(str) {
  let res = "";
  for (let ch of str) {
    if (ch >= 'a' && ch <= 'z')
      res += ch.toUpperCase();
    else if (ch >= 'A' && ch <= 'Z')
      res += ch.toLowerCase();
    else res += ch;
  }
  return res;
}

// Method 2
function toggle2(str) {
  return str.split("")
    .map(ch =>
      ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase()
    ).join("");
}

