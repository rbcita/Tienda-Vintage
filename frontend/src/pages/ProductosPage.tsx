import { Link } from "react-router-dom";
import ProductosFetch from "../components/productos/ProductosFetch";
import CotizacionBanner from "../components/productos/CotizacionBanner";

function ProductosPage() {
  return (
    <div>
      <CotizacionBanner />
      <Link to="/productos/nuevo" className="btn-vintage" style={{ display: "inline-block", marginBottom: "10px" }}>
        + Nuevo Producto
      </Link>
      <ProductosFetch />
    </div>
  );
}

export default ProductosPage;
