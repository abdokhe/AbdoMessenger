import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { store } from "./redux/store";
import { Provider } from "react-redux";

// api
// import { api } from './redux/api';
// import { ApiProvider } from '@reduxjs/toolkit/dist/query/react';

// STORE -> Global state
// ACTION -> change state
// REDUCER
// DISPATCH

const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);
root.render(
    <React.StrictMode>
        <Provider store={store}>
            <App />
        </Provider>
    </React.StrictMode>
);
