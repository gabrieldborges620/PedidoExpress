const WHATSAPP = "5527999999999"; // troque pelo número da loja
const TAXA = 5;

const produtos = [
  ["Clássicos","🍔","X-Burger",15,"Carne, queijo e molho da casa"],
  ["Clássicos","🥬","X-Salada",18,"Carne, queijo, alface e tomate"],
  ["Clássicos","🥓","X-Bacon",20,"Carne, queijo e bacon crocante"],
  ["Clássicos","🍳","X-Egg",17,"Carne, queijo e ovo"],
  ["Especiais","🔥","X-Tudo",25,"Carne, bacon, ovo, presunto, calabresa e salada"],
  ["Especiais","🍗","X-Frango",23,"Frango grelhado, queijo, alface e catupiry"],
  ["Especiais","🌭","X-Calabresa",19,"Carne, calabresa, queijo e vinagrete"],
  ["Especiais","🌱","Veggie",23,"Hambúrguer de grão-de-bico, queijo e salada"],
  ["Acompanhamentos","🍟","Batata frita",13,"Porção média"],
  ["Acompanhamentos","🧅","Anéis de cebola",15,"Porção com 10"],
  ["Bebidas","🧃","Suco natural",9,"Laranja, 400 ml"]
].map(([cat,icone,nome,preco,desc]) => ({cat,icone,nome,preco,desc}));

const sabores = ["Coca-Cola", "Coca-Cola Zero", "Guaraná", "Guaraná Zero", "Pepsi", "Pepsi Zero"];
const tamanhos = [
  { desc: "Lata 350 ml", preco: 7 },
  { desc: "Garrafa 600 ml", preco: 9 },
  { desc: "Garrafa 1,5 litro", preco: 13 }
];

sabores.forEach(sabor => tamanhos.forEach(t =>
  produtos.push({ cat: "Bebidas", icone: "🥤", nome: `${sabor} ${t.desc}`, preco: t.preco, desc: t.desc })
));

const extras = [["Carne extra",7],["Queijo cheddar",3],["Catupiry",4],["Bacon",5],["Ovo",2.5],["Calabresa",4],["Presunto",3],["Frango desfiado",5],["Cebola caramelizada",3],["Picles",2],["Alface e tomate",2],["Milho",1.5],["Batata palha",2],["Molho especial",1.5]];
const etapas = ["Pedido recebido","Em preparo","Montando o lanche"];
const DURACAO = {entrega:45, retirada:20}; // minutos

const $ = s => document.querySelector(s);
const real = v => v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const form = $("#form");
let categoria = "Todos";
let carrinho = JSON.parse(localStorage.getItem("carrinho") || "[]");

function menu() {
  const cats = ["Todos", ...new Set(produtos.map(p => p.cat))];
  $("#categorias").innerHTML = cats.map(c => `<button class="${c === categoria ? "ativo" : ""}" data-cat="${c}">${c}</button>`).join("");
  const termo = $("#busca").value.toLowerCase();
  const lista = produtos.filter(p => (categoria === "Todos" || p.cat === categoria) && (p.nome + p.desc).toLowerCase().includes(termo));
  $("#cardapio").innerHTML = lista.map(p => `<article class="produto"><span class="icone">${p.icone}</span><div><strong>${p.nome}</strong><p>${p.desc}</p>${real(p.preco)}</div><button class="principal" data-add="${produtos.indexOf(p)}">${p.cat === "Clássicos" || p.cat === "Especiais" ? "Escolher extras" : "Adicionar"}</button></article>`).join("") || "<p>Nada encontrado. Tente outro ingrediente.</p>";
}

