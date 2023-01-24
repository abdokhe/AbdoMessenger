import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { id } from "../types";

export interface UserState {
    currentMessagesProfileId: id | undefined;
}

const initialState: UserState = {
    currentMessagesProfileId: undefined
};

export const UserSlice = createSlice({
    name: "User",
    initialState: initialState,
    reducers: {
        changeState: (state, action: PayloadAction<UserState>) => {
            state.currentMessagesProfileId = action.payload.currentMessagesProfileId;
        }
    }
});

// Action creators are generated for each case reducer function
export const { changeState } = UserSlice.actions;

export default UserSlice.reducer;
