import StudentCard from "./StudentCard";

function StudentList(props) {
  return (
    <div>
      {props.students.map((student, index) => (
        <StudentCard
          key={index}
          name={student.name}
          age={student.age}
          course={student.course}
          city={student.city}
        />
      ))}
    </div>
  );
}

export default StudentList;
