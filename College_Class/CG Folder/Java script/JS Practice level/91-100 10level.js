//Q-1
//Method-1
//using loop

function frequency(arr) {
  let result = {};

  for (let i = 0; i < arr.length; i++) {
    let num = arr[i];

    if (result[num]) {
      result[num]++;
    } else {
      result[num] = 1;
    }
  }

  return result;
}

console.log(frequency([1, 2, 2, 3])); 
console.log(frequency([5, 5, 5]));    





//Method-2
//using object


function frequency(arr) {
  let obj = {};

  for (let num of arr) {
    obj[num] = (obj[num] || 0) + 1;
  }

  return obj;
}

console.log(frequency([9, 6, 4, 7]));
console.log(frequency([4, 2, 4])); 




//Q-2 
//Method-1
//using for object + loop

function mostFrequent(arr) {
  let freq = {};
  let max = 0;
  let result;

  for (let i = 0; i < arr.length; i++) {
    let num = arr[i];
    freq[num] = (freq[num] || 0) + 1;

    if (freq[num] > max) {
      max = freq[num];
      result = num;
    }
  }

  return result;
}

console.log(mostFrequent([1, 2, 2, 3]));   
console.log(mostFrequent([4, 4, 1, 1, 4]));
console.log(mostFrequent([7]));            





//Q-3
//Method-1
//using object + loop

function charFrequency(str) {
  let freq = {};

  for (let i = 0; i < str.length; i++) {
    let ch = str[i];
    freq[ch] = (freq[ch] || 0) + 1;
  }

  return freq;
}

console.log(charFrequency("zeel"));    
console.log(charFrequency("kundariya"));  



//Q-4
//Method-
//using for loop

function highestMarks(students) {
  let topStudent = students[0];

  for (let i = 1; i < students.length; i++) {
    if (students[i].marks > topStudent.marks) {
      topStudent = students[i];
    }
  }

  return topStudent; 
}

const students = [
  { name: "A", marks: 50 },
  { name: "B", marks: 80 },
  { name: "C", marks: 70 }
];

console.log(highestMarks(students)); 





//Q-5
//Method-1
//Using for...in


function totalCost(products) {
  let total = 0;

  for (let item in products) {
    total += products[item];
  }

  return total;
}

console.log(totalCost({ apple: 50, banana: 20, mango: 30 })); 
console.log(totalCost({ pen: 10, pencil: 5 }));             
console.log(totalCost({}));              






//Q-6 
//Method -1
// using for in

function averageMarks(marksObj) {
  let sum = 0;
  let count = 0;

  for (let subject in marksObj) {
    sum += marksObj[subject];
    count++;
  }

  return count === 0 ? 0 : sum / count;
}

console.log(averageMarks({ math: 80, science: 90, english: 70 })); 
console.log(averageMarks({ only: 100 }));                         
console.log(averageMarks({}));                                    



//Q-7
// Method-1
// using for in

function getKeys(obj) {
  let keys = [];

  for (let key in obj) {
    keys.push(key);
  }

  return keys;
}

console.log(getKeys({ a: 1, b: 2, c: 3 }));    
console.log(getKeys({ name: "Neel", age: 25 }));



//Q-8
//Method-1
//using for in


function getValues(obj) {
  let result = [];

  for (let key in obj) {
    result.push(obj[key]);
  }

  return result;
}

console.log(getValues({ a: 1, b: 2, c: 3 }));       
console.log(getValues({ name: "Neel", age: 25 })); 






//Q-9
//Method-1
//using for in

function countProperties(obj) {
  let count = 0;

  for (let key in obj) {
    count++;
  }

  return count;
}

console.log(countProperties({ a: 1, b: 2, c: 3 }));
console.log(countProperties({ x: 10 }));       





//Q-10
//Method-1
//using for loop

function filterAdults(people) {
  let adults = [];

  for (let i = 0; i < people.length; i++) {
    if (people[i].age > 18) {
      adults.push(people[i]);
    }
  }

  return adults;
}

console.log(filterAdults([
  { name: "A", age: 17 },
  { name: "B", age: 20 },
  { name: "C", age: 18 }
])); 


