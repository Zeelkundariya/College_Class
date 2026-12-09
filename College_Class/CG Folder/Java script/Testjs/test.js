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

// Q181
function sumOdd(arr) {
  let sum = 0;
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] % 2 !== 0) sum += arr[i];
  }
  return sum;
}
console.log(sumOdd([1, 2, 3, 4, 5]));

// Q182
function swap(arr, i, j) {
  let temp = arr[i];
  arr[i] = arr[j];
  arr[j] = temp;
  return arr;
}
console.log(swap([1, 2, 3, 4], 1, 3));

// Q183
function rotateRight(arr, k) {
  let n = arr.length;
  k = k % n;
  let res = [];
  for (let i = n - k; i < n; i++) res.push(arr[i]);
  for (let i = 0; i < n - k; i++) res.push(arr[i]);
  return res;
}
console.log(rotateRight([1, 2, 3, 4, 5], 1));

// Q184
function rotateLeft(arr, k) {
  let n = arr.length;
  k = k % n;
  let res = [];
  for (let i = k; i < n; i++) res.push(arr[i]);
  for (let i = 0; i < k; i++) res.push(arr[i]);
  return res;
}
console.log(rotateLeft([1, 2, 3, 4, 5], 1));

// Q185
function mergeSorted(a, b) {
  let i = 0, j = 0, res = [];
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) {
      res.push(a[i]);
      i++;
    } else {
      res.push(b[j]);
      j++;
    }
  }
  while (i < a.length) res.push(a[i++]);
  while (j < b.length) res.push(b[j++]);
  return res;
}
console.log(mergeSorted([1, 3, 5], [2, 4, 6]));

// Q186
function bubbleSort(arr) {
  for (let i = 0; i < arr.length; i++) {
    for (let j = 0; j < arr.length - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        let t = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = t;
      }
    }
  }
  return arr;
}
console.log(bubbleSort([3, 1, 4, 2]));

// Q187
function selectionSort(arr) {
  for (let i = 0; i < arr.length; i++) {
    let min = i;
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[j] < arr[min]) min = j;
    }
    let t = arr[i];
    arr[i] = arr[min];
    arr[min] = t;
  }
  return arr;
}
console.log(selectionSort([3, 1, 4, 2]));

// Q188
function insertionSort(arr) {
  for (let i = 1; i < arr.length; i++) {
    let key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = key;
  }
  return arr;
}
console.log(insertionSort([3, 1, 4, 2]));

// Q189
function kthSmallest(arr, k) {
  let sorted = bubbleSort([...arr]);
  return sorted[k - 1];
}
console.log(kthSmallest([7, 10, 4, 3, 20, 15], 3));

// Q190
function kthLargest(arr, k) {
  let sorted = bubbleSort([...arr]);
  return sorted[sorted.length - k];
}
console.log(kthLargest([7, 10, 4, 3, 20, 15], 2));

// Q191
function binarySearch(arr, target) {
  let l = 0, r = arr.length - 1;
  while (l <= r) {
    let mid = Math.floor((l + r) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) l = mid + 1;
    else r = mid - 1;
  }
  return -1;
}
console.log(binarySearch([1, 3, 5, 7, 9], 5));

// Q192
function countOccurrences(arr, target) {
  let c = 0;
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) c++;
  }
  return c;
}
console.log(countOccurrences([1, 2, 2, 2, 3], 2));

// Q193
function hasPairSum(arr, target) {
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[i] + arr[j] === target) return true;
    }
  }
  return false;
}
console.log(hasPairSum([1, 2, 3, 4], 5));

// Q194
function hasTripletSum(arr, target) {
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      for (let k = j + 1; k < arr.length; k++) {
        if (arr[i] + arr[j] + arr[k] === target) return true;
      }
    }
  }
  return false;
}
console.log(hasTripletSum([1, 2, 3, 4, 5], 9));

// Q195
function maxSubarraySum(arr) {
  let max = arr[0];
  for (let i = 0; i < arr.length; i++) {
    let sum = 0;
    for (let j = i; j < arr.length; j++) {
      sum += arr[j];
      if (sum > max) max = sum;
    }
  }
  return max;
}
console.log(maxSubarraySum([1, -2, 3, 4, -1]));

// Q196
function maxSubarrayK(arr, k) {
  let max = -Infinity;
  for (let i = 0; i <= arr.length - k; i++) {
    let sum = 0;
    for (let j = i; j < i + k; j++) sum += arr[j];
    if (sum > max) max = sum;
  }
  return max;
}
console.log(maxSubarrayK([1, 2, 3, 4, 5], 2));

// Q197
function firstNonRepeating(str) {
  for (let i = 0; i < str.length; i++) {
    let count = 0;
    for (let j = 0; j < str.length; j++) {
      if (str[i] === str[j]) count++;
    }
    if (count === 1) return str[i];
  }
  return null;
}
console.log(firstNonRepeating("swiss"));

// Q198
function firstRepeating(str) {
  for (let i = 0; i < str.length; i++) {
    for (let j = 0; j < i; j++) {
      if (str[i] === str[j]) return str[i];
    }
  }
  return null;
}
console.log(firstRepeating("swiss"));

// Q199
function removeConsecutiveDuplicates(str) {
  let res = "";
  for (let i = 0; i < str.length; i++) {
    if (i === 0 || str[i] !== str[i - 1]) res += str[i];
  }
  return res;
}
console.log(removeConsecutiveDuplicates("aaabbcddd"));

// Q200
function removeConsecutiveArray(arr) {
  let res = [];
  for (let i = 0; i < arr.length; i++) {
    if (i === 0 || arr[i] !== arr[i - 1]) res.push(arr[i]);
  }
  return res;
}
console.log(removeConsecutiveArray(["a", "a", "b", "b", "a"]));
