// import { StrictMode } from 'react'
// import { createRoot } from 'react-dom/client'
// import './index.css'
// import App from './App.jsx'
// import { Provider } from 'react-redux'
// import { store } from './redux/store.js'

// createRoot(document.getElementById('root')).render(
//   <Provider store={store}>
//     <App />
//   </Provider>
// )



//example-2 count
// import { StrictMode } from 'react'
// import { createRoot } from 'react-dom/client'
// import './index.css'
// import App from './App.jsx'
// import {Provider} from 'react-redux'
// import {store} from './redux/store.js'

// createRoot(document.getElementById('root')).render(
//   <Provider store={store} >
//     <App />
//   </Provider>
// )


//example-3 
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import {Provider} from 'react-redux'
import {store} from './redux/store.js'

createRoot(document.getElementById('root')).render(
  <Provider store={store} >
    <App />
  </Provider>
)
