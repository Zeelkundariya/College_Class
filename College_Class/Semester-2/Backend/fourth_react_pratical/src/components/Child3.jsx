import React, {useContext} from 'react'
import {UserContext} from "../App.jsx"
// import { useContext } from 'react'

export default function child3() {
    var {name, count} = useContext(UserContext);
  return (
    <>
        <p>child3: {name} </p>
        <p>Child3: {count}</p>
    </>
  )
}

