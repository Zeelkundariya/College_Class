// Q101
function square(n){
    let result = 0;
    for(let i=0;i<Math.abs(n);i++) result += Math.abs(n);
    return result;
}
console.log(square(5));

// Q102
function sumTwo(a,b){
    let sum = a;
    for(let i=0;i<b;i++) sum++;
    return sum;
}
console.log(sumTwo(5,7));

// Q103
function greet(name){
    let msg = "Hello, ";
    for(let i=0;i<name.length;i++) msg += name[i];
    msg += "!";
    return msg;
}
console.log(greet("Neel"));

// Q104
function isEven(n){
    let t=n;
    while(t>=2) t-=2;
    return t===0;
}
console.log(isEven(4));

// Q105
function isOdd(n){
    let t=n;
    while(t>=2) t-=2;
    return t===1;
}
console.log(isOdd(5));

// Q106
function between1and100(n){
    for(let i=1;i<=100;i++) if(i===n) return true;
    return false;
}
console.log(between1and100(50));

// Q107
function isGreater(a,b){
    while(a!==b){
        if(a>b) return true;
        else return false;
    }
    return false;
}
console.log(isGreater(10,5));

// Q108
function isLengthGreater5(str){
    let c=0;
    for(let i=0;i<str.length;i++) c++;
    return c>5;
}
console.log(isLengthGreater5("javascript"));

// Q109
function firstChar(str){
    for(let i=0;i<str.length;i++) return str[i];
}
console.log(firstChar("hello"));

// Q110
function lastChar(str){
    let last;
    for(let i=0;i<str.length;i++) last=str[i];
    return last;
}
console.log(lastChar("hello"));

// Q111
function longerString(a,b){
    let c1=0,c2=0;
    for(let i=0;i<a.length;i++) c1++;
    for(let i=0;i<b.length;i++) c2++;
    if(c1>=c2) return a;
    return b;
}
console.log(longerString("hi","hello"));

// Q112
function average3(a,b,c){
    let sum=a;
    for(let i=0;i<b;i++) sum++;
    for(let i=0;i<c;i++) sum++;
    return sum/3;
}
console.log(average3(3,6,9));

// Q113
function signOfNumber(n){
    if(n===0) return "zero";
    while(n!==0){
        if(n>0) return "positive";
        else return "negative";
    }
}
console.log(signOfNumber(-3));

// Q114
function canVote(age){
    for(let i=18;i<=age;i++) if(i===age) return true;
    return false;
}
console.log(canVote(20));

// Q115
function hoursToMinutes(h){
    let m=0;
    for(let i=0;i<h;i++) for(let j=0;j<60;j++) m++;
    return m;
}
console.log(hoursToMinutes(2));

// Q116
function minutesToSeconds(m){
    let s=0;
    for(let i=0;i<m;i++) for(let j=0;j<60;j++) s++;
    return s;
}
console.log(minutesToSeconds(3));

// Q117
function cToF(c){
    let f=c*9;
    f=f/5;
    f+=32;
    return f;
}
console.log(cToF(25));

// Q118
function fToC(f){
    f-=32;
    f=f*5;
    f=f/9;
    return f;
}
console.log(fToC(212));

// Q119
function triangleArea(b,h){
    let area=0;
    for(let i=0;i<b;i++) area+=h;
    return area/2;
}
console.log(triangleArea(10,5));

// Q120
function circleArea(r){
    let area=0;
    for(let i=0;i<r;i++) area+=r;
    return area*3.14;
}
console.log(circleArea(3));

// Q121
function multipleOf10(n){
    let t=n;
    while(t>=10) t-=10;
    return t===0;
}
console.log(multipleOf10(20));

// Q122
function minTwo(a,b){
    while(a!==b){
        if(a<b) return a;
        else return b;
    }
    return a;
}
console.log(minTwo(5,9));

// Q123
function minThree(a,b,c){
    let min=a;
    if(b<min) min=b;
    if(c<min) min=c;
    return min;
}
console.log(minThree(3,7,5));

// Q124
function printDown(n){
    let res="";
    for(let i=n;i>=1;i--) res+=i+" ";
    return res;
}
console.log(printDown(5));

// Q125
function sumEven(n){
    let sum=0;
    for(let i=1;i<=n;i++){
        let t=i;
        while(t>=2) t-=2;
        if(t===0) sum+=i;
    }
    return sum;
}
console.log(sumEven(6));

