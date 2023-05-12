import { configureStore } from "@reduxjs/toolkit";
// import { api } from "./api";
import UserSliceReducer from "./UserSlice";
import AuthSliceReducer from "./AuthSlice";
import thunk from "redux-thunk";
import storage from "redux-persist/lib/storage";
import { persistReducer, persistStore } from "redux-persist";

const persistConfig = {
  key: "root",
  storage
};

const persistedReducer = persistReducer(persistConfig, AuthSliceReducer);

export const store = configureStore({
  reducer: {
    user: UserSliceReducer,
    auth: persistedReducer
    // [api.reducerPath]: api.reducer
  },
  middleware: [thunk]
  // middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(api.middleware)
});

export const persistor = persistStore(store);

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;
