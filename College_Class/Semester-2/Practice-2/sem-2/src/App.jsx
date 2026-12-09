// import React, { useState } from "react";

// function App() {
//   const [time, setTime] = useState(15);
//   const [count, setCount] = useState(0);
//   const [running, setRunning] = useState(false);

//   let timer;

//   const startTimer = () => {
//     if (running) return;


//     timer = setInterval(() => {
//       setTime((prev) => {
//         if (prev === 1) {
//           clearInterval(timer);
//           setRunning(false);
//           return 0;
//         }
//         return prev - 1;
//       });
//     }, 1000);
//   };
//   const handleClick = () => {
//     setCount(count + 1);
//   };

//   const restart = () => {
//     setTime(15);
//     startTimer();
//   };

//   const reset = () => {
//     setTime(15);
//     setCount(0);
//     setRunning(false);
//   };
//   return (
//     <div>
//       <h2>Timer: {time}</h2>
//       <h2>Clicks: {count}</h2>

//       <button onClick={startTimer}>Start</button>

//       <button onClick={handleClick} disabled={time === 0}>
//         Click Me
//       </button>

//       <button onClick={restart}>Restart</button>


//     </div>
//   );
// }



// export default App;




import React, { useState, useEffect, Children } from 'react';

export default function UsernameSaver() {
  const [input, setInput] = useState('');
  const [username, setUsername] = useState('');

  useEffect(() => {
    const savedName = sessionStorage.getItem('savedUsername');
    if (savedName) {
      setUsername(savedName);
    }
  }, []);

  const handleSave = () => {
      sessionStorage.setItem('savedUsername', input);
      setUsername(input);
    
  };

  return (
    <div>
      
      <div>
        <input
          type="text"
          placeholder="Enter username"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button onClick={handleSave}>
          Save
        </button>
      </div>

      <div>
        <h3>
           Username: {username}
        </h3>
      </div>
    </div>
  );
}

import React from 'react';



function ParentComponent() {
  const students = {
    id: 101,
    name: "john doe",
    courses: "B.tech",
    marks: 85
  };

  return (
    <div>
      <h1>Parent Component</h1>
      <ChildComponent {...students} />
    </div>
  );
}




