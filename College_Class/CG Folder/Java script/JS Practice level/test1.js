//Q-51 to 60
function printArray(arr) {
  for (let i = 0; i < arr.length; i++) {
    console.log(arr[i]);
  }
}
printArray([5, 10, -2, 8]);

function sumArray(arr) {
  let sum = 0;
  for (let i = 0; i < arr.length; i++) {
    sum += arr[i];
  }
  console.log(sum);
  return sum;
}
sumArray([5, 10, 3]);

function maxArray(arr) {
  let max = arr[0];
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] > max) {
      max = arr[i];
    }
  }
  console.log(max);
  return max;
}
maxArray([4, 9, 2, 7]);

function minArray(arr) {
  let min = arr[0];
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] < min) {
      min = arr[i];
    }
  }
  console.log(min);
  return min;
}
minArray([4, 9, 2, 7]);

function countEven(arr) {
  let c = 0;
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] % 2 === 0) {
      c++;
    }
  }
  console.log(c);
  return c;
}
countEven([1, 2, 4, 7, 9, 10]);

function countOdd(arr) {
  let c = 0;
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] % 2 !== 0) {
      c++;
    }
  }
  console.log(c);
  return c;
}
countOdd([1, 2, 4, 7, 9, 10]);

function printPositive(arr) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] > 0) {
      console.log(arr[i]);
    }
  }
}
printPositive([-5, 3, -2, 8, 0, 10]);

function printNegative(arr) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] < 0) {
      console.log(arr[i]);
    }
  }
}
printNegative([-5, 3, -2, 8, 0, 10]);

function greaterThanTen(arr) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] > 10) {
      console.log(arr[i]);
    }
  }
}
greaterThanTen([5, 12, 7, 20, 3]);

function averageArray(arr) {
  let sum = 0;
  for (let i = 0; i < arr.length; i++) sum += arr[i];
  let avg = arr.length === 0 ? 0 : sum / arr.length;
  console.log(avg);
  return avg;
}
averageArray([5, 10, 15, 20]);

//  Q61 to 70
function doubleArray(arr) {
  let res = [];
  for (let i = 0; i < arr.length; i++) res.push(arr[i] * 2);
  console.log(res);
  return res;
}
doubleArray([1, 2, 3, 4]);

function squareArray(arr) {
  let res = [];
  for (let i = 0; i < arr.length; i++) res.push(arr[i] * arr[i]);
  console.log(res);
  return res;
}
squareArray([1, 2, 3, 4]);

function reverseArray(arr) {
  let res = [];
  for (let i = arr.length - 1; i >= 0; i--) res.push(arr[i]);
  console.log(res);
  return res;
}
reverseArray([1, 2, 3, 4, 5]);

function copyArray(arr) {
  let res = [];
  for (let i = 0; i < arr.length; i++) res.push(arr[i]);
  console.log(res);
  return res;
}
copyArray([5, 6, 7]);

function contains(arr, val) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === val) {
      console.log(true);
      return true;
    }
  }
  console.log(false);
  return false;
}
contains([3, 5, 7, 9], 7);

function findIndex(arr, val) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === val) {
      console.log(i);
      return i;
    }
  }
  console.log(-1);
  return -1;
}
findIndex([10, 20, 30, 40], 30);

function frequency(arr, val) {
  let c = 0;
  for (let i = 0; i < arr.length; i++) if (arr[i] === val) c++;
  console.log(c);
  return c;
}
frequency([1, 2, 2, 3, 2, 4], 2);

function isSorted(arr) {
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] < arr[i - 1]) {
      console.log(false);
      return false;
    }
  }
  console.log(true);
  return true;
}
isSorted([2, 4, 6, 8, 10]);

function secondLargest(arr) {
  let max = -Infinity, second = -Infinity;
  for (let x of arr) {
    if (x > max) { second = max; max = x; }
    else if (x > second && x !== max) { second = x; }
  }
  console.log(second);
  return second;
}
secondLargest([10, 5, 20, 8]);

function secondSmallest(arr) {
  let min = Infinity, second = Infinity;
  for (let x of arr) {
    if (x < min) { second = min; min = x; }
    else if (x < second && x !== min) { second = x; }
  }
  console.log(second);
  return second;
}
secondSmallest([10, 5, 20, 8]);

//  Q-71 to 80
function onlyOdd(arr) {
  let res = [];
  for (let x of arr) if (x % 2 !== 0) res.push(x);
  console.log(res);
  return res;
}
onlyOdd([1, 2, 3, 4, 5, 6]);

function removeDuplicates(arr) {
  let res = [];
  for (let x of arr) if (!res.includes(x)) res.push(x);
  console.log(res);
  return res;
}
removeDuplicates([1, 2, 2, 3, 3, 4]);

function concatArrays(a, b) {
  let res = [];
  for (let x of a) res.push(x);
  for (let x of b) res.push(x);
  console.log(res);
  return res;
}
concatArrays([1, 2], [3, 4]);

function intersection(a, b) {
  let res = [];
  for (let x of a) if (b.includes(x) && !res.includes(x)) res.push(x);
  console.log(res);
  return res;
}
intersection([1, 2, 3], [2, 3, 4]);

function rotateRight(arr) {
  if (arr.length === 0) { console.log([]); return []; }
  let res = [arr[arr.length - 1], ...arr.slice(0, -1)];
  console.log(res);
  return res;
}
rotateRight([1, 2, 3, 4]);

