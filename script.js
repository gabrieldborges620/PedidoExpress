const $ = (s) => document.querySelector(s);
const real = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const limpo = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const achar = (lista, nome) => lista.find((o) => o.nome === nome);
const produto = (id) => PRODUTOS.find((p) => p.id === id);

let carrinho = [];
try {
  carrinho = JSON.parse(localStorage.getItem("carrinho") || "[]").filter((i) => produto(i.id));
} catch { carrinho = []; }

// Preço sempre calculado a partir de produtos.js
function unitario(item) {
  let total = produto(item.id).preco;
  total += achar(TIPOS, item.tipo)?.preco || 0;
  total += achar(TAMANHOS, item.tamanho)?.preco || 0;
  (item.extras || []).forEach((e) => (total += achar(EXTRAS, e)?.preco || 0));
  return total;
}

function totais() {
  const subtotal = carrinho.reduce((s, i) => s + unitario(i) * i.qtd, 0);
  const entrega = $("#finalizar").modalidade.value === "Delivery" && carrinho.length ? LOJA.taxaEntrega : 0;
  return { subtotal, entrega, total: subtotal + entrega };
}

function detalhes(item) {
  return [
    item.tipo && `Tipo: ${item.tipo}`,
    item.tamanho && `Tamanho: ${item.tamanho}`,
    item.extras?.length && `Adicionais: ${item.extras.join(", ")}`,
    item.retirar?.length && `Retirar: ${item.retirar.join(", ")}`,
    item.obs && `Observação: ${item.obs}`
  ].filter(Boolean);
}

function desenharCardapio() {
  const categorias = [...new Set(PRODUTOS.map((p) => p.categoria))];
  $("#horario").textContent = LOJA.horario;
  $("#categorias").innerHTML = categorias.map((c, n) => `<a href="#cat${n}">${c}</a>`).join("");
  $("#cardapio").innerHTML = categorias.map((c, n) => `
    <h2 id="cat${n}">${c}</h2>
    <div class="grade">${PRODUTOS.filter((p) => p.categoria === c).map((p) => `
      <article>
        <div class="foto">${p.imagem ? `<img src="${p.imagem}" alt="${p.nome}">` : p.emoji}</div>
        <h3>${p.nome}</h3>
        <p>${p.descricao}</p>
        <strong>${real(p.preco)}</strong>
        <button class="principal" data-add="${p.id}">Adicionar ao carrinho</button>
      </article>`).join("")}
    </div>`).join("");
}

function desenharCarrinho() {
  localStorage.setItem("carrinho", JSON.stringify(carrinho));
  $("#contador").textContent = carrinho.reduce((s, i) => s + i.qtd, 0);
  $("#itens").innerHTML = carrinho.map((i, n) => `
    <div class="item">
      <b>${produto(i.id).nome}</b> <span>${real(unitario(i) * i.qtd)}</span>
      <small>${detalhes(i).map(limpo).join("<br>")}</small>
      <div>
        <button data-acao="menos" data-n="${n}" aria-label="Diminuir">−</button> ${i.qtd}
        <button data-acao="mais" data-n="${n}" aria-label="Aumentar">+</button>
        ${produto(i.id).personalizar ? `<button data-acao="editar" data-n="${n}">Editar</button>` : ""}
        <button data-acao="remover" data-n="${n}">Remover</button>
      </div>
    </div>`).join("") || "<p>Carrinho vazio. Escolha um item no cardápio.</p>";
  const t = totais();
  $("#totais").innerHTML = `<p>Subtotal: ${real(t.subtotal)}<br>Entrega: ${real(t.entrega)}</p><h3>Total: ${real(t.total)}</h3>`;
}

// Tela de personalização (serve para adicionar e editar)
let editando = null;
let atual = null;

function abrirMontagem(id, indice = null) {
  atual = id;
  editando = indice;
  const p = produto(id);
  const item = indice === null ? { qtd: 1 } : carrinho[indice];
  const select = (nome, lista, valor) => `<select name="${nome}">${lista.map((o) =>
    `<option value="${o.nome}" ${o.nome === valor ? "selected" : ""}>${o.nome}${o.preco ? ` (+${real(o.preco)})` : ""}</option>`).join("")}</select>`;
  const caixas = (nome, lista, marcados = []) => lista.map((o) =>
    `<label class="caixa"><input type="checkbox" name="${nome}" value="${o.nome}" ${marcados.includes(o.nome) ? "checked" : ""}> ${o.nome}${o.preco ? ` (+${real(o.preco)})` : ""}</label>`).join("");

  $("#form-montagem").innerHTML = `
    <div class="topo"><h2>${p.nome}</h2><button value="cancelar" formnovalidate>Fechar</button></div>
    <label>Tipo de hambúrguer${select("tipo", TIPOS, item.tipo)}</label>
    <label>Tamanho${select("tamanho", TAMANHOS, item.tamanho)}</label>
    <fieldset><legend>Adicionais</legend>${caixas("extras", EXTRAS, item.extras)}</fieldset>
    <fieldset><legend>Retirar ingredientes</legend>${caixas("retirar", p.ingredientes.map((nome) => ({ nome })), item.retirar)}</fieldset>
    <label>Quantidade<input name="qtd" type="number" min="1" max="50" value="${item.qtd}" required></label>
    <label>Observações<textarea name="obs" maxlength="200">${limpo(item.obs || "")}</textarea></label>
    <button class="principal" value="salvar" id="salvar"></button>`;
  atualizarPreco();
  $("#montagem").showModal();
}

