function StudentCard(props) {
  return (
    <div style={{ border: "1px solid grey",
                  padding: "10px",
                   margin: "10px" }}>
      <h3>Name: {props.name}</h3>
      <p>Age: {props.age}</p>
      <p>Course: {props.course}</p>
      <p>City: {props.city}</p>
    </div>
  );
}

export default StudentCard;
