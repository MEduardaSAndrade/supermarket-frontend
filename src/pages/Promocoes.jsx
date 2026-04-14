import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";
import "./Pagina.css";

export default function Promocoes() {
  const [produtos, setProdutos] = useState([]);
  const [promocoes, setPromocoes] = useState([]);
  const [produtoId, setProdutoId] = useState("");
  const [desconto, setDesconto] = useState("");
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  useEffect(() => { carregar(); }, []);

  async function carregar() {
    const [p, pr] = await Promise.all([api.get("/produtos"), api.get("/promocoes")]);
    setProdutos(p.data);
    setPromocoes(pr.data);
  }

  function feedback(msg, tipo = "sucesso") {
    tipo === "sucesso" ? setSucesso(msg) : setErro(msg);
    setTimeout(() => { setSucesso(""); setErro(""); }, 3000);
  }

  async function handleAplicar(e) {
    e.preventDefault();
    try {
      await api.post("/promocoes", { produto_id: Number(produtoId), desconto: Number(desconto) });
      feedback("Promoção aplicada com sucesso!");
      setProdutoId(""); setDesconto("");
      carregar();
    } catch (err) {
      feedback(err.response?.data?.erro || "Erro ao aplicar promoção.", "erro");
    }
  }

  async function remover(produto_id) {
    if (!window.confirm("Remover esta promoção?")) return;
    try {
      await api.delete(`/promocoes/${produto_id}`);
      feedback("Promoção removida!");
      carregar();
    } catch {
      feedback("Erro ao remover promoção.", "erro");
    }
  }

  const produtosSemPromocao = produtos.filter(p => !p.em_promocao);

  return (
    <>
      <Navbar />
      <div className="pagina">
        <h2>🏷️ Aplicar Promoção</h2>

        {sucesso && <div className="alerta sucesso">{sucesso}</div>}
        {erro && <div className="alerta erro">{erro}</div>}

        <form onSubmit={handleAplicar} className="form-card">
          <div className="form-grid">
            <div className="form-group">
              <label>Produto</label>
              <select value={produtoId} onChange={e => setProdutoId(e.target.value)} required>
                <option value="">Selecione um produto...</option>
                {produtosSemPromocao.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.nome} — R$ {Number(p.preco_atual).toFixed(2)}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Desconto (%)</label>
              <input
                type="number" min="1" max="99"
                value={desconto}
                onChange={e => setDesconto(e.target.value)}
                placeholder="Ex: 20"
                required
              />
            </div>
          </div>
          <div className="form-acoes">
            <button type="submit" className="btn btn-primary">Aplicar Promoção</button>
          </div>
        </form>

        <h2>🔥 Promoções Ativas</h2>
        <div className="tabela-wrapper">
          <table className="tabela">
            <thead>
              <tr>
                <th>Produto</th><th>Tipo</th><th>Preço Original</th><th>Desconto</th><th>Preço c/ Desconto</th><th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {promocoes.length === 0 && (
                <tr><td colSpan="6" className="vazio">Nenhuma promoção ativa.</td></tr>
              )}
              {promocoes.map(p => (
                <tr key={p.id}>
                  <td>{p.nome}</td>
                  <td>{p.tipo}</td>
                  <td>R$ {Number(p.preco_atual).toFixed(2)}</td>
                  <td><span className="badge promocao">{p.desconto}% OFF</span></td>
                  <td><strong>R$ {Number(p.preco_promocao).toFixed(2)}</strong></td>
                  <td>
                    <button className="btn btn-sm btn-danger" onClick={() => remover(p.id)}>Remover</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
