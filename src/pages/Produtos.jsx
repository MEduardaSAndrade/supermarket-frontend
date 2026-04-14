import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";
import "./Pagina.css";

const VAZIO = { nome: "", tipo: "", descricao: "", preco_atual: "", data_validade: "" };

export default function Produtos() {
  const [produtos, setProdutos] = useState([]);
  const [form, setForm] = useState(VAZIO);
  const [editandoId, setEditandoId] = useState(null);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  useEffect(() => { carregar(); }, []);

  async function carregar() {
    const { data } = await api.get("/produtos");
    setProdutos(data);
  }

  function feedback(msg, tipo = "sucesso") {
    tipo === "sucesso" ? setSucesso(msg) : setErro(msg);
    setTimeout(() => { setSucesso(""); setErro(""); }, 3000);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editandoId) {
        await api.put(`/produtos/${editandoId}`, form);
        feedback("Produto atualizado com sucesso!");
      } else {
        await api.post("/produtos", form);
        feedback("Produto cadastrado com sucesso!");
      }
      setForm(VAZIO);
      setEditandoId(null);
      carregar();
    } catch (err) {
      feedback(err.response?.data?.erro || "Erro ao salvar produto.", "erro");
    }
  }

  function editar(produto) {
    setEditandoId(produto.id);
    setForm({
      nome: produto.nome,
      tipo: produto.tipo,
      descricao: produto.descricao,
      preco_atual: produto.preco_atual,
      data_validade: produto.data_validade,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function remover(id) {
    if (!window.confirm("Remover este produto?")) return;
    try {
      await api.delete(`/produtos/${id}`);
      feedback("Produto removido!");
      carregar();
    } catch {
      feedback("Erro ao remover produto.", "erro");
    }
  }

  return (
    <>
      <Navbar />
      <div className="pagina">
        <h2>{editandoId ? "✏️ Editar Produto" : "➕ Novo Produto"}</h2>

        {sucesso && <div className="alerta sucesso">{sucesso}</div>}
        {erro && <div className="alerta erro">{erro}</div>}

        <form onSubmit={handleSubmit} className="form-card">
          <div className="form-grid">
            <div className="form-group">
              <label>Nome</label>
              <input value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Tipo</label>
              <input value={form.tipo} onChange={e => setForm({ ...form, tipo: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Preço Atual (R$)</label>
              <input type="number" step="0.01" value={form.preco_atual} onChange={e => setForm({ ...form, preco_atual: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Data de Validade</label>
              <input type="date" value={form.data_validade} onChange={e => setForm({ ...form, data_validade: e.target.value })} required />
            </div>
            <div className="form-group full">
              <label>Descrição</label>
              <input value={form.descricao} onChange={e => setForm({ ...form, descricao: e.target.value })} />
            </div>
          </div>
          <div className="form-acoes">
            <button type="submit" className="btn btn-primary">
              {editandoId ? "Salvar Alterações" : "Cadastrar Produto"}
            </button>
            {editandoId && (
              <button type="button" className="btn btn-secondary" onClick={() => { setForm(VAZIO); setEditandoId(null); }}>
                Cancelar
              </button>
            )}
          </div>
        </form>

        <h2>📦 Produtos Cadastrados</h2>
        <div className="tabela-wrapper">
          <table className="tabela">
            <thead>
              <tr>
                <th>Nome</th><th>Tipo</th><th>Preço</th><th>Promoção</th><th>Validade</th><th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {produtos.length === 0 && (
                <tr><td colSpan="6" className="vazio">Nenhum produto cadastrado.</td></tr>
              )}
              {produtos.map(p => (
                <tr key={p.id}>
                  <td>{p.nome}</td>
                  <td>{p.tipo}</td>
                  <td>R$ {Number(p.preco_atual).toFixed(2)}</td>
                  <td>
                    {p.em_promocao
                      ? <span className="badge promocao">R$ {Number(p.preco_promocao).toFixed(2)}</span>
                      : <span className="badge normal">—</span>}
                  </td>
                  <td>{p.data_validade}</td>
                  <td>
                    <button className="btn btn-sm btn-edit" onClick={() => editar(p)}>Editar</button>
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
