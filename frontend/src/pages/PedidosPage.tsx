import { Link } from "react-router-dom";
import PedidosFetch from "../components/pedidos/PedidosFetch";

function PedidosPage() {
  return (
    <div>
      <Link to="/pedidos/nuevo" className="btn-vintage" style={{ display: "inline-block", marginBottom: "10px" }}>
        + Nuevo Pedido
      </Link>
      <PedidosFetch />
    </div>
  );
}

export default PedidosPage;
