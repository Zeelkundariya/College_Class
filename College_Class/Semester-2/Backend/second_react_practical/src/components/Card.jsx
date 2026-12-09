import React from "react";
import {useState, useEffect } from "react";

//process -> API -> hook -> useEffect 
//useEffect -> syntax -> useEffect(callbacks function, dependency -> Array)
//callback -> internal function
// addEventListner(action, ()=>{})



  

function Card(props) {
  return (
    <main>
      <div className="card">
        <div className="image-box">
          <img src={props.image} alt="" />
        </div>
        <h1>{props.title}</h1>
        <p>{props.content}</p>
        <button>Read more</button>
      </div>
    </main>
  );
}

export default Card;