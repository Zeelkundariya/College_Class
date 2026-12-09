// import { configureStore } from "@reduxjs/toolkit";
// import bankReducer from "./slice";

// export const store = configureStore({
//   reducer: {
//     bank: bankReducer,
//   },
// });



// example-2 count 
// import { configureStore } from '@reduxjs/toolkit';
// import counterReducer from './slice';

// export const store = configureStore({
//   reducer: {
//     counter: counterReducer,
//   },
// });




// example-3 input name email password form
// import { configureStore } from "@reduxjs/toolkit";
// import  userReducer  from "./slice";

// export const store = configureStore({
//   reducer:{
//     user: userReducer
//   }
// })



import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./slice"

export const store = configureStore({
  reducer:{
    user:userReducer
  }
})
