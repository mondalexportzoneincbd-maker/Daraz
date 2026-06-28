
// main.jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { HashRouter } from 'react-router-dom'
import ShopContextProvider from './context/ShopContext.jsx' // This matches your export
import { SellerProvider } from './context/SellerContext';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <ShopContextProvider> {/* ShopContextProvider must be outer */}
        <SellerProvider>    {/* SellerProvider inside ShopContextProvider */}
          <App />
        </SellerProvider>
      </ShopContextProvider>
    </HashRouter>
  </StrictMode>,
)