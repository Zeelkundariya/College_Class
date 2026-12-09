// example-1 back amount

// import { createSlice } from "@reduxjs/toolkit";

// const initialState = {
//     balance: 700
// };

// const bankSlice = createSlice({
//     name: "bank",
//     initialState,
//     reducers: {
//         deposit: (state, action) => {
//             state.balance += action.payload;
//         },
//         withdraw: (state, action) => {
//             state.balance -= action.payload;
//         },
//         reset: () => initialState
//     }
// });

// export const { deposit, withdraw, reset } = bankSlice.actions;

// export default bankSlice.reducer;





//example -2 count
// import { createSlice } from '@reduxjs/toolkit';

// const initialState = {
//   count: 0,
// };

// const counterSlice = createSlice({
//   name: 'counter',
//   initialState,
//   reducers: {
//     increases: (state, action) => {
//       state.count += action.payload;
//     },
//     decreases: (state, action) => {
//       state.count -= action.payload;
//     },
//     reset: (state) => {
//       state.count = 0;
//     },
//   },
// });

// export const { increases, decreases, reset } = counterSlice.actions;

// export default counterSlice.reducer;


//example-3

// import { createSlice } from "@reduxjs/toolkit";

// const initialState = {
//   users: []
// };

// const userSlice = createSlice({
//   name: "user",
//   initialState,
//   reducers: { 
//     addUser: (state, action) => {
//       state.users.push(action.payload);
//     }
//   }
// });

// export const { addUser } = userSlice.actions;

// export default userSlice.reducer;







import {createSlice} from "@reduxjs/toolkit"

const initialState={
  user:[]
}

const userSlice = createSlice({
  name:"user",
  initialState,
  reducers:{
    addUser:(state,action) =>{
      state.user.push(action.upload)
    }
  }
})

export const {addUser} =  userSlice.actions

export default userSlice.reducer