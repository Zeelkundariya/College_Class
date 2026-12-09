// // https://jsonplaceholder.typicode.com/users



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





// // import { useState } from "react";

// // function App() {
// //   const [name, setName] = useState("");
// //   const [email, setEmail] = useState("");
// //   const [password, setPassword] = useState("");

// //   const [users, setUsers] = useState([]);

// //   const handleSubmit = (e) => {
// //     e.preventDefault();

// //     const newUser = {
// //       name,
// //       email,
// //       password,
// //     };


// //     setUsers([...users, newUser]);

// //     setName("");
// //     setEmail("");
// //     setPassword("");
// //   };

// //   return (
// //     <div>
  
// //       <form onSubmit={handleSubmit}>
// //         <input
// //           type="text"
// //           placeholder="Name"
// //           value={name}
// //           onChange={(e) => setName(e.target.value)}
// //         />

// //         <input
// //           type="email"
// //           placeholder="Email"
// //           value={email}
// //           onChange={(e) => setEmail(e.target.value)}
// //         />

// //         <input
// //           type="password"
// //           placeholder="Password"
// //           value={password}
// //           onChange={(e) => setPassword(e.target.value)}
// //         />

// //         <button type="submit">Submit</button>
// //       </form>

  

// //       {users.map((user, index) => (
// //         <div key={index}>
// //           <p>Name: {user.name}</p>
// //           <p>Email: {user.email}</p>
// //           <p>Password: {user.password}</p>

// //         </div>
// //       ))}
// //     </div>
// //   );
// // }

// // export default App;




// //https://jsonplaceholder.typicode.com/users








// // using normal method



//   // import React from 'react'
//   // import { useEffect } from 'react'
//   // import { useState } from 'react'

//   // function App() {

//   //   const [user, setUser] = useState([])


//   //   useEffect(()=>{
//   //     fetch("https://jsonplaceholder.typicode.com/users")
//   //     .then((response) => response.json())
//   //     .then((data) => setUser(data))
//   //   })
//   //   return (
//   //     <div>
//   //       {user.map((user) =>(
//   //         <p key={user.id}>{user.name}</p>
//   //       ))}
//   //     </div>
//   //   )
//   // }

//   // export default App
  




// // using async method

// // import React, { useEffect, useState } from "react";

// // function App() {
// //   const [users, setUsers] = useState([]);

// //   useEffect(() => {
// //     const fetchUsers = async () => {
// //       try {
// //         const response = await fetch(
// //           "https://jsonplaceholder.typicode.com/users"
// //         );
// //         const data = await response.json();
// //         setUsers(data);
// //       } catch (error) {
// //         console.error("Error fetching users:", error);
// //       }
// //     };

// //     fetchUsers();
// //   }, []); // Empty dependency array runs only once

// //   return (
// //     <div>
// //       {users.map((user) => (
// //         <p key={user.id}>{user.name}</p>
// //       ))}
// //     </div>
// //   );
// // }

// // export default App;


// // import React, { useEffect, useState } from "react";

// // function App() {
// //   const [users, setUsers] = useState([]);

// //   useEffect(() => {
// //     async function getUsers() {
// //       const res = await fetch("https://jsonplaceholder.typicode.com/users");
// //       const data = await res.json();
// //       setUsers(data);
// //     }

// //     getUsers();
// //   }, []);

// //   return (
// //     <div>
// //       {users.map((user) => (
// //         <p key={user.id}>{user.name}</p>
// //       ))}
// //     </div>
// //   );
// // }

// // export default App;


// import form from "./components/form.jsx"

// import React from 'react'
// import { useEffect } from 'react'
// import { useState } from 'react'

// function App() {
//   const [users, setUsers ] = useState([])

//   useEffect(() =>{

//     async function getUsers(){
//       const res = await fetch("https://jsonplaceholder.typicode.com/users")
//       const data = await res.json()
//       setUsers(data)
//     }
//     getUsers()
//   },[])



//   return (
//     <div>
//       {users.map((user)=>(
//         <p key={user.id}>{user.name }</p>
//       ))}
//     </div>
//   )
// }

// export default App





// // using useReducer form

// import React, { useReducer, useState } from "react";

// function userReducer(users, action) {
//   switch (action.type) {
//     case "add":
//       return [...users, action.user];

//     default:
//       return users;
//   }
// }

// function Form() {
//   const [users, dispatch] = useReducer(userReducer, []);

//   const [name, setName] = useState("");
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");

//   const handleSubmit = (e) => {
//     e.preventDefault();

//     const newUser = {
//       id: Date.now(),
//       name,
//       email,
//       password,
//     };


//     setName("");
//     setEmail("");
//     setPassword("");
//   };

//   return (
//     <div>
//       <form onSubmit={handleSubmit}>
//         <input
//           type="text"
//           placeholder="Name"
//           value={name}
//           onChange={(e) => setName(e.target.value)}
//         />

//         <input
//           type="email"
//           placeholder="Email"
//           value={email}
//           onChange={(e) => setEmail(e.target.value)}
//         />

//         <input
//           type="password"
//           placeholder="Password"
//           value={password}
//           onChange={(e) => setPassword(e.target.value)}
//         />

//         <button type="submit">Submit</button>
//       </form>

//       {users.map((user) => (
//         <div key={user.id}>
//           <p>Name: {user.name}</p>
//           <p>Email: {user.email}</p>
//           <p>Password: {user.password}</p>
//         </div>
//       ))}
//     </div>
//   );
// }

// export default Form;


// //useRef
// import React, { useReducer, useRef } from "react";

// function userReducer(users, action) {
//   switch (action.type) {
//     case "add":
//       return [...users, action.user];

