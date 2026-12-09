class a{
    constructor(v1,v2)
    {
        this.v1 = v1;
        this.v2 = v2;
    }
    method_1(){
        console.log("it is method in a");
    }
    static method_3(){
        console.log("This is a method which is static")
    }
}

class b extends a {
    constructor(v1,v2,v3) {
        super(v1,v2);
        this.v3 = v3;
    }
    method_2(){
        console.log("Method - 02");
    }
}

class c extends b {
    constructor(v1,v2,v3,v4,v5){
        super(v1,v2,v3);
        this.v4 = v4;
        this.v5 = v5;
    }
}


let obj = new b (10,20,30);
// console.log(obj.v1);
// console.log(obj.v2);
// console.log(obj.v3);

let obja = new a(100,200);
obj.method_2()

var objc = new c(10,20,30,40,50)


// a.method_3();
// b.method_3()



objc.method_1();
objc.method_2();
c.method_3();