import { useState } from 'react'
import './App.css'
import Card from './components/Card.jsx'
import Nav from './components/Nav.jsx'
import Count from './components/Count.jsx'


//each components contain some state -> we havee to update it (?)
// topic -> useState -> hook
// import -> useState  -> react, syntax -> var/let/const [var_name, func_name] = useState(initial_value)


//Steps-1  import {useState} from "react",
//      2 var/let/const  [var_name, func_name] = useState(initial_value)



function App() {


<Count/>

  return (
    <>
      <Nav />
      <section>
        <div>
          <img className='img1' src="https://images.unsplash.com/photo-1617531653332-bd46c24f2068?q=80&w=1215&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="" />
          <img className='img2' src="https://images.unsplash.com/flagged/photo-1553505192-acca7d4509be?q=80&w=1190&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="" />
          <img className='img3' src="https://images.unsplash.com/photo-1663802939997-cd4032da3632?q=80&w=1173&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D " alt="" />
          <img className='img4' src="https://images.unsplash.com/photo-1741889838631-e8a1850854dc?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="" />
          <img className='img5' src="https://images.unsplash.com/photo-1633767859567-463903d9e400?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="" />
          <img className='img6' src="https://images.unsplash.com/photo-1558486799-ebad18202175?q=80&w=1219&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="" />
          <img className='img7' src="https://images.unsplash.com/photo-1622244588672-9290bf3cb1f7?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="" />
        </div>
      </section>


<Card 
image="https://images.unsplash.com/photo-1617531653332-bd46c24f2068?q=80&w=1215&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
title="BMW"
content="BMW car with red color, sexy looking headlight and twin kidney grille"

/>

    </>
  )
}

export default App
