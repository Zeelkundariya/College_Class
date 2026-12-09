// Q161
function countPNZ(arr) {
  let p = 0, n = 0, z = 0;
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] > 0) p++;
    else if (arr[i] < 0) n++;
    else z++;
  }
  return { positives: p, negatives: n, zeros: z };
}
console.log(countPNZ([1, -2, 0, 5, -3]));

// Q162
function tripleArray(arr) {
  let res = [];
  for (let i = 0; i < arr.length; i++) {
    res.push(arr[i] * 3);
  }
  return res;
}
console.log(tripleArray([1, 2, 3]));

// Q163
function absArray(arr) {
  let res = [];
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] < 0) res.push(-arr[i]);
    else res.push(arr[i]);
  }
  return res;
}
console.log(absArray([-1, 2, -3]));

// Q164
function allEven(arr) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] % 2 !== 0) return false;
  }
  return true;
}
console.log(allEven([2, 4, 6]));

// Q165
function anyEven(arr) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] % 2 === 0) return true;
  }
  return false;
}
console.log(anyEven([1, 3, 5]));

// Q166
function allPositive(arr) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] <= 0) return false;
  }
  return true;
}
console.log(allPositive([1, 2, 3]));

// Q167
function countGreater(arr, k) {
  let c = 0;
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] > k) c++;
  }
  return c;
}
console.log(countGreater([1, 5, 7, 2], 4));

// Q168
function indexOfMax(arr) {
  let max = arr[0], idx = 0;
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] > max) {
      max = arr[i];
      idx = i;
    }
  }
  return idx;
}
console.log(indexOfMax([3, 7, 2, 7]));

// Q169
function indexOfMin(arr) {
  let min = arr[0], idx = 0;
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] < min) {
      min = arr[i];
      idx = i;
    }
  }
  return idx;
}
console.log(indexOfMin([3, 7, 2, 2]));

// Q170
function hasDuplicate(arr) {
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[i] === arr[j]) return true;
    }
  }
  return false;
}
console.log(hasDuplicate([1, 2, 3, 1]));

// Q171
function uniqueArray(arr) {
  let res = [];
  for (let i = 0; i < arr.length; i++) {
    let found = false;
    for (let j = 0; j < res.length; j++) {
      if (arr[i] === res[j]) found = true;
    }
    if (!found) res.push(arr[i]);
  }
  return res;
}
console.log(uniqueArray([1, 2, 2, 3, 3, 3]));

// Q172
function strictlyIncreasing(arr) {
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] <= arr[i - 1]) return false;
  }
  return true;
}
console.log(strictlyIncreasing([1, 2, 3, 4]));

// Q173
function moveNegatives(arr) {
  let res = [];
  for (let i = 0; i < arr.length; i++) if (arr[i] < 0) res.push(arr[i]);
  for (let i = 0; i < arr.length; i++) if (arr[i] >= 0) res.push(arr[i]);
  return res;
}
console.log(moveNegatives([1, -2, 3, -4, 0]));

// Q174
function maxDifference(arr) {
  let max = arr[0], min = arr[0];
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] > max) max = arr[i];
    if (arr[i] < min) min = arr[i];
  }
  return max - min;
}
console.log(maxDifference([1, 5, 3, 9]));

// Q175
function evenIndexElements(arr) {
  let res = [];
  for (let i = 0; i < arr.length; i += 2) {
    res.push(arr[i]);
  }
  return res;
}
console.log(evenIndexElements([10, 20, 30, 40, 50]));

// Q176
function oddIndexElements(arr) {
  let res = [];
  for (let i = 1; i < arr.length; i += 2) {
    res.push(arr[i]);
  }
  return res;
}
console.log(oddIndexElements([10, 20, 30, 40, 50]));

// Q177
function countLongStrings(arr) {
  let c = 0;
  for (let i = 0; i < arr.length; i++) {
    if (arr[i].length > 3) c++;
  }
  return c;
}
console.log(countLongStrings(["hi", "hello", "hey", "Java"]));

// Q178
function firstChars(arr) {
  let res = [];
  for (let i = 0; i < arr.length; i++) {
    res.push(arr[i][0]);
  }
  return res;
}
console.log(firstChars(["apple", "banana", "cherry"]));

// Q179
function removeEmpty(arr) {
  let res = [];
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] !== "") res.push(arr[i]);
  }
  return res;
}
console.log(removeEmpty(["a", "", "b", "", "c"]));

// Q180
function sumEven(arr) {
  let sum = 0;
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] % 2 === 0) sum += arr[i];
  }
  return sum;
}
console.log(sumEven([1, 2, 3, 4, 5]));