// Q126
function sumOdd(n){
    let sum=0;
    for(let i=1;i<=n;i++){
        let t=i;
        while(t>=2) t-=2;
        if(t===1) sum+=i;
    }
    return sum;
}
console.log(sumOdd(5));

// Q127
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

// Q128
function countDiv10(n){
    let count=0;
    for(let i=1;i<=n;i++){
        let t=i;
        while(t>=10) t-=10;
        if(t===0) count++;
    }
    return count;
}
console.log(countDiv10(20));

// Q129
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

// Q130
function isCoprime(a,b){
    let min=a<b?a:b;
    for(let i=min;i>=1;i--){
        let t1=a,t2=b;
        while(t1>=i) t1-=i;
        while(t2>=i) t2-=i;
        if(t1===0&&t2===0) return i===1;
    }
}
console.log(isCoprime(8,15));

// Q131
function largestDigit(n){
    let max=0;
    while(n>0){
        let d=n%10;
        if(d>max) max=d;
        n=(n-d)/10;
    }
    return max;
}
console.log(largestDigit(5823));

// Q132
function smallestDigit(n){
    let min=9;
    while(n>0){
        let d=n%10;
        if(d<min) min=d;
        n=(n-d)/10;
    }
    return min;
}
console.log(smallestDigit(5823));

// Q133
function countEvenDigits(n){
    let c=0;
    while(n>0){
        let d=n%10;
        let t=d;
        while(t>=2) t-=2;
        if(t===0) c++;
        n=(n-d)/10;
    }
    return c;
}
console.log(countEvenDigits(1234));

// Q134
function countOddDigits(n){
    let c=0;
    while(n>0){
        let d=n%10;
        let t=d;
        while(t>=2) t-=2;
        if(t===1) c++;
        n=(n-d)/10;
    }
    return c;
}
console.log(countOddDigits(1234));

// Q135
function absDiff(a,b){
    while(a>b) return a-b;
    while(b>a) return b-a;
    return 0;
}
console.log(absDiff(10,3));

// Q136
function is3Digit(n){
    let c=0;
    while(n>0){
        n=(n-n%10)/10;
        c++;
    }
    return c===3;
}
console.log(is3Digit(150));

// Q137
function sumSquares(n){
    let sum=0;
    for(let i=1;i<=n;i++){
        let sq=0;
        for(let j=0;j<i;j++) sq+=i;
        sum+=sq;
    }
    return sum;
}
console.log(sumSquares(4));

// Q138
function sumCubes(n){
    let sum=0;
    for(let i=1;i<=n;i++){
        let sq=0;
        for(let j=0;j<i;j++) sq+=i;
        let cube=0;
        for(let k=0;k<i;k++) cube+=sq;
        sum+=cube;
    }
    return sum;
}
console.log(sumCubes(3));

// Q139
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

// Q140
function isAutomorphic(n){
    let sq=0;
    for(let i=0;i<n;i++) sq+=n;
    let a=n,b=sq;
    while(a>0){
        if(a%10!==b%10) return false;
        a=(a-a%10)/10;
        b=(b-b%10)/10;
    }
    return true;
}
console.log(isAutomorphic(5));

// Q141
function middleChar(str){
    let len=0;
    for(let i=0;i<str.length;i++) len++;
    if(len%2===1) return str[(len-1)/2];
    return str[len/2-1]+str[len/2];
}
console.log(middleChar("test"));

// Q142
function startsWithA(str){
    let ch;
    for(let i=0;i<str.length;i++){ ch=str[i]; break; }
    return ch==='a'||ch==='A';
}
console.log(startsWithA("Apple"));

// Q143
function endsWithExcl(str){
    let last;
    for(let i=0;i<str.length;i++) last=str[i];
    return last==='!';
}
console.log(endsWithExcl("Hello!"));

// Q144
function countSpaces(str){
    let c=0;
    for(let i=0;i<str.length;i++) if(str[i]===' ') c++;
    return c;
}
console.log(countSpaces("a b c d"));

// Q145
function trimSpaces(str){
    let start=0,end=str.length-1;
    while(str[start]===' ') start++;
    while(str[end]===' ') end--;
    let res="";
    for(let i=start;i<=end;i++) res+=str[i];
    return res;
}
console.log(trimSpaces("   hello   "));

// Q146
function replaceQuestion(str){
    let res="";
    for(let i=0;i<str.length;i++){
        if(str[i]==='?') res+='!';
        else res+=str[i];
    }
    return res;
}
console.log(replaceQuestion("Are you ok?"));

