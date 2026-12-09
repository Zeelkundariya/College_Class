let arr1 = [1, 2, 3, 4, 5, 12, -2, -7, 20];


// Q51. Print All Elements of an Array
function printArray(arr) {
    for (let i = 0; i < arr.length; i++) {
        console.log(arr[i]);
    }
}
printArray(arr1);


// Q52. Sum of Array Elements
function sumArray(arr) {
    let sum = 0;
    for (let i = 0; i < arr.length; i++) {
        sum += arr[i];
    }
    return sum;
}
console.log("Sum:", sumArray(arr1));

// Q53. Maximum in Array
function maxArray(arr) {
    let max = arr[0];
    for (let i = 1; i < arr.length; i++) {
        if (arr[i] > max) {
            max = arr[i];
        }
    }
    return max;
}
console.log("Max:", maxArray(arr1));

// Q54. Minimum in Array
function minArray(arr) {
    let min = arr[0];
    for (let i = 1; i < arr.length; i++) {
        if (arr[i] < min) {
            min = arr[i];
        }
    }
    return min;
}
console.log("Min:", minArray(arr1));

// Q55. Count Even Numbers in Array
function countEven(arr) {
    let count = 0;
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] % 2 === 0) {
            count++;
        }
    }
    return count;
}
console.log("Even count:", countEven(arr1));

// Q56. Count Odd Numbers in Array
function countOdd(arr) {
    let count = 0;
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] % 2 !== 0) {
            count++;
        }
    }
    return count;
}
console.log("Odd count:", countOdd(arr1));

// Q57. Print Only Positive Numbers
function printPositive(arr) {
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] > 0) {
            console.log(arr[i]);
        }
    }
}
console.log("Positive numbers:");
printPositive(arr1);

// Q58. Print Only Negative Numbers
function printNegative(arr) {
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] < 0) {
            console.log(arr[i]);
        }
    }
}
console.log("Negative numbers:");
printNegative(arr1);

// Q59. Print Elements Greater than 10
function printGreaterThanTen(arr) {
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] > 10) {
            console.log(arr[i]);
        }
    }
}
console.log("Greater than 10:");
printGreaterThanTen(arr1);

// Q60. Average of Array Elements
function averageArray(arr) {
    if (arr.length === 0) return 0;
    let sum = 0;
    for (let i = 0; i < arr.length; i++) {
        sum += arr[i];
    }
    return sum / arr.length;
}
console.log("Average:", averageArray(arr1));

/////////////////////////////////////////////////////

let arr = [10, 5, 8, 20];

// Q61. Double Each Element
function doubleElements(arr) {
    let result = [];
    for (let i = 0; i < arr.length; i++) {
        result.push(arr[i] * 2);
    }
    console.log(result);
}
doubleElements(arr);

// Q62. Square Each Element
function squareElements(arr) {
    let result = [];
    for (let i = 0; i < arr.length; i++) {
        result.push(arr[i] * arr[i]);
    }
    console.log(result);
}
squareElements(arr);

// Q63. Reverse Array into New Array
function reverseArray(arr) {
    let result = [];
    for (let i = arr.length - 1; i >= 0; i--) {
        result.push(arr[i]);
    }
    console.log(result);
}
reverseArray(arr);

// Q64. Copy Array
function copyArray(arr) {
    let copy = [];
    for (let i = 0; i < arr.length; i++) {
        copy.push(arr[i]);
    }
    console.log(copy);
}
copyArray(arr);

// Q65. Check if Array Contains a Value
function contains(arr, val) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === val) {
      return true;
    }
  }
  return false;
}
// Q66. Find Index of a Value
function findIndex(arr, val) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === val) {
      return i;
    }
  }
  return -1;
}
// Q67. Frequency of a Value
function frequencyOfValue(arr, value) {
    let count = 0;
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] === value) count++;
    }
    console.log(count);
}
frequencyOfValue([1, 2, 2, 3, 2], 2);

// Q68. Check if Array is Sorted (Increasing)
function isSorted(arr) {
    let sorted = true;
    for (let i = 1; i < arr.length; i++) {
        if (arr[i] < arr[i - 1]) {
            sorted = false;
            break;
        }
    }
    console.log(sorted);
}
isSorted([1, 2, 2, 3]);

// Q69. Second Largest Element
function secondLargest(arr) {
    let max = -Infinity, secondMax = -Infinity;
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] > max) {
            secondMax = max;
            max = arr[i];
        } else if (arr[i] > secondMax && arr[i] !== max) {
            secondMax = arr[i];
        }
    }
    console.log(secondMax);
}
secondLargest(arr);

// Q70. Second Smallest Element
function secondSmallest(arr) {
    let min = Infinity, secondMin = Infinity;
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] < min) {
            secondMin = min;
            min = arr[i];
        } else if (arr[i] < secondMin && arr[i] !== min) {
            secondMin = arr[i];
        }
    }
    console.log(secondMin);
}
secondSmallest(arr);

