import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  score1: 0,
  score2: 15,
};

const scoreSlice = createSlice({
  name: "score",
  initialState,
  reducers: {
    increaseScore1: (state) => {
      state.score1 += 1;
    },
    increaseScore2: (state) => {
      state.score2 += 1;
    },
  },
});

export const { increaseScore1, increaseScore2 } = scoreSlice.actions;
export default scoreSlice.reducer;