import { useState, useEffect } from 'react'
import './App.css'
import {BrowserRouter, Routes, Route } from "react-router-dom "

function App() {
  var [count, setCount] = useState(0);
  var [name, setName] = useState("Zeel");

  function handleclick() {
    setCount(++count);
  }

  useEffect(()=>{
    console.log(`UseEffect is called : ${count}`);
    fetch("https://api.mfapi.in/mf")
    .then(res => res.json())
    .then(data => {
      console.log(data);
      setName(data[0].schemeName)
    })
  },[]);

  return (
    <>
      <p>Count : {count}</p>
      <p>Count : {name}</p>
      <button type="button" onClick={handleclick}>Click me</button>
    </>
  )
}

export default App