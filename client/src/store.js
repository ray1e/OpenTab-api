import { configureStore } from "@reduxjs/toolkit";
import { openTabApi } from "./openTabApi.js";

const store = configureStore({
  reducer: {
    [openTabApi.reducerPath]: openTabApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(openTabApi.middleware),
});

export default store;
