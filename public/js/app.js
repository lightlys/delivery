const API = '/api';
const STATUS = ['recebido', 'em_preparo', 'saiu_para_entrega', 'entregue', 'cancelado'];
const STATUS_TXT = {
  recebido: 'Recebido', em_preparo: 'Em preparo', saiu_para_entrega: 'Saiu para entrega',
  entregue: 'Entregue', cancelado: 'Cancelado'
};

// Dados vindos da API ficam guardados aqui
const estado = { categorias: [], produtos: [], clientes: [], pedidos: [], carrinho: [] };

const $ = (id) => document.getElementById(id);
const moeda = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

// ---------- Comunicação com a API (fetch) ----------
async function api(rota, metodo = 'GET', corpo) {
  const opcoes = { method: metodo, headers: {} };
  if (corpo !== undefined) {
    opcoes.headers['Content-Type'] = 'application/json';
    opcoes.body = JSON.stringify(corpo);
  }
  const resposta = await fetch(API + rota, opcoes);
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(dados.erro || 'Erro na requisição');
  return dados;
}

function aviso(mensagem, erro = false) {
  const el = $('aviso');
  el.textContent = mensagem;
  el.className = 'aviso ' + (erro ? 'erro' : 'ok');
  el.hidden = false;
  clearTimeout(aviso.timer);
  aviso.timer = setTimeout(() => { el.hidden = true; }, 3500);
}

async function carregarTudo() {
  try {
    [estado.categorias, estado.produtos, estado.clientes, estado.pedidos] = await Promise.all([
      api('/categorias'), api('/produtos'), api('/clientes'), api('/pedidos')
    ]);
    renderTudo();
  } catch (e) {
    aviso('Não foi possível carregar os dados: ' + e.message, true);
  }
}

// ---------- Navegação entre seções ----------
document.querySelectorAll('nav button').forEach((botao) => {
  botao.addEventListener('click', () => mostrarSecao(botao.dataset.secao));
});

function mostrarSecao(nome) {
  document.querySelectorAll('.secao').forEach((s) => { s.hidden = s.id !== `secao-${nome}`; });
  document.querySelectorAll('nav button').forEach((b) => b.classList.toggle('ativo', b.dataset.secao === nome));
}

// ---------- Renderização (DOM dinâmico) ----------
function preencherSelect(el, itens, rotulo, vazio) {
  const atual = el.value;
  el.innerHTML = (vazio ? `<option value="">${vazio}</option>` : '') +
    itens.map((i) => `<option value="${i.id}">${esc(rotulo(i))}</option>`).join('');
  if (atual) el.value = atual;
}

function renderTudo() {
  renderCardapio();
  renderCategorias();
  renderProdutos();
  renderClientes();
  renderFormPedido();
  renderPedidos();
  renderCarrinho();
}

function renderCardapio() {
  const filtro = $('filtro-categoria');
  preencherSelect(filtro, estado.categorias, (c) => c.nome, 'Todas as categorias');
  const lista = estado.produtos.filter((p) => !filtro.value || String(p.categoriaId) === filtro.value);

  $('cards-produtos').innerHTML = lista.length ? lista.map((p) => `
    <article class="card ${p.disponivel ? '' : 'indisponivel'}">
      <span class="tag">${esc(p.categoria?.nome)}</span>
      <h3>${esc(p.nome)}</h3>
      <p>${esc(p.descricao)}</p>
      <strong>${moeda(p.preco)}</strong>
      <button ${p.disponivel ? '' : 'disabled'} onclick="adicionarAoCarrinho(${p.id}, 1)">
        ${p.disponivel ? 'Adicionar ao pedido' : 'Indisponível'}
      </button>
    </article>`).join('') : '<p>Nenhum produto encontrado.</p>';
}
$('filtro-categoria').addEventListener('change', renderCardapio);

function renderCategorias() {
  $('tabela-categorias').innerHTML = estado.categorias.map((c) => `
    <tr><td>${c.id}</td><td>${esc(c.nome)}</td>
    <td><button onclick="editarCategoria(${c.id})">Editar</button>
        <button class="perigo" onclick="excluir('categorias', ${c.id})">Excluir</button></td></tr>`).join('');
}

function renderProdutos() {
  preencherSelect($('form-produto').elements.categoriaId, estado.categorias, (c) => c.nome);
  $('tabela-produtos').innerHTML = estado.produtos.map((p) => `
    <tr><td>${p.id}</td><td>${esc(p.nome)}</td><td>${esc(p.categoria?.nome)}</td>
    <td>${moeda(p.preco)}</td><td>${p.disponivel ? 'Sim' : 'Não'}</td>
    <td><button onclick="editarProduto(${p.id})">Editar</button>
        <button class="perigo" onclick="excluir('produtos', ${p.id})">Excluir</button></td></tr>`).join('');
}

function renderClientes() {
  $('tabela-clientes').innerHTML = estado.clientes.map((c) => `
    <tr><td>${c.id}</td><td>${esc(c.nome)}</td><td>${esc(c.telefone)}</td><td>${esc(c.endereco)}</td>
    <td><button onclick="editarCliente(${c.id})">Editar</button>
        <button class="perigo" onclick="excluir('clientes', ${c.id})">Excluir</button></td></tr>`).join('');
}

function renderFormPedido() {
  preencherSelect($('pedido-cliente'), estado.clientes, (c) => c.nome);
  preencherSelect($('pedido-produto'), estado.produtos.filter((p) => p.disponivel), (p) => `${p.nome} - ${moeda(p.preco)}`);
}