//////////////////////////////////////////////////////////////

// Q71. Remove Even Numbers (Keep Only Odd)
function keepOdd(arr) {
    let result = [];
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] % 2 !== 0) result.push(arr[i]);
    }
    console.log(result);
}
keepOdd([1, 2, 3, 4, 5]);

// Q72. Remove Duplicates
function removeDuplicates(arr) {
    let result = [];
    for (let i = 0; i < arr.length; i++) {
        let found = false;
        for (let j = 0; j < result.length; j++) {
            if (arr[i] === result[j]) {
                found = true;
                break;
            }
        }
        if (!found) result.push(arr[i]);
    }
    console.log(result);
}
removeDuplicates([1, 2, 2, 3, 3, 3]);

// Q73. Concatenate Two Arrays
function concatArrays(arr1, arr2) {
    let result = [];
    for (let i = 0; i < arr1.length; i++) result.push(arr1[i]);
    for (let i = 0; i < arr2.length; i++) result.push(arr2[i]);
    console.log(result);
}
concatArrays([1, 2], [3, 4]);

// Q74. Intersection of Two Arrays
let arr = [1,2,2,2,3];
let arr2 = [1,2,3];
let res = [];

for (let i = 0; i < arr.length; i++) {
    for (let j = 0; j < arr2.length; j++) {
        if(arr[i] == arr2[j])
        {
            res.push(arr[i]);
            break;
        }
        else{
            continue;
        }
    }
}
console.log(res);
// Q75. Rotate Array Right by 1
function rotateRight(arr) {
    if (arr.length === 0) return console.log([]);
    let result = [arr[arr.length - 1]];
    for (let i = 0; i < arr.length - 1; i++) result.push(arr[i]);
    console.log(result);
}
rotateRight([1, 2, 3, 4]);

// Q76. Rotate Array Left by 1
function rotateLeft(arr) {
    if (arr.length === 0) return console.log([]);
    let result = [];
    for (let i = 1; i < arr.length; i++) result.push(arr[i]);
    result.push(arr[0]);
    console.log(result);
}
rotateLeft([1, 2, 3, 4]);

// Q77. Count Elements Greater than Average
function countGreaterThanAverage(arr) {
    let sum = 0;
    for (let i = 0; i < arr.length; i++) sum += arr[i];
    let avg = sum / arr.length;

    let count = 0;
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] > avg) count++;
    }
    console.log(count);
}
countGreaterThanAverage([1, 2, 3, 4, 5]);

// Q78. Largest Positive and Smallest Negative
function largestPosSmallestNeg(arr) {
    let maxPos = null;
    let minNeg = null;

    for (let i = 0; i < arr.length; i++) {
        if (arr[i] > 0 && (maxPos === null || arr[i] > maxPos)) {
            maxPos = arr[i];
        }
        if (arr[i] < 0 && (minNeg === null || arr[i] < minNeg)) {
            minNeg = arr[i];
        }
    }
    console.log(maxPos, minNeg);
}
largestPosSmallestNeg([-5, -1, 3, 7, -2]);

// Q79. Count 0s and 1s in Binary Array
function countBinary(arr) {
    let zeros = 0, ones = 0;
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] === 0) zeros++;
        else ones++;
    }
    console.log("zeros =", zeros, "ones =", ones);
}
countBinary([0, 1, 0, 1, 1]);

// Q80. Separate Even and Odd into Two Arrays
function separateEvenOdd(arr) {
    let evens = [], odds = [];
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] % 2 === 0) evens.push(arr[i]);
        else odds.push(arr[i]);
    }
    console.log("evens =", evens, "odds =", odds);
}
separateEvenOdd([1, 2, 3, 4, 5]);
/////////////////////////////////////////////////////////////////////////////
// Q81 — Square Pattern
function squarePattern(n) {
  for (let i = 0; i < n; i++) {
    console.log("* ".repeat(n));
  }
}

squarePattern(4);
console.log("");


// Q82 — Right Triangle Pattern
function rightTriangle(n) {
  for (let i = 1; i <= n; i++) {
    console.log("* ".repeat(i));
  }
}

rightTriangle(4);
console.log("");


// Q83 — Number Triangle
function numberTriangle(n) {
  for (let i = 1; i <= n; i++) {
    let row = "";
    for (let j = 1; j <= i; j++) {
      row += j + " ";
    }
    console.log(row);
  }
}

numberTriangle(4);
console.log("");


// Q84 — Repeated Number Triangle
function repeatedTriangle(n) {
  for (let i = 1; i <= n; i++) {
    console.log((i + " ").repeat(i));
  }
}

repeatedTriangle(4);
console.log("");


