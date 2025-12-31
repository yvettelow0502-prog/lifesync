
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx'; // 明确添加 .tsx 扩展名

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
