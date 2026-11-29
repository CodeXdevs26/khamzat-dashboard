import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";

type TContentScope = {
  targetLanguageId: string;
};

const initialState: TContentScope = {
  targetLanguageId: "",
};

const contentScopeSlice = createSlice({
  name: "contentScope",
  initialState,
  reducers: {
    setTargetLanguageId: (state, action: PayloadAction<string>) => {
      state.targetLanguageId = action.payload;
    },
  },
});

export const { setTargetLanguageId } = contentScopeSlice.actions;
export default contentScopeSlice.reducer;

export const selectTargetLanguageId = (state: RootState) =>
  state.contentScope.targetLanguageId;