function lerMontagem() {
  const f = new FormData($("#form-montagem"));
  return {
    id: atual, tipo: f.get("tipo"), tamanho: f.get("tamanho"),
    extras: f.getAll("extras"), retirar: f.getAll("retirar"),
    qtd: Math.max(1, parseInt(f.get("qtd"), 10) || 1), obs: f.get("obs").trim()
  };
}

function atualizarPreco() {
  const item = lerMontagem();
  $("#salvar").textContent = `${editando === null ? "Adicionar" : "Salvar"} ${real(unitario(item) * item.qtd)}`;
}

$("#form-montagem").addEventListener("input", atualizarPreco);
$("#form-montagem").addEventListener("submit", (e) => {
  if (e.submitter?.value !== "salvar") return;
  if (editando === null) carrinho.push(lerMontagem());
  else carrinho[editando] = lerMontagem();
  desenharCarrinho();
});

$("#cardapio").addEventListener("click", (e) => {
  const id = e.target.dataset.add;
  if (!id) return;
  if (produto(id).personalizar) return abrirMontagem(id);
  const igual = carrinho.find((i) => i.id === id);
  if (igual) igual.qtd++;
  else carrinho.push({ id, qtd: 1 });
  desenharCarrinho();
});

$("#itens").addEventListener("click", (e) => {
  const { acao, n } = e.target.dataset;
  if (!acao) return;
  const i = Number(n);
  if (acao === "editar") return abrirMontagem(carrinho[i].id, i);
  if (acao === "mais") carrinho[i].qtd++;
  if (acao === "menos") carrinho[i].qtd--;
  if (acao === "remover" || carrinho[i].qtd < 1) carrinho.splice(i, 1);
  desenharCarrinho();
});

$("#abrir-carrinho").onclick = () => $("#carrinho").showModal();
$("[data-fechar]").onclick = () => $("#carrinho").close();

$("#finalizar").addEventListener("change", () => {
  const f = $("#finalizar");
  const retirada = f.modalidade.value === "Retirada";
  $("#endereco").hidden = retirada;
  $("#endereco").disabled = retirada;
  $("#campo-troco").hidden = f.pagamento.value !== "Dinheiro";
  desenharCarrinho();
});

$("#finalizar").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target;
  const d = Object.fromEntries(new FormData(f));
  const t = totais();
  const erro = (msg) => ($("#erro").textContent = msg);

  if (!carrinho.length) return erro("Adicione pelo menos um item ao carrinho.");
  const vazio = [...f.elements].find((c) => c.required && !c.matches(":disabled") && !c.value.trim());
  if (vazio) {
    vazio.focus();
    return erro("Preencha o campo destacado.");
  }
  if (d.pagamento === "Dinheiro" && d.troco && Number(d.troco) < t.total)
    return erro("O valor para troco é menor que o total.");
  erro("");

  const itens = carrinho.map((i) =>
    [`Produto: ${produto(i.id).nome}`, `Quantidade: ${i.qtd}`, ...detalhes(i), `Valor: ${real(unitario(i) * i.qtd)}`].join("\n"));

  const mensagem = [
    "🍔 NOVO PEDIDO", "", `Cliente: ${d.nome.trim()}`, "", itens.join("\n\n"), "",
    `Subtotal: ${real(t.subtotal)}`, `Entrega: ${real(t.entrega)}`, `TOTAL: ${real(t.total)}`, "",
    `Entrega: ${d.modalidade}`,
    d.modalidade === "Delivery" && `Endereço: ${d.rua}, ${d.numero}${d.complemento ? ` - ${d.complemento}` : ""}`,
    `Pagamento: ${d.pagamento}`,
    d.pagamento === "Dinheiro" && d.troco && `Troco para: ${real(Number(d.troco))}`,
    d.obs.trim() && `Observações: ${d.obs.trim()}`
  ].filter((linha) => linha !== false && linha !== "" || linha === "").join("\n");

  window.open(`https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(mensagem)}`, "_blank");
});

desenharCardapio();
desenharCarrinho();