function rotateLeft(arr) {
  if (arr.length === 0) { console.log([]); return []; }
  let res = [...arr.slice(1), arr[0]];
  console.log(res);
  return res;
}
rotateLeft([1, 2, 3, 4]);

function countGreaterThanAvg(arr) {
  let sum = 0;
  for (let x of arr) sum += x;
  let avg = sum / arr.length;
  let c = 0;
  for (let x of arr) if (x > avg) c++;
  console.log(c);
  return c;
}
countGreaterThanAvg([10, 20, 30, 40]);

function largestPosSmallestNeg(arr) {
  let lp = null, sn = null;
  for (let x of arr) {
    if (x > 0 && (lp === null || x > lp)) lp = x;
    if (x < 0 && (sn === null || x < sn)) sn = x;
  }
  let res = { largestPositive: lp, smallestNegative: sn };
  console.log(res);
  return res;
}
largestPosSmallestNeg([-5, 10, -2, 8, 3]);

function countZeroOne(arr) {
  let z = 0, o = 0;
  for (let x of arr) { if (x === 0) z++; else o++; }
  let res = { zeros: z, ones: o };
  console.log(res);
  return res;
}
countZeroOne([0, 1, 1, 0, 1, 0]);

function separateEvenOdd(arr) {
  let even = [], odd = [];
  for (let x of arr) { if (x % 2 === 0) even.push(x); else odd.push(x); }
  let res = { even, odd };
  console.log(res);
  return res;
}
separateEvenOdd([1, 2, 3, 4, 5, 6]);

// Q-81 to 90
function squarePattern(n) {
  for (let i = 0; i < n; i++) console.log("* ".repeat(n));
}
squarePattern(4);

function rightTriangle(n) {
  for (let i = 1; i <= n; i++) console.log("* ".repeat(i));
}
rightTriangle(4);

function numberTriangle(n) {
  for (let i = 1; i <= n; i++) {
    let row = "";
    for (let j = 1; j <= i; j++) row += j + " ";
    console.log(row);
  }
}
numberTriangle(4);

function repeatedTriangle(n) {
  for (let i = 1; i <= n; i++) console.log((i + " ").repeat(i));
}
repeatedTriangle(4);

function tables() {
  for (let i = 1; i <= 10; i++) {
    let row = "";
    for (let j = 1; j <= 10; j++) row += i * j + " ";
    console.log(row);
  }
}
tables();

function rowSums(arr) {
  let res = [];
  for (let r of arr) {
    let s = 0;
    for (let x of r) s += x;
    res.push(s);
  }
  console.log(res);
  return res;
}
rowSums([[1,2,3],[4,5,6]]);

function isPerfectSquare(n) {
  let res = Number.isInteger(Math.sqrt(n));
  console.log(res);
  return res;
}
isPerfectSquare(49);

function isArmstrong(n) {
  let t = n, s = 0;
  while (t > 0) { let d = t % 10; s += d * d * d; t = Math.floor(t / 10); }
  let res = s === n;
  console.log(res);
  return res;
}
isArmstrong(153);

function stringLengths(arr) {
  let res = [];
  for (let s of arr) res.push(s.length);
  console.log(res);
  return res;
}
stringLengths(["apple","banana","kiwi"]);

function longestString(arr) {
  let l = "";
  for (let s of arr) if (s.length > l.length) l = s;
  console.log(l);
  return l;
}
longestString(["apple","banana","kiwi"]);

//  Q91 to 100
function freqNumbers(arr) {
  let o = {};
  for (let x of arr) o[x] = (o[x] || 0) + 1;
  console.log(o);
  return o;
}
freqNumbers([1,2,2,3,3,3]);

function mostFrequent(arr) {
  let f = freqNumbers(arr), m = 0, r;
  for (let k in f) if (f[k] > m) { m = f[k]; r = k; }
  console.log(Number(r));
  return Number(r);
}
mostFrequent([1,2,2,3,3,3]);

function charFrequency(str) {
  let o = {};
  for (let c of str) o[c] = (o[c] || 0) + 1;
  console.log(o);
  return o;
}
charFrequency("hello");

function highestMarks(students) {
  let t = students[0];
  for (let s of students) if (s.marks > t.marks) t = s;
  console.log(t.name);
  return t.name;
}
highestMarks([{name:"A",marks:85},{name:"B",marks:92},{name:"C",marks:88}]);

function totalCost(obj) {
  let s = 0;
  for (let k in obj) s += obj[k];
  console.log(s);
  return s;
}
totalCost({pen:10,book:40,bag:50});

function avgMarks(obj) {
  let s = 0, c = 0;
  for (let k in obj) { s += obj[k]; c++; }
  let r = c === 0 ? 0 : s / c;
  console.log(r);
  return r;
}
avgMarks({math:80,sci:90,eng:70});

function objectKeys(obj) {
  let r = [];
  for (let k in obj) r.push(k);
  console.log(r);
  return r;
}
objectKeys({a:1,b:2,c:3});

function objectValues(obj) {
  let r = [];
  for (let k in obj) r.push(obj[k]);
  console.log(r);
  return r;
}
objectValues({a:1,b:2,c:3});

function countPairs(obj) {
  let c = 0;
  for (let k in obj) c++;
  console.log(c);
  return c;
}
countPairs({a:1,b:2,c:3});

function filterAdults(arr) {
  let r = [];
  for (let p of arr) if (p.age > 18) r.push(p);
  console.log(r);
  return r;
}
filterAdults([{name:"Zeel",age:20},{name:"Tapan",age:17}]);
