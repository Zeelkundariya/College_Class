function average3(a,b,c){
    let sum=a;
    for(let i=0;i<b;i++) sum++;
    for(let i=0;i<c;i++) sum++;
    return sum/3;
}
console.log(average3(3,6,9));


function countDiv2or3(n){
    let count=0;
    for(let i=1;i<=n;i++){
        let t1=i, t2=i;
        while(t1>=2) t1-=2;
        while(t2>=3) t2-=3;
        if(t1===0||t2===0) count++;
    }
    return count;
}
console.log(countDiv2or3(10));


function isPerfect(n){
    let sum=0;
    for(let i=1;i<n;i++){
        let t=n;
        while(t>=i) t-=i;
        if(t===0) sum+=i;
    }
    return sum===n;
}
console.log(isPerfect(28));


function isHarshad(n){
    let temp=n,sum=0;
    while(temp>0){
        sum+=temp%10;
        temp=(temp-temp%10)/10;
    }
    let t=n;
    while(t>=sum) t-=sum;
    return t===0;
}
console.log(isHarshad(18));



function middleCharacter(str) {
    let len = str.length;
    let mid = Math.floor(len / 2);

    if (len % 2 === 0) {
        return str[mid - 1] + str[mid];
    } else {
        return str[mid];
    }
}

console.log(middleCharacter("test"));  
