//Q-1
//
function middle(str) {
  let len = str.length;
  let mid = Math.floor(len / 2);

  if (len % 2 === 0) {
    return str[mid - 1] + str[mid];
  } else {
    return str[mid];
  }
}

console.log(middle("A"));





//Q-2
//

function starts(str) {
  return str[0].toLowerCase() === 'a';



}
console.log(starts("Apple"));
console.log(starts("apple"));
console.log(starts("banana"));






//Q-3
//using for loop

function ends(str) {
  let lastChar = "";

  for (let i = 0; i < str.length; i++) {
    lastChar = str[i];
  }
  return lastChar === "!";
}

console.log(ends("Hello!"));
console.log(ends("Wow"));
console.log(ends("Oh no!!"));



//Q-4
//using loop

function count(str) {
  let count = 0;

  for (let i = 0; i < str.length; i++) {
    if (str[i] === " ") {
      count++;
    }
  }
  return count;
}

console.log(count("hello world"));
console.log(count("a b c d"));
console.log(count("nospace"));





//Q-5
//using loop
function spaces(str) {
  while (str[0] === " ") {
    str = str.slice(1);
  }

  while (str[str.length - 1] === " ") {
    str = str.slice(0, str.length - 1);
  }

  return str;
}

console.log(spaces("  hello  "));
console.log(spaces("   js"));
console.log(spaces("world   "));





//Q-6

function replace(str) {
  return str.replace(/\?/g, "!");
}

console.log(replace("Are you ok?"));
console.log(replace("???"));
console.log(replace("No questions"));



//Q-7

function join(a, b) {
  return a + " " + b;
}

console.log(join("Hello", "World"));
console.log(join("JavaScript", "Rocks"));
console.log(join("Zeel", ""));






//Q-8

function first(str) {
  return str.split(" ")[0];
}

console.log(first("Hello world"));
console.log(first("JavaScript is fun"));
console.log(first("SingleWord"));







//Q-9
//using for loop

function last(str) {
  let word = "";
  let result = "";

  for (let i = 0; i < str.length; i++) {
    if (str[i] !== " ") {
      word += str[i];
    }
    else {
      result = word;
      word = "";
    }
  }
  return word === "" ? result : word;
}

console.log(last("Hello world"));
console.log(last("JavaScript is fun"));
console.log(last("SingleWord"));





//Q-10
// using for loop


function longest(str) {
  let max = 0;
  let count = 0;

  for (let i = 0; i <= str.length; i++) {
    if (str[i] !== " " && i < str.length) {
      count++;
    }
    else {
      if (count > max) max = count;
      count = 0;
    }
  }
  return max;
}

console.log(longest("I love coding"));
console.log(longest("JavaScript is awesome"));






//Q-11
//using loop



function shortest(str) {
  let word = "";
  let shortest = "";

  for (let i = 0; i <= str.length; i++) {
    if (str[i] !== " " && i < str.length) {
      word += str[i];
    }
    else {
      if (shortest === "" || word.length < shortest.length) {
        shortest = word;
      }
      word = "";
    }
  }
  return shortest;
}

console.log(shortest("I love coding"));
console.log(shortest("Java is fun"));
console.log(shortest("one two three"));





//Q-12
//using loop

function count(str) {
  str = str.toLowerCase();
  let word = "";
  let count = 0;

  for (let i = 0; i <= str.length; i++) {
    if (str[i] !== " " && i < str.length) {
      word += str[i];
    }
    else {
      if (word === "the") count++;
      word = "";
    }
  }
  return count;
}

console.log(count("the cat and the dog"));
console.log(count("There is the book"));
console.log(count("no keyword here"));






//Q-13
//using loop

function vowel(str) {
  let vowels = "aeiouAEIOU";

  for (let i = 0; i < str.length; i++) {
    if (vowels.includes(str[i])) {
      return true;
    }
  }
  return false;
}

console.log(vowel("hello"));
console.log(vowel("sky"));
console.log(vowel("JAVASCRIPT"));




//Q-14
// using loop

function digits(str) {
  if (str.length === 0) return false;

  for (let i = 0; i < str.length; i++) {
    if (str[i] < "0" || str[i] > "9") {
      return false;
    }
  }
  return true;
}

console.log(digits("12345"));
console.log(digits("123a5"));
console.log(digits(""));




//Q-19

function checkAnagram(str1, str2) {
  let s1 = str1.toLowerCase().replace(/\s+/g, '').split('').sort().join('');
  let s2 = str2.toLowerCase().replace(/\s+/g, '').split('').sort().join('');

  return s1 === s2;
}

console.log(checkAnagram("listen", "silent"));
