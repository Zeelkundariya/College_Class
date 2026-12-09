// createslice -> It's a method used to hold state + reducer....
// createAsyncThung -> It's a method use to create a asynchronus method to fecth api....

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchFood = createAsyncThunk(
    'food/fetchFood',
    async () => {
        const response = await fetch('https://api.spoonacular.com/recipes/716429/information?apiKey=3557b84c1fdb4a03bbcf21316cd22941&includeNutrition=true.');
        return response.json(); 
    }
);

const foodSlice = createSlice({
    name: 'food',
    initialState: { data: [], loading: false, error: null },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchFood.pending, (state) => {
                console.log("pending phase....");
                state.loading = true;
                state.error = null; // Clear previous errors
            })
            .addCase(fetchFood.fulfilled, (state, action) => {
                console.log("data got phase....");
                state.loading = false;
                state.data = action.payload;
            })
            .addCase(fetchFood.rejected, (state, action) => {
                console.log("error phase....", action.error.message || action.payload);
                state.loading = false;
                state.error = action.payload || action.error.message;
            });
    }
});

export default foodSlice.reducer;