function render() {
  localStorage.setItem("carrinho", JSON.stringify(carrinho));
  const tipo = form.tipo.value;
  const soma = carrinho.reduce((t,i) => t + i.preco * i.qtd, 0);
  $("#itens").innerHTML = carrinho.map((i,n) => `<div class="item"><span>${i.qtd}x ${i.nome}<br><small>${i.detalhe}</small></span><span><button type="button" data-n="${n}" data-d="-1">−</button> <button type="button" data-n="${n}" data-d="1">+</button></span></div>`).join("") || "<p>Escolha um lanche no cardápio.</p>";
  $("#total").textContent = "Total: " + real(soma + (soma && tipo === "entrega" ? TAXA : 0));
  $("#tempo").textContent = tipo === "entrega" ? "Entrega em cerca de 35 a 50 minutos" : "Pronto para retirar em cerca de 15 a 25 minutos";
  form.endereco.hidden = tipo === "retirada";
  form.endereco.required = tipo === "entrega";
  $("#atalho").textContent = `Ver carrinho (${carrinho.reduce((t,i) => t + i.qtd, 0)})`;
}

function personalizar(p) {
  const comExtras = p.cat === "Clássicos" || p.cat === "Especiais";
  $("#modal").innerHTML = `<form method="dialog"><h2>${p.nome}</h2>
    ${comExtras ? extras.map(([n,v],i) => `<label><input type="checkbox" value="${i}"> ${n} (+ ${real(v)})</label>`).join("") : ""}
    <input id="obs" placeholder="${comExtras ? "Observação, ex.: sem cebola" : "Observação"}">
    <button value="ok" class="principal">Colocar no carrinho</button> <button value="nao">Voltar</button></form>`;
  $("#modal").returnValue = "";
  $("#modal").onclose = () => {
    if ($("#modal").returnValue !== "ok") return;
    const sel = [...$("#modal").querySelectorAll(":checked")].map(c => extras[c.value]);
    const obs = $("#obs").value.replace(/[<>]/g, "");
    carrinho.push({nome:p.nome, qtd:1, preco:p.preco + sel.reduce((t,e) => t + e[1], 0), detalhe:[...sel.map(e => e[0]), obs].filter(Boolean).join(", ")});
    render();
  };
  $("#modal").showModal();
}

function andamento() {
  const pedido = JSON.parse(localStorage.getItem("pedido") || "null");
  const box = $("#andamento");
  box.hidden = !pedido;
  if (!pedido) return;
  const total = DURACAO[pedido.tipo] * 60000;
  const pct = Math.min((Date.now() - pedido.inicio) / total, 1);
  const passos = [...etapas, ...(pedido.tipo === "entrega" ? ["Saiu para entrega","Entregue"] : ["Pronto para retirar"])];
  const atual = Math.floor(pct * (passos.length - 1));
  const resta = Math.ceil((1 - pct) * DURACAO[pedido.tipo]);
  box.innerHTML = `<h2>Andamento do pedido</h2><progress value="${pct}"></progress><p>${resta ? "Previsão: faltam " + resta + " min" : passos.at(-1)}</p><ul>${passos.map((e,i) => `<li class="${i <= atual ? "feito" : ""}">${e}</li>`).join("")}</ul><button type="button" id="limpar">Fechar acompanhamento</button>`;
}

document.addEventListener("click", e => {
  const d = e.target.dataset;
  if (d.cat) { categoria = d.cat; menu(); }
  if (d.add) personalizar(produtos[d.add]);
  if (d.n) {
    carrinho[d.n].qtd += Number(d.d);
    carrinho = carrinho.filter(i => i.qtd > 0);
    render();
  }
  if (e.target.id === "limpar") { localStorage.removeItem("pedido"); andamento(); }
});
$("#busca").addEventListener("input", menu);
form.addEventListener("change", render);
form.addEventListener("submit", e => {
  e.preventDefault();
  if (!carrinho.length) return alert("Adicione um item ao carrinho.");
  const tipo = form.tipo.value;
  const linhas = carrinho.map(i => `${i.qtd}x ${i.nome}${i.detalhe ? " (" + i.detalhe + ")" : ""}`);
  const msg = [`Pedido de ${form.nome.value}`, ...linhas, tipo === "entrega" ? "Entregar em: " + form.endereco.value : "Retirar na loja", "Pagamento: " + form.pagamento.value, $("#total").textContent].join("\n");
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank");
  localStorage.setItem("pedido", JSON.stringify({tipo, inicio:Date.now()}));
  carrinho = [];
  render();
  andamento();
  $("#andamento").scrollIntoView();
});

menu();
render();
andamento();
setInterval(andamento, 5000);
