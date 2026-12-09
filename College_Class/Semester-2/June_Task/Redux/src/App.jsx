// import React from 'react'
// import { useDispatch, useSelector } from 'react-redux'
// import { deposit, withdraw, reset } from "./redux/slice";

// function App() {
//   const balance = useSelector((state)=> state.bank.balance)
//   const dispatch = useDispatch()
//   return (
//     <div>
//       <h1>Balance:{balance}</h1>

//       <button onClick={()=>dispatch(deposit(200))}>Deposit</button>
//       <button onClick={()=>dispatch((withdraw(200)))}>Withdraw</button>
//       <button onClick={()=>dispatch(reset())}>Reset</button>

//     </div>
//   )
// }

// export default App




// example-3 

// import React from 'react'
// import { useDispatch, useSelector } from 'react-redux'
// import { decreases, increases, reset } from './redux/slice'

// function App() {
//   const count = useSelector((state)=> state.counter.count)
//   const dispatch = useDispatch()
//   return (
//     <div>
//       <h1>Count: {count}</h1>

//       <button onClick={() => dispatch(increases(2))}>Increase</button>
//       <button onClick={() => dispatch(decreases(2))}>Decrease</button>
//       <button onClick={() => dispatch(reset())}>Reset</button>
//     </div>  
//     )
// }

// export default App


// import React, {useState} from 'react'
// import { useDispatch, useSelector } from 'react-redux'

// function App() {
//   const dispatch = useDispatch()
//   const user = useSelector((state)=>state.user.users)

//   const [name, setName] = useState("");
//   const [email,setEmail] = useState("");
//   const [password, setPassword] = useState("");

//   const handleSubmit = (e)=>{
//     e.preventDefault()

//     dispatch(addUser({name,email,password}))
//     setName('')
//     setEmail('')
//     setPassword('')
//   }
//   return (
//     <div>
//       <form onSubmit={handleSubmit}>
//         <input type="text"
//         placeholder="Name"
//         value={name}
//         onChange={(e)=> setName(e.target.value)} />

//         <input type="email"
//         placeholder="Email"
//         value={email}
//         onChange={(e)=>setEmail(e.target.value)} />

//         <input type="password"
//         placeholder="Password"
//         value={password}
//         onChange={(e)=>setPassword(e.target.value)} />

//         <button type='submit'>Submit</button>

//       </form>

//       {user.map((user,action)=>(
//         <div key={index}>
//           <p>Name:{user.name}</p>
//           <p>Email:{user.email}</p>
//           <p>Passowrd:{user.password}</p>
//         </div>
//       ))}
//     </div>
//   )
// }

// export default App





import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addUser } from "./redux/slice";

function App() {
  const dispatch = useDispatch();

  const users = useSelector((state) => state.user.users || []);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    dispatch(addUser({ name, email, password }));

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

      {users.map((user, index) => (
        <div key={index}>
          <p>Name: {user.name}</p>
          <p>Email: {user.email}</p>
          <p>Password: {user.password}</p>
          <hr />
        </div>
      ))}
    </div>
  );
}

export default App;