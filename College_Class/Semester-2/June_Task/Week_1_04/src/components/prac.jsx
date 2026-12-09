// import React, {useReducer, useState} from 'react'

// function userReducer(users, action){
//   switch(action.type){
//     case "add":
//       return [...users, action.user ]

//       default:
//         return users;
//   }
// }

// function Form() {
//   const [users, dispatch] = useReducer(userReducer, [])

//   const [name, setName] = useState("")
//   const [email, setEmail] = useState("")
//   const [password, setPassword] = useState("")

//   const handleSubmit = (e)=>{
//     e.preventDefault();
 

//   const newUser={
//     id:Date.now(),
//     name,
//     email,
//     password
//   }

// dispatch({
//   type:"add",
//   user:"newuser"
// })

//   setName("")
//   setEmail("")
//   setPassword("")

//  };


//   return (
//     <div>
//       <form onSubmit={handleSubmit}>
//         <input type="text"
//         placeholder="Name"
//         value={name}
//         onChange={(e) => setName(e.target.value)}
//          />

//          <input type="email"
//          placeholder="Email"
//          value={email}
//          onChange={(e) => setEmail(e.target.value)} 
//          />

//          <input type="password"
//          placeholder="Password"
//          value={password}
//          onChange={(e) => setPassword(e.target.value)}
//           />

//           <button type="submit">Submit</button>
//       </form>

//       {users.map((user) =>(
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
