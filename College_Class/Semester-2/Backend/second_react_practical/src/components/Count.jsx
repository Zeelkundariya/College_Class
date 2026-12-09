import React from 'react'

function App() {

  var[count , setCount] = useState(0);
  var[msg , setMsg] = useState("This is the useState msg after click");
  var[flag , setFlag] = useState(true);

  function handleClick() {
    setCount(++count)
    setMsg("Msg has beem changed after click btn hitted");
    setFlag(false)
  }

  return (
    <>
    

      <p>Count : {count}</p>
      <p>{msg}</p>
      <p>{flag}</p>
      <button type="button" onClick={handleClick}>Click Me</button>


    </>
  )
}
export default App
