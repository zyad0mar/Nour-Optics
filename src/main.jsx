import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import ErrorBoundary from "./components/ErrorBoundary/ErrorBoundary.jsx";
import { CartProvider } from "./context/CartContext.jsx";
import { CartFeedbackProvider } from "./context/CartFeedbackContext.jsx";
import "./styles/global.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <CartProvider>
        <CartFeedbackProvider>
          <App />
        </CartFeedbackProvider>
      </CartProvider>
    </ErrorBoundary>
  </React.StrictMode>
);