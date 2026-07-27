import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UiState {
  /** The job currently shown in the detail pane. */
  selectedJobId: string | null;
}

const initialState: UiState = {
  selectedJobId: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    jobSelected(state, action: PayloadAction<string>) {
      state.selectedJobId = action.payload;
    },
    selectionCleared(state) {
      state.selectedJobId = null;
    },
  },
});

export const { jobSelected, selectionCleared } = uiSlice.actions;
export default uiSlice.reducer;
