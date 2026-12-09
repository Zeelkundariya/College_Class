import { configureStore } from '@reduxjs/toolkit'
import counterReducer from '../features/counter/counterSlice.jsx'
import cartReducer from "../features/cart/cartSlice.jsx"

export const store = configureStore({
    reducer: {
        counter: counterReducer,
        cart: cartReducer,
    },
})



import { configureStore } from 'reduxjs/toolkit'
import counterReducer from '../features/counter/counterSlice.jsx'
import cartReducer from '../features/counter'