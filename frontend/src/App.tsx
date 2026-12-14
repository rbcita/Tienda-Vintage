import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import RutaProtegida from "./components/auth/RutaProtegida";

import LoginPage from "./pages/LoginPage";
import RegistroPage from "./pages/RegistroPage";

import UsuariosPage from "./pages/UsuariosPage";
import NuevoUsuarioPage from "./pages/NuevoUsuarioPage";
import EditarUsuarioPage from "./pages/EditarUsuarioPage";

import ProductosPage from "./pages/ProductosPage";
import NuevoProductoPage from "./pages/NuevoProductoPage";
import EditarProductoPage from "./pages/EditarProductoPage";

import PedidosPage from "./pages/PedidosPage";
import NuevoPedidoPage from "./pages/NuevoPedidoPage";
import logoTienda from "./assets/logo_tienda_vintage.jpg";
import "./App.css";

function App() {
  return (
    <div className="App">
      <div className="encabezado-centrado">
        {/* Agregamos el logo aqui, justo encima del titulo */}
        <img src={logoTienda} alt="Logo Tienda Vintage" className="logo-principal" />
        <h1>Tienda Vintage</h1>
        <Navbar />
      </div>

      <Routes></Routes>

      <Routes>
        <Route path="/" element={<Navigate to="/usuarios" replace />} />

        {/* Rutas públicas */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegistroPage />} />

        {/* Rutas protegidas: requieren sesión iniciada */}
        <Route
          path="/usuarios"
          element={
            <RutaProtegida>
              <UsuariosPage />
            </RutaProtegida>
          }
        />
        <Route
          path="/usuarios/nuevo"
          element={
            <RutaProtegida>
              <NuevoUsuarioPage />
            </RutaProtegida>
          }
        />
        <Route
          path="/usuarios/:id/editar"
          element={
            <RutaProtegida>
              <EditarUsuarioPage />
            </RutaProtegida>
          }
        />

        <Route
          path="/productos"
          element={
            <RutaProtegida>
              <ProductosPage />
            </RutaProtegida>
          }
        />
        <Route
          path="/productos/nuevo"
          element={
            <RutaProtegida>
              <NuevoProductoPage />
            </RutaProtegida>
          }
        />
        <Route
          path="/productos/:id/editar"
          element={
            <RutaProtegida>
              <EditarProductoPage />
            </RutaProtegida>
          }
        />

        <Route
          path="/pedidos"
          element={
            <RutaProtegida>
              <PedidosPage />
            </RutaProtegida>
          }
        />
        <Route
          path="/pedidos/nuevo"
          element={
            <RutaProtegida>
              <NuevoPedidoPage />
            </RutaProtegida>
          }
        />
      </Routes>
    </div>
  );
}

export default App;