function renderPedidos() {
  $('lista-pedidos').innerHTML = estado.pedidos.length ? estado.pedidos.map((p) => `
    <article class="pedido">
      <header><h3>Pedido #${p.id} - ${esc(p.cliente?.nome)}</h3><strong>${moeda(p.total)}</strong></header>
      <ul>${p.itens.map((i) => `<li>${i.quantidade}x ${esc(i.produto?.nome)} (${moeda(i.precoUnitario)})</li>`).join('')}</ul>
      ${p.observacao ? `<p><em>Obs.: ${esc(p.observacao)}</em></p>` : ''}
      <p class="endereco">Entrega: ${esc(p.cliente?.endereco)}</p>
      <label>Status
        <select onchange="mudarStatus(${p.id}, this.value)">
          ${STATUS.map((s) => `<option value="${s}" ${s === p.status ? 'selected' : ''}>${STATUS_TXT[s]}</option>`).join('')}
        </select>
      </label>
      <button class="perigo" onclick="excluir('pedidos', ${p.id})">Excluir</button>
    </article>`).join('') : '<p>Nenhum pedido ainda.</p>';
}

// ---------- Carrinho (montagem do pedido) ----------
function adicionarAoCarrinho(produtoId, quantidade) {
  const item = estado.carrinho.find((i) => i.produtoId === produtoId);
  if (item) item.quantidade += quantidade;
  else estado.carrinho.push({ produtoId, quantidade });
  renderCarrinho();
  aviso('Item adicionado ao pedido (aba Pedidos)');
}

function removerDoCarrinho(produtoId) {
  estado.carrinho = estado.carrinho.filter((i) => i.produtoId !== produtoId);
  renderCarrinho();
}

function renderCarrinho() {
  let total = 0;
  $('carrinho').innerHTML = estado.carrinho.length ? estado.carrinho.map((i) => {
    const produto = estado.produtos.find((p) => p.id === i.produtoId);
    if (!produto) return '';
    const subtotal = Number(produto.preco) * i.quantidade;
    total += subtotal;
    return `<li><span>${i.quantidade}x ${esc(produto.nome)} - ${moeda(subtotal)}</span>
      <button type="button" class="perigo" onclick="removerDoCarrinho(${i.produtoId})">Remover</button></li>`;
  }).join('') : '<li>Carrinho vazio</li>';
  $('total-carrinho').textContent = moeda(total);
}

$('btn-add-item').addEventListener('click', () => {
  const produtoId = Number($('pedido-produto').value);
  const quantidade = Number($('pedido-qtd').value);
  if (!produtoId || quantidade < 1) return aviso('Escolha um produto e uma quantidade válida', true);
  adicionarAoCarrinho(produtoId, quantidade);
});

$('form-pedido').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (estado.carrinho.length === 0) return aviso('Adicione ao menos um item ao pedido', true);
  try {
    await api('/pedidos', 'POST', {
      clienteId: Number($('pedido-cliente').value),
      observacao: $('pedido-obs').value,
      itens: estado.carrinho
    });
    estado.carrinho = [];
    $('pedido-obs').value = '';
    aviso('Pedido criado com sucesso!');
    await carregarTudo();
  } catch (err) { aviso(err.message, true); }
});

async function mudarStatus(id, status) {
  try {
    await api(`/pedidos/${id}`, 'PUT', { status });
    aviso('Status atualizado');
    await carregarTudo();
  } catch (err) { aviso(err.message, true); }
}

// ---------- CRUD genérico dos formulários (POST / PUT) ----------
function ligarFormulario(formId, recurso, coletar) {
  const form = $(formId);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = form.elements.id.value;
    try {
      await api(id ? `/${recurso}/${id}` : `/${recurso}`, id ? 'PUT' : 'POST', coletar(form.elements));
      aviso(id ? 'Atualizado com sucesso!' : 'Cadastrado com sucesso!');
      form.reset();
      form.elements.id.value = '';
      await carregarTudo();
    } catch (err) { aviso(err.message, true); }
  });

  form.addEventListener('reset', () => setTimeout(() => { form.elements.id.value = ''; }, 0));
}

ligarFormulario('form-categoria', 'categorias', (f) => ({ nome: f.nome.value }));
ligarFormulario('form-cliente', 'clientes', (f) => ({
  nome: f.nome.value, telefone: f.telefone.value, endereco: f.endereco.value
}));
ligarFormulario('form-produto', 'produtos', (f) => ({
  nome: f.nome.value, descricao: f.descricao.value, preco: f.preco.value,
  categoriaId: Number(f.categoriaId.value), disponivel: f.disponivel.checked
}));

// ---------- Editar e excluir ----------
function preencherForm(formId, dados) {
  const form = $(formId);
  for (const [campo, valor] of Object.entries(dados)) {
    const el = form.elements[campo];
    if (!el || typeof el.value === 'undefined') continue;
    if (el.type === 'checkbox') el.checked = Boolean(valor);
    else el.value = valor ?? '';
  }
  form.scrollIntoView({ behavior: 'smooth' });
}
const editarCategoria = (id) => preencherForm('form-categoria', estado.categorias.find((c) => c.id === id));
const editarProduto = (id) => preencherForm('form-produto', estado.produtos.find((p) => p.id === id));
const editarCliente = (id) => preencherForm('form-cliente', estado.clientes.find((c) => c.id === id));

async function excluir(recurso, id) {
  if (!confirm('Confirma a exclusão?')) return;
  try {
    await api(`/${recurso}/${id}`, 'DELETE');
    aviso('Removido com sucesso');
    await carregarTudo();
  } catch (err) { aviso(err.message, true); }
}

carregarTudo();
