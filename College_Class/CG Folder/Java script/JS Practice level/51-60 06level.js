//Q-1


var array = [1,2,3,4,5,6,7,8,9,10];

//method - 
//01 using for loop
function printAll(array) {
    for (let i = 0; i < array.length; i++) {
        console.log(array[i]);
    }
}
printAll(array)




//Q-2

var array = [1,-2,3,4,5,6,7,8,9,10];
var sum = 0;

function printAll(array) {
    for (let i = 0; i < array.length; i++) {
        sum += array[i]
    }
    console.log(sum);
}
printAll(array)



//Q-3

var array = [1,2,3,4,5,6,7,81,9,10];
var max = array[0];

function printAll(array) {
    for (let i = 0; i < array.length; i++) {
        if(max < array[i]){
            max = array[i]
        }
    }
    console.log(max);
}
printAll(array)





//Q-4

var array = [1,-2,3,4,5,6,7,81,9,10];
var min = array[0];

function printAll(array) {
    for (let i = 0; i < array.length; i++) {
        if(min > array[i]){
            min = array[i]
        }
    }
    console.log(min);
}
printAll(array)



//Q-5

var array = [1,2,3,4,5,6,7,81,90,10];
var count = 0;

function printAll(array) {
    for (let i = 0; i < array.length; i++) {
        if(array[i]%2==0){
            count++;
        }
    }
    console.log(count);
}
printAll(array)




//Q-6

var array = [1,21,3,31,5,6,7,81,90,10];
var count = 0;

function printAll(array) {
    for (let i = 0; i < array.length; i++) {
        if(array[i]%2!=0){
            count++;
        }
    }
    console.log(count);
}
printAll(array)



//Q-7

var array = [1,-2,3,-4,5,-6,7,-81,90,10];
var result = [];

function printAll(array) {
    for (let i = 0; i < array.length; i++) {
        if(array[i]>0){
            // console.log(array[i]);
            result.push(array[i]);
        }
    }
    return result.join(" ");
}
console.log(printAll(array))





//Q-8

var array = [1,-2,3,-4,5,-6,7,-81,90,10];
var result = [];

function printAll(array) {
    for (let i = 0; i < array.length; i++) {
        if(array[i]<0){
            result.push(array[i])
        }
    }
    return result.join(" ");
}
console.log(printAll(array))






//Q-9

var array = [1,12,3,4,5,26,7,81,90,10];

function printAll(array) {
    for (let i = 0; i < array.length; i++) {
        if(array[i]>10){
            console.log(array[i]);
        }
    }
}
printAll(array)





//Q-10


var array = [1,2,3,4,5,6,7,8,9,10];
var sum = 0;
var average = 0;

function printAll(array) {
    for (let i = 0; i < array.length; i++) {
        sum += array[i];
        average = sum/array.length;
    }
    console.log(average);
}
printAll(array);

