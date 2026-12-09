


function GrandchildComponent({ id, name, courses, marks }) {
  return (
    <div>
      <h3>Grandchild Component (Data Display)</h3>
      <p>ID: {id}</p>
      <p>Name: {name}</p>
      <p>Courses: {courses}</p>
      <p>Marks: {marks}</p>
    </div>
  );
}

function ChildComponent({ id, name, courses, marks }) {
  return (
    <div>
      <h2>Child Component</h2>
      <GrandchildComponent 
        id={id} 
        name={name} 
        courses={courses} 
        marks={marks} 
      />
    </div>
  );
}

export default function ParentComponent() {
  const students = {
    id: 101,
    name: "john doe",
    courses: "B.tech",
    marks: 85
  };

  return (
    <div>
      <h1>Parent Component</h1>
      <ChildComponent 
        id={students.id}
        name={students.name}
        courses={students.courses}
        marks={students.marks}
      />
    </div>
  );
}