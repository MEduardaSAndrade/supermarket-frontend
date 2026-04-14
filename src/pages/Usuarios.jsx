import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Pagina.css";

const VAZIO = { nome: "", email: "", senha: "", cpf: "" };

export default function Usuarios() {
  const { usuario } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [form, setForm] = useState(VAZIO);
  const [editandoId, setEditandoId] = useState(null);
  const [detalhe, setDetalhe] = useState(null);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  useEffect(() => { carregar(); }, []);

  async function carregar() {
    const { data } = await api.get("/usuarios");
    setUsuarios(data);
  }

  function feedback(msg, tipo = "sucesso") {
    tipo === "sucesso" ? setSucesso(msg) : setErro(msg);
    setTimeout(() => { setSucesso(""); setErro(""); }, 3000);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editandoId) {
        const payload = { ...form };
        if (!payload.senha) delete payload.senha;
        await api.put(`/usuarios/${editandoId}`, payload);
        feedback("Usuário atualizado com sucesso!");
      } else {
        await api.post("/usuarios", form);
        feedback("Usuário cadastrado com sucesso!");
      }
      setForm(VAZIO);
      setEditandoId(null);
      carregar();
    } catch (err) {
      feedback(err.response?.data?.erro || "Erro ao salvar usuário.", "erro");
    }
  }

  function editar(usuario) {
    setDetalhe(null);
    setEditandoId(usuario.id);
    setForm({ nome: usuario.nome, email: usuario.email, senha: "", cpf: usuario.cpf });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function remover(id) {
    if (!window.confirm("Remover este usuário?")) return;
    try {
      await api.delete(`/usuarios/${id}`);
      feedback("Usuário removido!");
      setDetalhe(null);
      carregar();
    } catch {
      feedback("Erro ao remover usuário.", "erro");
    }
  }

  return (
    <>
      <Navbar />
      <div className="pagina">
        <h2>{editandoId ? "✏️ Editar Usuário" : "➕ Novo Usuário"}</h2>

        {sucesso && <div className="alerta sucesso">{sucesso}</div>}
        {erro && <div className="alerta erro">{erro}</div>}

        <form onSubmit={handleSubmit} className="form-card">
          <div className="form-grid">
            <div className="form-group">
              <label>Nome</label>
              <input value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="funcionario@supermercado.com"
  pattern="[^\s@]+@[^\s@]+\.[^\s@]+"required />
            </div>
            <div className="form-group">
              <label>{editandoId ? "Nova Senha (deixe em branco para manter)" : "Senha"}</label>
              <input type="password" value={form.senha} onChange={e => setForm({ ...form, senha: e.target.value })} required={!editandoId} />
            </div>
            <div className="form-group">
              <label>CPF</label>
                <input
                  value={form.cpf}
                  onChange={e => {
                    // Aplica máscara automática: 000.000.000-00
                    const v = e.target.value
                      .replace(/\D/g, "")
                      .replace(/(\d{3})(\d)/, "$1.$2")
                      .replace(/(\d{3})(\d)/, "$1.$2")
                      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
                    setForm({ ...form, cpf: v });
                  }}
                  placeholder="000.000.000-00"
                  maxLength={14}
                  required
                />
            </div>
          </div>
          <div className="form-acoes">
            <button type="submit" className="btn btn-primary">
              {editandoId ? "Salvar Alterações" : "Cadastrar Usuário"}
            </button>
            {editandoId && (
              <button type="button" className="btn btn-secondary" onClick={() => { setForm(VAZIO); setEditandoId(null); }}>
                Cancelar
              </button>
            )}
          </div>
        </form>

        <h2>👥 Usuários Cadastrados</h2>

        {detalhe && (
          <div className="detalhe-card">
            <h3>📋 Detalhes do Usuário</h3>
            <p><strong>ID:</strong> {detalhe.id}</p>
            <p><strong>Nome:</strong> {detalhe.nome}</p>
            <p><strong>Email:</strong> {detalhe.email}</p>
            <p><strong>CPF:</strong> {detalhe.cpf}</p>
            <p><strong>Cadastrado em:</strong> {detalhe.criado_em}</p>
            <button className="btn btn-secondary" onClick={() => setDetalhe(null)}>Fechar</button>
          </div>
        )}

        <div className="tabela-wrapper">
          <table className="tabela">
            <thead>
              <tr><th>Nome</th><th>Email</th><th>CPF</th><th>Ações</th></tr>
            </thead>
            <tbody>
              {usuarios.length === 0 && (
                <tr><td colSpan="4" className="vazio">Nenhum usuário cadastrado.</td></tr>
              )}
              {usuarios.map(u => (
                <tr key={u.id} className={detalhe?.id === u.id ? "selecionado" : ""}>
                  <td>{u.nome}</td>
                  <td>{u.email}</td>
                  <td>{u.cpf}</td>
                  <td>
                    <button className="btn btn-sm btn-info" onClick={() => setDetalhe(u)}>Detalhes</button>
                    <button className="btn btn-sm btn-edit" onClick={() => editar(u)}>Editar</button>
                    {u.id !== 1 && u.id !== usuario?.id && (
  <button className="btn btn-sm btn-danger" onClick={() => remover(u.id)}>Remover</button>
)}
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
