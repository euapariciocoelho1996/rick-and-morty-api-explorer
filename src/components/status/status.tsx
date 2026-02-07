import "./status.css";

interface StatusProps {
  status: string;
}

function Status({ status }: StatusProps) {
  if (status === "Alive") {
    return (
      <div className="status">
        <span className="status-alive">● Vivo</span>
      </div>
    );
  }

  if (status === "Dead") {
    return (
      <div className="status">
        <span className="status-dead">● Morto</span>
      </div>
    );
  }

  return (
    <div className="status">
      <span className="status-unknown">● Desconhecido</span>
    </div>
  );
}

export default Status;