//     default:
//       return users;
//   }
// }

// function Form() {
//   const [users, dispatch] = useReducer(userReducer, []);

//   const nameRef = useRef();
//   const emailRef = useRef();
//   const passwordRef = useRef();

//   const handleSubmit = (e) => {
//     e.preventDefault();

//     const newUser = {
//       id: Date.now(),
//       name: nameRef.current.value,
//       email: emailRef.current.value,
//       password: passwordRef.current.value,
//     };

//     dispatch({
//       type: "add",
//       user: newUser,
//     });

//     // Clear inputs
//     nameRef.current.value = "";
//     emailRef.current.value = "";
//     passwordRef.current.value = "";
//   };

//   return (
//     <div>
//       <form onSubmit={handleSubmit}>
//         <input
//           type="text"
//           placeholder="Name"
//           ref={nameRef}
//         />

//         <input
//           type="email"
//           placeholder="Email"
//           ref={emailRef}
//         />

//         <input
//           type="password"
//           placeholder="Password"
//           ref={passwordRef}
//         />

//         <button type="submit">Submit</button>
//       </form>

//       {users.map((user) => (
//         <div key={user.id}>
//           <p>Name: {user.name}</p>
//           <p>Email: {user.email}</p>
//           <p>Password: {user.password}</p>
//         </div>
//       ))}
//     </div>
//   );
// }

// export default Form;


// import React from 'react'
// import { useEffect } from 'react';
// import { useState } from 'react'

// function App() {

//   const [users, setUsers] = useState([]);

//   useEffect(()=>{

//     async function getUsers(){
//     const res = await fetch("https://jsonplaceholder.typicode.com/users")
//     const data = await res.json();
//     setUsers(data)
// }
// getUsers()
// },[])
//   return (
//     <div>
      
//       {users.map((user)=>(
//         <div key={index}>
//           <p key={user.id}>{user.name}</p>
//         </div>
//       ))}
//     </div>
//   )
// }

// export default App






// import React, { useReducer, useState } from "react";

// function userReducer(users, action) {
//   switch (action.type) {
//     case "add":
//       return [...users, action.user];

//     default:
//       return users;
//   }
// }

// function Form() {
//   const [users, dispatch] = useReducer(userReducer, []);

//   const [name, setName] = useState("");
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");

//   const handleSubmit = (e) => {
//   e.preventDefault();

//   const newUser = {
//     id: Date.now(),
//     name,
//     email,
//     password,
//   };

//   dispatch({
//     type: "add",
//     user: newUser,
//   });

//   setName("");
//   setEmail("");
//   setPassword("");
// };

//   return (
//     <div>
//       <form onSubmit={handleSubmit}>
//         <input
//           type="text"
//           placeholder="Name"
//           value={name}
//           onChange={(e) => setName(e.target.value)}
//         />

//         <input
//           type="email"
//           placeholder="Email"
//           value={email}
//           onChange={(e) => setEmail(e.target.value)}
//         />

//         <input
//           type="password"
//           placeholder="Password"
//           value={password}
//           onChange={(e) => setPassword(e.target.value)}
//         />

//         <button type="submit">Submit</button>
//       </form>

//       {users.map((user) => (
//         <div key={user.id}>
//           <p>Name: {user.name}</p>
//           <p>Email: {user.email}</p>
//           <p>Password: {user.password}</p>
//         </div>
//       ))}
//     </div>
//   );
// }

// export default Form;





// import React, {useReducer, useState} from 'react'

// function userReducer(users, action){
//   switch(action.type){
//     case "add":
//       return [...users, action.user]

//       default:
//         return users;
//   }
// }

// function Form() {

//   const [users, dispatch] = useReducer(userReducer,[])

//   const [name, setName] = useState("")
//   const [email, setEmail] = useState("")
//   const [password, setPassword] = useState("")

//   const handleSubmit = (e)=>{
//     e.preventDefault();

//     const newUser ={
//       id: Date.now(),
//       name,
//       email,
//       password
//     }

//     dispatch({
//       type:"add",
//       user: newUser,
//     })

//     setName("")
//     setEmail("")
//     setPassword("")
//   }



//   return (
//     <div>
//       <form onSubmit={handleSubmit}>
//         <input type="text"
//         placeholder="Name"
//         value={name}
//         onChange={(e) => setName(e.target.value)} />

//         <input type="email"
//         placeholder="Email"
//         value={email}
//         onChange={(e) => setEmail(e.target.value)} />

//         <input type="password"
//         placeholder="Password"
//         value={password}
//         onChange={(e) => setPassword(e.target.value)} />

//         <button type="submit">Submit</button>
//       </form>

//       {users.map((user) => (
//         <div key={user.id}>
//           <p>Name:{user.name}</p>
//           <p>Email:{user.email}</p>
//           <p>Password:{user.password}</p>
//         </div>
//       ))}
//     </div>
//   )
// }

// export default Form










//SET-B 


// import React, { useState } from "react";

// function ThemeToggle() {
//   const [theme, setTheme] = useState("false");

//   const toggleTheme = () => {
//     setTheme(theme === "Light Mode" ? "Dark Mode" : "Light Mode");
//   };

//   return (
//     <div>

//       <button onClick={toggleTheme}>
//         Switch
//       </button>
//     </div>
//   );
// }

// export default ThemeToggle;






import React from 'react'
import { useState } from 'react'

function App() {
  const [count, setCount] = useState(0)


  return (
    <div>

      <button onclick={()=> setCount(count+1)}></button>
      <button onclick={()=> setCount(count-1)}></button>
      <button onclick={()=> setCount(count = 0)}></button>
      
    </div>
  )
}

export default App