// Q85 — Multiplication Tables
function tables() {
  for (let i = 1; i <= 10; i++) {
    let row = "";
    for (let j = 1; j <= 10; j++) {
      row += i * j + " ";
    }
    console.log(row);
  }
}

tables();

// Q86. Sum of Each Row in 2D Array
function rowSums(matrix) {
    let result = [];
    for (let i = 0; i < matrix.length; i++) {
        let sum = 0;
        for (let j = 0; j < matrix[i].length; j++) {
            sum += matrix[i][j];
        }
        result.push(sum);
    }
    console.log(result);
}
rowSums([[1, 2, 3], [4, 5, 6]]);

// Q87. Check Perfect Square
function isPerfectSquare(n) {
    let i = 1;
    while (i * i <= n) {
        if (i * i === n) {
            console.log(true);
            return;
        }
        i++;
    }
    console.log(false);
}
isPerfectSquare(16);

// Q88. Armstrong Number (3-digit)
function isArmstrong(n) {
    let temp = n, sum = 0;
    while (temp > 0) {
        let digit = temp % 10;
        sum += digit * digit * digit;
        temp = Math.floor(temp / 10);
    }
    console.log(sum === n);
}
isArmstrong(153);

// Q89. Length of Each String in Array
function stringLengths(arr) {
    let result = [];
    for (let i = 0; i < arr.length; i++) {
        result.push(arr[i].length);
    }
    console.log(result);
}
stringLengths(["hi", "hello", "a"]);

// Q90. Longest String in Array
function longestString(arr) {
    if (arr.length === 0) return console.log(null);

    let longest = arr[0];
    for (let i = 1; i < arr.length; i++) {
        if (arr[i].length > longest.length) {
            longest = arr[i];
        }
    }
    console.log(longest);
}
longestString(["hi", "hello", "hey"]);
/////////////////////////////////////////////////////////////////

// Q91. Frequency of Numbers in Array
function numberFrequency(arr) {
    let freq = {};
    for (let i = 0; i < arr.length; i++) {
        let num = arr[i];
        if (freq[num] === undefined) {
            freq[num] = 1;
        } else {
            freq[num]++;
        }
    }
    console.log(freq);
}
numberFrequency([1, 2, 2, 3]);

// Q92. Most Frequent Number in Array

function frequency(arr) {
  let obj = {};

  for (let num of arr) {
    obj[num] = (obj[num] || 0) + 1;
  }

  return obj;
  console.log(frequency([9, 6, 4, 7]));

}

// Q93. Character Frequency in String
function charFrequency(str) {
    let freq = {};
    for (let i = 0; i < str.length; i++) {
        let ch = str[i];
        freq[ch] = (freq[ch] || 0) + 1;
    }
    console.log(freq);
}
charFrequency("hello");

// Q94. Highest Marks from Students
function highestMarks(students) {
    if (students.length === 0) return console.log(null);

    let top = students[0];
    for (let i = 1; i < students.length; i++) {
        if (students[i].marks > top.marks) {
            top = students[i];
        }
    }
    console.log(top.name);
}
highestMarks([
    { name: "A", marks: 50 },
    { name: "B", marks: 80 },
    { name: "C", marks: 70 }
]);

// Q95. Total Cost from Product Price Object
function totalCost(obj) {
    let sum = 0;
    for (let key in obj) {
        sum += obj[key];
    }
    console.log(sum);
}
totalCost({ apple: 50, banana: 20, mango: 30 });

// Q96. Average Marks from Subject-Marks Object
function averageMarks(obj) {
    let sum = 0, count = 0;
    for (let key in obj) {
        sum += obj[key];
        count++;
    }
    console.log(count === 0 ? 0 : sum / count);
}
averageMarks({ math: 80, science: 90, english: 70 });

// Q97. Print All Keys of Object
function objectKeys(obj) {
    let keys = [];
    for (let key in obj) {
        keys.push(key);
    }
    console.log(keys);
}
objectKeys({ name: "Neel", age: 25 });

// Q98. Print All Values of Object
function objectValues(obj) {
    let values = [];
    for (let key in obj) {
        values.push(obj[key]);
    }
    console.log(values);
}
objectValues({ a: 1, b: 2, c: 3 });

// Q99. Count Key-Value Pairs in Object
function countProperties(obj) {
    let count = 0;
    for (let key in obj) count++;
    console.log(count);
}
countProperties({ a: 1, b: 2, c: 3 });

// Q100. Filter Adults from Array of People
function filterAdults(people) {
    let result = [];
    for (let i = 0; i < people.length; i++) {
        if (people[i].age > 18) result.push(people[i]);
    }
    console.log(result);
}
filterAdults([
    { name: "A", age: 17 },
    { name: "B", age: 20 },
    { name: "C", age: 18 }
]);



