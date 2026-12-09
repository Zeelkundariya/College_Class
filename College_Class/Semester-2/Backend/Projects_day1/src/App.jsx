// // import { combineSlices } from '@reduxjs/toolkit';
// import React, {useState, useRef} from 'react';
// // import CompA from './components/CompA.jsx';
// // import CompB from './components/CompB.jsx';
// // import PhotoData from './components/PhotoData.jsx';

// function App() {
//   // const[formData, setForm] = useState({
//   //   name1: '',
//   //   email: '',
//   //   phone: '',
//   // });

//   const name1Ref = useRef();
//   const emailRef = useRef();
//   const phoneRef = useRef();


//   // function handleFormData(event){
//   //   event.preventDefault();

//   //   console.log(`Function got called because of particular event...`)
//   //   console.log(event.target.name);
//   //   setForm({...formData, [event.target.name] : event.target.value});
//   //   console.log("Data stored...");
//   //   console.log(formData);    
//   // }

//   function handleSumbit(event){
//     event.preventDefault();

//     console.log("Local Storage function is now getting execute");
//     console.log(name1Ref.current.value);

//     const currentData = {
//       name1: name1Ref.current.value,
//       email: emailRef.current.value,
//       phone: phoneRef.current.value,
//     };

//     console.log(currentData);

//     localStorage.setItem("1", JSON.stringify(currentData));

//     // name1Ref.current.value = '';
//     // emailRef.current.value = '';
//     // phoneRef.current.value = '';

//     console.log(event);
//     event.target.reset();
//   }

//   return (
//     <>
//       <form>
//         <input type="text" ref = {name1Ref} name="name1"  placeholder='Enter your name' required />
//         <input type="email" ref={emailRef} name="email"  placeholder='Enter your valid email'required />
//         <input type="number" ref={phoneRef}  name="phone"  placeholder='Enter your valid mobile number'required />
//         <button type="button" onClick={handleSumbit}>Sumbit</button>
//       </form>
//     </>);
// }

// export default App;







// import React, { useEffect, useState } from 'react'

// export default function App2() {
//     let [num, setNum] = useState(0);
//     let [name, setName] = useState("");
//     function Increase() {
//         setNum(num + 1)
//     }
//     function Decrease() {
//         if (num > 0) setNum(num - 1)
//     }
//     function Reset() {
//         setNum(0)
//     }
//     function handleName() {
//         setName("Dk")
//     }
//     useEffect(() => {
//         const data = JSON.parse(localStorage.getItem("Count"));
//         // console.log(typeof data);
//         // console.log(typeof JSON.parse(data));
//         setNum(data);
//         const data1=localStorage.setItem("name",name)
//         console.log(data1);

//     }, []);
//     useEffect(() => {
//         localStorage.setItem("Count", JSON.stringify(num))
//     }, [num]);

//     useEffect(()=>{
//         localStorage.setItem("name",name)
//     },[name])
//     return (
//         <div>
//             <p>count: {num}</p>
//             <p>name: {name}</p>
//             <button onClick={Increase} type="button">Inc</button>
//             <button onClick={Decrease} type="button">Dec</button>
//             <button onClick={Reset} type="button">Reset</button>
//             <button onClick={handleName} type="button">Name</button>
//         </div>
//     )
// }


import React, { useReducer, useEffect } from 'react'

const init = {
    count: 0,
    name: ""
}

function reducer(state, action) {
    switch (action.type) {
        case "Increment": return { ...state, count: state.count + 1 }
        case "Decrement": return { ...state, count: state.count > 0 ? state.count - 1 : 0 }
        case "Reset": return { ...state, count: 0 }
        case "handleName": return { ...state, name: "Dk" }
        default: return state;
    }
}

function initFun(initialState) {
    const savedCount = localStorage.getItem("Count");
    const savedName = localStorage.getItem("name");
    return {
        ...initialState,
        count: savedCount ? JSON.parse(savedCount) : 0,
        name: savedName ? savedName : ""
    };
}

export default function App2() {

    const [state, dispatch] = useReducer(reducer, init,initFun);
    
    useEffect(() => {
        localStorage.setItem("Count", JSON.stringify(state.count))
    }, [state.count]);

    

    useEffect(() => {
        localStorage.setItem("name", state.name)
    }, [state.name])
    return (
        <div>
            <p>count: {state.count}</p>
            <p>name: {state.name}</p>
            <button onClick={() => dispatch({ type: "Increment" })} type="button">Inc</button>
            <button onClick={() => dispatch({ type: "Decrement" })} type="button">Dec</button>
            <button onClick={() => dispatch({ type: "Reset" })} type="button">Reset</button>
            <button onClick={() => dispatch({ type: "handleName" })} type="button">Name</button>
        </div>
    )
}
