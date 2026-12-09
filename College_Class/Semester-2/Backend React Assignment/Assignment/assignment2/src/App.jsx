import StudentList from "./StudentList";

function App() {

  const students = [
    {name:"Zeel", age:18, course:"React", city:"Vyara"},
    {name:"Rani", age:18, course:"Javascript", city:"Gandhinagar"},
    {name:"Tapan",age:18, course:"Typescript", city:"Surat"},
    {name:"kahan",age:18, course:"Vanilla js",city:"Bhavnagar"}
    
  ];

  return (
    <>
      <h1>Student List</h1>
      <StudentList students={students} />
    </>
  );
}

export default App;
