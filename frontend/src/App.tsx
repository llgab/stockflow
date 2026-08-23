import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom"

import Dashboard from "./pages/Dashboard"
import Products from "./pages/Products"
import Categories from "./pages/Categories"
import StockMovements from "./pages/StockMovements"

import { LanguageProvider } from "./context/LanguageContext"

import "./App.css"

function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={<Dashboard />}
          />

          <Route
            path="/products"
            element={<Products />}
          />

          <Route
            path="/categories"
            element={<Categories />}
          />

          <Route
            path="/stock-movements"
            element={<StockMovements />}
          />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  )
}

export default App