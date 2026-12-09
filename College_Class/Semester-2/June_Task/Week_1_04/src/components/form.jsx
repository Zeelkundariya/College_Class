
// import React, { useEffect, useState } from "react";

// function App() {
//   const [users, setUsers] = useState([]);

//   useEffect(() => {
//     fetch("https://jsonplaceholder.typicode.com/users")
//       .then((response) => response.json())
//       .then((data) => setUsers(data))
//   });

//   return (
    // <div>
    //   {users.map((user) => (
    //     <p key={user.id}>{user.name}</p>
    //   ))}
    // </div>
//   );
// }

// export default App;






// import React, { useEffect, useState } from "react";

// function App() {
//   const [users, setUsers] = useState([]);

//   useEffect(() => {
//     async function getUsers() {
//       const res = await fetch("https://jsonplaceholder.typicode.com/users");
//       const data = await res.json();
//       setUsers(data);
//     }

//     getUsers();
//   }, []);

//   return (
//     <div>
//       {users.map((user) => (
//         <p key={user.id}>{user.name}</p>
//       ))}
//     </div>
//   );
// }

// export default App;





// import React from 'react'
// import { useState } from 'react'

// function form() {

//     const [name, setName] = useState("")
//     const [email, setEmail] = useState("")
//     const [password, setPassword] = useState("")

//     const[users, setUsers] = useState([])


//     const handleSubmit = (e) =>{
//         e.preventDefault()
//     }


//     const newUser ={
//         name,
//         email,
//         password
//     }


//     setUsers = [...users,setUsers]

//     setName(" ")
//     setEmail(" ")
//     setEmail(" ")


    
//   return (
//     <div>
//       <form onSubmit={handleSubmit}>
//         <input type="text"
//         placeholder="Name"
//         value={name}
//         onChange={(e) => setName(e.target.value)} 
//         />

//         <input type="email"
//         placeholder="Email"
//         value={email}
//         onChange={(e) => setEmail(e.target.value)} 
//         />

//         <input type="password"
//         placeholder="Password"
//         value={password}
//         onChange={(e) => setPassword(e.target.value)} />

//         <button type="submit"> Submit</button>


//       </form>


//       {users.map((user,index) =>(
//         <div key={index}>
//             <p>Name:{user.name}</p>
//             <p>Email:{user.email}</p>
//             <p>Password:{user.password}</p>

//         </div>
//       ))}
//     </div>
//   )
// }

// export default form;




//using useReducer form


import React, { useReducer, useState } from "react";

function userReducer(users, action) {
  switch (action.type) {
    case "add":
      return [...users, action.user];

    default:
      return users;
  }
}

function Form() {
  const [users, dispatch] = useReducer(userReducer, []);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
  e.preventDefault();

  const newUser = {
    id: Date.now(),
    name,
    email,
    password,
  };

  dispatch({
    type: "add",
    user: newUser,
  });

  setName("");
  setEmail("");
  setPassword("");
};

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit">Submit</button>
      </form>

      {users.map((user) => (
        <div key={user.id}>
          <p>Name: {user.name}</p>
          <p>Email: {user.email}</p>
          <p>Password: {user.password}</p>
        </div>
      ))}
    </div>
  );
}

export default Form;



