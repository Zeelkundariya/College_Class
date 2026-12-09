function greet(name:string , age?:number ,surname?: string , city:string = "Kalol") : string{
    return  `Hi! ${name} ${ surname || ""} welcome back in ${city} and congrats for your ${age}th Birthday!! `
}

const res = greet("Zeel" , 18 , "kundariya");
console.log(res);
const student:{
   readonly name : string,
    age : number,
    city : string ,
    marks : number ,
    bio : {
        hobby : string
    }  ,
} ={
    name : "Manan",
    age : 41 ,
    city : "valsad  ",
    marks : 9.71,
    bio : {
        hobby : "Games"
    }
}
// student.name = "Mann";
console.log(student);