// Q147
function joinStrings(a,b){
    let res="";
    for(let i=0;i<a.length;i++) res+=a[i];
    res+=" ";
    for(let i=0;i<b.length;i++) res+=b[i];
    return res;
}
console.log(joinStrings("Hello","World"));

// Q148
function firstWord(str){
    let w="";
    for(let i=0;i<str.length;i++){
        if(str[i]===' ') break;
        w+=str[i];
    }
    return w;
}
console.log(firstWord("JavaScript is fun"));

// Q149
function lastWord(str){
    let w="";
    for(let i=str.length-1;i>=0;i--){
        if(str[i]===' ') break;
        w=str[i]+w;
    }
    return w;
}
console.log(lastWord("JavaScript is fun"));

// Q150
function longestWordLength(str){
    let max=0,len=0;
    for(let i=0;i<=str.length;i++){
        if(str[i]===' '||i===str.length){
            if(len>max) max=len;
            len=0;
        } else len++;
    }
    return max;
}
console.log(longestWordLength("JavaScript is awesome"));

// Q151
function shortestWord(str){
    let min="",word="";
    for(let i=0;i<=str.length;i++){
        if(str[i]===' '||i===str.length){
            if(min===""||word.length<min.length) min=word;
            word="";
        } else word+=str[i];
    }
    return min;
}
console.log(shortestWord("Java is fun"));

// Q152
function countThe(str){
    let count=0,word="";
    for(let i=0;i<=str.length;i++){
        let ch=i<str.length?str[i]:' ';
        if(ch===' '){
            if(word.toLowerCase()==="the") count++;
            word="";
        } else word+=ch;
    }
    return count;
}
console.log(countThe("the cat and the dog"));

// Q153
function containsVowel(str){
    for(let i=0;i<str.length;i++){
        let ch=str[i].toLowerCase();
        if(ch==='a'||ch==='e'||ch==='i'||ch==='o'||ch==='u') return true;
    }
    return false;
}
console.log(containsVowel("sky"));

// Q154
function onlyDigits(str){
    if(str.length===0) return false;
    for(let i=0;i<str.length;i++){
        if(str[i]<'0'||str[i]>'9') return false;
    }
    return true;
}
console.log(onlyDigits("12345"));

// Q155
function onlyLetters(str){
    for(let i=0;i<str.length;i++){
        let c=str[i];
        if(!(c>='a'&&c<='z'||c>='A'&&c<='Z')) return false;
    }
    return true;
}
console.log(onlyLetters("Hello"));

// Q156
function repeatTwice(str){
    let res="";
    for(let i=0;i<str.length;i++){
        res+=str[i];
        res+=str[i];
    }
    return res;
}
console.log(repeatTwice("Hi"));

// Q157
function removeSpecial(str){
    let res="";
    for(let i=0;i<str.length;i++){
        let c=str[i];
        if(c>='a'&&c<='z'||c>='A'&&c<='Z'||c>='0'&&c<='9') res+=c;
    }
    return res;
}
console.log(removeSpecial("hello@123!"));

// Q158
function countLen5(str){
    let count=0,len=0;
    for(let i=0;i<=str.length;i++){
        if(str[i]===' '||i===str.length){
            if(len>=5) count++;
            len=0;
        } else len++;
    }
    return count;
}
console.log(countLen5("I love JavaScript coding"));

// Q159
function checkAnagram(str1, str2) {
  let s1 = str1.toLowerCase().replace(/\s+/g, '').split('').sort().join('');
  let s2 = str2.toLowerCase().replace(/\s+/g, '').split('').sort().join('');

  return s1 === s2;
}

console.log(checkAnagram("listen", "silent"));

// Q160
function isPangram(str){
    let found=0;
    for(let ch=97;ch<=122;ch++){
        for(let i=0;i<str.length;i++){
            if(str[i].toLowerCase()===String.fromCharCode(ch)){
                found++;
                break;
            }
        }
    }
    return found===26;
}
console.log(isPangram("The quick brown fox jumps over a lazy dog"));


//Average
function average3(a,b,c){
    let sum=a;
    for(let i=0;i<b;i++)
    sum++;
    for(let i=0;i<c;i++)
    sum++;
    return sum/3;
}
console.log(average3(3,6,9));

//count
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

//perfect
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


//harshad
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


//middle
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
