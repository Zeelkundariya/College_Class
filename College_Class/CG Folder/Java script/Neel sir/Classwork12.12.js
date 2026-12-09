// //Q-1

// class Student {
//     constructor(name, age) {
//         this.name = name;
//         this.age = age;
//     }
// }

// let s1 = new Student("Zeel Kundariya", 18);
// let s2 = new Student("Rani Patel", 19);
// let s3 = new Student("Tapan Vachhani", 18);

// console.log("Student 1:", s1.name, s1.age);
// console.log("Student 2:", s2.name, s2.age);
// console.log("Student 3:", s3.name, s3.age);





// //Q-2

// class Car {
//     constructor(brand, price) {
//         this.brand = brand;
//         this.price = price;
//     }
// }

// class Owner {
//     constructor(name) {
//         this.name = name;
//     }
// }

// let car1 = new Car("BMW", 11000000);
// let car2 = new Car("Audi", 9000000);
// let owner = new Owner("Zeel");

// console.log("Car 1:", car1.brand, car1.price);
// console.log("Car 2:",car2.brand, car2.price);
// console.log("Owner Name:", owner.name);





// //Q-3

// class Mobile {
//     constructor(model, cost) {
//         this.model = model;
//         this.cost = cost;
//     }
// }

// let m1 = new Mobile("Iphone 17 Pro Max", 175000);
// let m2 = new Mobile("IPhone 17 Pro", 150000);
// let m3 = new Mobile("Samsung S25", 140000);

// console.log("Mobile 1:", m1.model, m1.cost);
// console.log("Mobile 2:", m2.model, m2.cost);
// console.log("Mobile 3:", m3.model, m3.cost);





// //Q-4

// class Teacher {
//     constructor(name) {
//         this.name = name;
//     }
// }

// class Subject {
//     constructor(title) {
//         this.title = title;
//     }
// }

// class Classroom {
//     constructor(roomNo) {
//         this.roomNo = roomNo;
//     }
// }

// let teacher = new Teacher("Mr. Neel Patel");
// let subject = new Subject("Java Script");
// let classroom = new Classroom("714");

// console.log("Teacher Name:", teacher.name);
// console.log("Subject Title:", subject.title);
// console.log("Classroom No:", classroom.roomNo);






//15-12-2025
//Q-1


class Person {
  constructor(name) {
    this.name = name;
  }

  showName() {
    console.log("Name:", this.name);
  }
}

class Student extends Person {
  constructor(name, rollNo) {
    super(name); 
    this.rollNo = rollNo;
  }

  showDetails() {
    console.log("Name:", this.name);
    console.log("Roll No:", this.rollNo);
  }
}

const student1 = new Student("Tapan", 101);

student1.showName();   
student1.showDetails();




//Q-2

class User {
  constructor(username) {
    this.username = username;
  }

  showUsername() {
    console.log("Username:", this.username);
  }
}

class Employee extends User {
  constructor(username, employeeId) {
    super(username); 
    this.employeeId = employeeId;
  }

  showEmployeeId() {
    console.log("Employee ID:", this.employeeId);
  }
}

class Manager extends Employee {
  constructor(username, employeeId, department) {
    super(username, employeeId); 
    this.department = department;
  }

  showManagerDetails() {
    console.log("Username:", this.username);
    console.log("Employee ID:", this.employeeId);
    console.log("Department:", this.department);
  } 
}

const manager1 = new Manager("Zeel", 5001, "IT");

manager1.showUsername();       
manager1.showEmployeeId();      
manager1.showManagerDetails();  