import React, {useContext} from 'react'
import {UserContext} from "../App.jsx"
import Child3 from "./Child3.jsx"

export default function child2() {
    var{name,count} = useContext(UserContext);
  return (
    <>
        <p>child2 component: {count}</p>
        <Child3 />
    </>
  )
}


