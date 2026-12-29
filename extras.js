// Melhorias: aviso, busca, menu ativo, sorteio, lanche em camadas, sugestão, repetir pedido e confete
const criar = (tag, id, html = "") => Object.assign(document.createElement(tag), { id, innerHTML: html });

// Aberto ou fechado (terça a domingo, 18h às 23h). Ajuste junto com LOJA.horario
const agora = new Date();
const aberto = agora.getDay() !== 1 && agora.getHours() >= 18 && agora.getHours() < 23;
$("#horario").textContent = `${aberto ? "🟢 Aberto agora" : "🔴 Fechado agora"}. ${LOJA.horario}`;

// Aviso rápido
const aviso = criar("div", "aviso");
aviso.setAttribute("role", "status");
document.body.append(aviso);
let relogio;
function avisar(texto) {
  aviso.textContent = texto;
  aviso.classList.add("visivel");
  clearTimeout(relogio);
  relogio = setTimeout(() => aviso.classList.remove("visivel"), 2000);
}

// Busca no cardápio
const busca = criar("input", "busca");
busca.type = "search";
busca.placeholder = "Buscar no cardápio (ex.: bacon, suco)";
busca.setAttribute("aria-label", "Buscar no cardápio");
$("#cardapio").before(busca);
busca.oninput = () => {
  const termo = busca.value.toLowerCase();
  document.querySelectorAll(".grade").forEach((grade) => {
    [...grade.children].forEach((a) => (a.hidden = !a.textContent.toLowerCase().includes(termo)));
    grade.hidden = grade.previousElementSibling.hidden = [...grade.children].every((a) => a.hidden);
  });
};

// Destaca no menu a categoria que está na tela
const links = document.querySelectorAll("#categorias a");
const olho = new IntersectionObserver((entradas) => entradas.filter((e) => e.isIntersecting).forEach((e) =>
  links.forEach((l) => l.classList.toggle("ativo", l.hash === `#${e.target.previousElementSibling.id}`))
), { rootMargin: "-30% 0px -55% 0px" });
document.querySelectorAll(".grade").forEach((g) => olho.observe(g));

// Sorteio para quem está indeciso
const sorteio = criar("button", "sorteio", "🎲 Escolhe por mim");
$(".banner div").append(sorteio);
sorteio.onclick = () => {
  const lanches = PRODUTOS.filter((p) => p.personalizar);
  const p = lanches[Math.floor(Math.random() * lanches.length)];
  avisar(`Saiu: ${p.nome}!`);
  abrirMontagem(p.id);
};

// O lanche vai sendo montado conforme as escolhas
function camadas() {
  const item = lerMontagem();
  const base = produto(item.id).ingredientes.filter((i) => !item.retirar.includes(i));
  const lista = ["Pão", ...base, ...item.extras, item.tipo, ...(item.tamanho === "Grande" ? [item.tipo] : []), "Pão"];
  let pilha = $("#pilha");
  if (!pilha) {
    pilha = criar("div", "pilha");
    $("#form-montagem .topo").after(pilha);
  }
  pilha.innerHTML = lista.map((n) => `<span data-c="${n}">${n}</span>`).join("");
}
$("#form-montagem").addEventListener("input", camadas);
const abrirOriginal = abrirMontagem;
abrirMontagem = (...dados) => { abrirOriginal(...dados); camadas(); };

// Aviso ao adicionar e sugestão de acompanhamento
let antes = carrinho.reduce((s, i) => s + i.qtd, 0);
const desenharOriginal = desenharCarrinho;
desenharCarrinho = () => {
  desenharOriginal();
  const agoraQtd = carrinho.reduce((s, i) => s + i.qtd, 0);
  if (agoraQtd > antes && !$("#carrinho").open) avisar("Adicionado ao carrinho ✅");
  antes = agoraQtd;
  const temBebida = carrinho.some((i) => produto(i.id).categoria === "Bebidas" || i.id === "combo");
  if (carrinho.length && !temBebida)
    $("#itens").insertAdjacentHTML("beforeend", `<button id="sugestao">Vai uma Coca gelada? + ${real(produto("coca").preco)}</button>`);
};
$("#itens").addEventListener("click", (e) => {
  if (e.target.id !== "sugestao") return;
  carrinho.push({ id: "coca", qtd: 1 });
  desenharCarrinho();
});

// Repetir o último pedido
let ultimo = null;
try { ultimo = JSON.parse(localStorage.getItem("ultimoPedido")); } catch { ultimo = null; }
if (ultimo?.length) {
  const repetir = criar("button", "repetir", "🔁 Repetir último pedido");
  $(".banner div").append(repetir);
  repetir.onclick = () => {
    carrinho = structuredClone(ultimo.filter((i) => produto(i.id)));
    desenharCarrinho();
    $("#carrinho").showModal();
  };
}

// Pedido enviado: guarda e solta confete
$("#finalizar").addEventListener("submit", () => {
  if ($("#erro").textContent || !carrinho.length) return;
  localStorage.setItem("ultimoPedido", JSON.stringify(carrinho));
  $("#carrinho").close();
  window.confetti?.({ particleCount: 140, spread: 90, disableForReducedMotion: true, zIndex: 9999 });
});

desenharCarrinho();
