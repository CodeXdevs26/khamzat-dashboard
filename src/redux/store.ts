import { configureStore } from "@reduxjs/toolkit";
import authReducer from "@/redux/slice/authSlice";
import contentScopeReducer from "@/redux/slice/contentScopeSlice";
import storage from "redux-persist/lib/storage";
import {
  persistReducer,
  persistStore,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";
import { baseApi } from "./api/baseApi";

const authPersistConfig = {
  key: "auth",
  storage,
};

const contentScopePersistConfig = {
  key: "contentScope",
  storage,
};

const persistedAuthReducer = persistReducer(authPersistConfig, authReducer);
const persistedContentScopeReducer = persistReducer(
  contentScopePersistConfig,
  contentScopeReducer,
);

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    auth: persistedAuthReducer,
    contentScope: persistedContentScopeReducer,
  },
  middleware: (getDefaultMiddleWares) =>
    getDefaultMiddleWares({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(baseApi.middleware),
});

export const persistor = persistStore(store);

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;
