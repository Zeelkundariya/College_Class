let num = 370;

let arr = String(num).split("");

let res = arr.reduce((current,value)=>{
    return Number(current) + Number(value)**arr.length;
},0)

if(res==num){
    console.log("Armstrong");
}
else{
    console.log("Not Armstrong");
}