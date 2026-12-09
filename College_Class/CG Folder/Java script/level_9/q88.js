var number = 1634;
let count = 0;
let temp=0;
let res=0;
for (let i = number; i > 0; i=Math.floor(i/10)) {
    count++;
}
for (let i = number; i > 0; i=Math.floor(i/10)) {
    temp = i%10;
    res += temp**count;
}
console.log(res);
console.log(count);