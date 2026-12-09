import { useState, useEffect, createContext} from 'react'
import Child1 from "./components/Child1.jsx"
import './App.css'

//install package(library) -> terminal -> npm install react-route-dom

//library -> App.jsx -> 1. import{BrowserRouter, Routes, Rout} from "react-router-dom"

//3 method use -> according component reflect -> syntax

//home.html(5), about.html(6), contact.html(3)

export var UserContext = createContext();

function App() {
  var [count, setCount] = useState(0);
  var [name, setName] = useState("samir singh");
  function handleClick() {
    setCount(count + 1);
    setName("button clicked");
  }
  return (
    <>
    <UserContext.Provider value={{name, count}}>
        <Child1 />
    </UserContext.Provider>
      {/* <BrowserRouter>
        <Nav logo="MYLOGO" />
        <Routes>
          <Route path='/' element={<Cardholder count1={count} image="https://i.pinimg.com/originals/52/ae/64/52ae64cc0311e8c032acfa6858c055e7.jpg" title="Gojo Saturo" desc="Gojo Satoru is one of the central characters in Jujutsu Kaisen and is widely regarded as the strongest jujutsu sorcerer of his era." num={76934659749} />}></Route>
          <Route path='/about' element={<Gallery />}></Route>
          <Route path='/contact' element={[<Cardholder count1={count} image="https://i.pinimg.com/originals/52/ae/64/52ae64cc0311e8c032acfa6858c055e7.jpg" title="Gojo Saturo" desc="Gojo Satoru is one of the central characters in Jujutsu Kaisen and is widely regarded as the strongest jujutsu sorcerer of his era." num={76934659749} />, <Gallery />, <Cardholder count1={count} image="https://i.pinimg.com/originals/52/ae/64/52ae64cc0311e8c032acfa6858c055e7.jpg" title="Gojo Saturo" desc="Gojo Satoru is one of the central characters in Jujutsu Kaisen and is widely regarded as the strongest jujutsu sorcerer of his era." num={76934659749} />]}></Route>
        </Routes>
      </BrowserRouter>
      <p>Count: {count}  Name: {name}</p>
      <button type="button" onClick={handleClick}>ClickMe</button> */}
    </>


  )
}

export default App;


App.jsx