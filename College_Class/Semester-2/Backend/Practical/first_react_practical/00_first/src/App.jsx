import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

function App() {

  return (
    <>
    <div className='navbar'>
      <div className="logo">
        <h1>MY LOGO</h1>
      </div>
      <div className="link">
        <p>Home</p>
        <p>About us</p>
        <p>Contact</p>
      </div>
      <div className="menubar">
        <p className='bar1'></p>
        <p className='bar1'></p>
        <p className='bar1'></p>
      </div>
    </div>
    
    <div className="container">
      <div className="card">
      <img src="https://images.unsplash.com/photo-1616455165195-239de2592faa?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" width={632} height={400} alt="No photo" />
      <p>The BMW M5 is a high-performance luxury sports sedan blending supercar power with everyday usability, now featuring a Plug-in Hybrid (PHEV) powertrain with a Twin-Turbo V8 for extreme output (around 717-727 hp) and rapid acceleration (0-100 km/h in ~3.4s), all while offering sophisticated tech, premium leather interiors, aggressive M design cues like quad exhausts, and advanced adaptive suspension for precise handling, making it a flagship model for performance enthusiasts seeking practicality</p>
      </div>

            <div className="card">
      <img src="https://images.unsplash.com/photo-1607500422359-a8831901753b?q=80&w=1534&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" width={632} height={400} alt="No photo" />
      <p>The BMW M5 is a high-performance luxury sports sedan blending supercar power with everyday usability, now featuring a Plug-in Hybrid (PHEV) powertrain with a Twin-Turbo V8 for extreme output (around 717-727 hp) and rapid acceleration (0-100 km/h in ~3.4s), all while offering sophisticated tech, premium leather interiors, aggressive M design cues like quad exhausts, and advanced adaptive suspension for precise handling, making it a flagship model for performance enthusiasts seeking practicality</p>
      </div>
    </div>




<div className="gamesection">
  <div className="first">
  <div className="rohitcard">
    <img src="https://akm-img-a-in.tosshub.com/indiatoday/images/story/202408/rohit-sharma-131403815-1x1_0.jpg?VersionId=HqiqXF3v93KyhiUD4JWFfFsmqvBLhSo8" width={200} alt="Rohit Sharma" />
    <p>Rohit Sharma</p>
    <p className='rohitscore'>45</p>
  </div>
    <div className="rohitcard">
    <img src="https://akm-img-a-in.tosshub.com/indiatoday/images/story/202408/rohit-sharma-131403815-1x1_0.jpg?VersionId=HqiqXF3v93KyhiUD4JWFfFsmqvBLhSo8" width={200} alt="Rohit Sharma" />
    <p>Rohit Sharma</p>
        <p className='rohitscore'>45</p>

    </div>
  </div>
  <div className="second">
  <p className='score'>45-45</p>
  </div>
  <div className="third">
  <div className="rohitcard">
    <img src="https://akm-img-a-in.tosshub.com/indiatoday/images/story/202408/rohit-sharma-131403815-1x1_0.jpg?VersionId=HqiqXF3v93KyhiUD4JWFfFsmqvBLhSo8" width={200} alt="Rohit Sharma" />
    <p>Rohit Sharma</p>
    <p className='rohitscore'>45</p>
  </div>
  <div className="rohitcard">
    <img src="https://akm-img-a-in.tosshub.com/indiatoday/images/story/202408/rohit-sharma-131403815-1x1_0.jpg?VersionId=HqiqXF3v93KyhiUD4JWFfFsmqvBLhSo8" width={200} alt="Rohit Sharma" />
    <p>Rohit Sharma</p>
    <p className='rohitscore'>45</p>
    </div>
  </div>

</div>


    <div class="container">
        <div class="amount1">
            7744
        </div>

        <div class="function">
                    <div class="amount">
            7744
        </div>

            <div class="line">
                <div class="op">
                    C
                </div>

                <div class="op">
                    +/-
                </div>

                <div class="op">
                    %
                </div>
                <div class="aop">
                    &divide;
                </div>
            </div>

            <div class="line">
                <div class="num">
                    7
                </div>

                <div class="num">
                    8
                </div>

                <div class="num">
                    9
                </div>
                <div class="aop">
                    &#x00D7;
                </div>
            </div>

            <div class="line">
                <div class="num">
                    4
                </div>

                <div class="num">
                    5
                </div>

                <div class="num">
                    6
                </div>
                <div class="aop">
                    -
                </div>
            </div>

            <div class="line">
                <div class="num">
                    1
                </div>

                <div class="num">
                    2
                </div>

                <div class="num">
                    3
                </div>
                <div class="aop">
                    +
                </div>
            </div>

            <div class="line">
                <div class="zero">
                    0
                </div>

                <div class="num">
                    ,
                </div>

                <div class="aop">
                    =
                </div>
            </div>


        </div>
    </div>


    </>
    
)
}

export default App
