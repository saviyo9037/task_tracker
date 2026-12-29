import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

function App() {
  return <main><h1>TaskFlow</h1><p>Implementation foundation ready.</p></main>;
}

createRoot(document.getElementById('root')).render(
  <StrictMode><App /></StrictMode>,
);
