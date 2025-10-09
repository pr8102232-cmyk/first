import { configureStore } from "@reduxjs/toolkit";
import combineReducers from "./firstStepReducer";

const store = configureStore({
    reducer: combineReducers
});

export type AppDispatch = typeof store.dispatch;
export default store;

