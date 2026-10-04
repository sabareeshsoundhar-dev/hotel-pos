import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Developer Credits (Visible in Browser DevTools Console)
console.log(
  "%c 🧾 Bill Plus – Restaurant POS & Billing System \n 🏷️ Enterprise Restaurant POS & Offline Billing Solution \n 👨‍💻 Engineered by Sabareesh \n 🌐 Portfolio: https://sabareeshdev.vercel.app \n 💼 LinkedIn: https://www.linkedin.com/in/sabareeshsoundharg/ ",
  "background: #0f172a; color: #c084fc; font-size: 11px; font-weight: bold; padding: 8px 12px; border-radius: 6px;"
);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
