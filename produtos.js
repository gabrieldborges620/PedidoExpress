// Configurações da loja: altere aqui
const LOJA = {
  whatsapp: "5528999999999", // 55 + DDD + número, só dígitos
  taxaEntrega: 5,
  horario: "Terça a domingo, das 18h às 23h"
};

// "imagem" é opcional (ex.: "assets/imagens/classico.jpg"). Sem ela, aparece o emoji.
// "personalizar: true" abre a tela de montagem do lanche.
const PRODUTOS = [
  { id: "classico", categoria: "Hambúrgueres", nome: "Clássico", emoji: "🍔", imagem: "", preco: 18, descricao: "Carne 120 g, queijo, alface, tomate e molho da casa.", ingredientes: ["Queijo", "Alface", "Tomate", "Molho"], personalizar: true },
  { id: "premium", categoria: "Hambúrgueres", nome: "Premium", emoji: "🍔", imagem: "", preco: 26, descricao: "Carne 180 g, cheddar, cebola caramelizada e picles.", ingredientes: ["Cheddar", "Cebola", "Picles", "Molho"], personalizar: true },
  { id: "combo", categoria: "Combos", nome: "Combo Clássico", emoji: "🍟", imagem: "", preco: 32, descricao: "Clássico, batata frita e refrigerante lata.", ingredientes: ["Queijo", "Alface", "Tomate", "Molho"], personalizar: true },
  { id: "coca", categoria: "Bebidas", nome: "Coca-Cola lata", emoji: "🥤", imagem: "", preco: 6, descricao: "350 ml, gelada." },
  { id: "suco", categoria: "Bebidas", nome: "Suco de laranja", emoji: "🍊", imagem: "", preco: 8, descricao: "400 ml, natural." },
  { id: "batata", categoria: "Adicionais", nome: "Batata frita", emoji: "🍟", imagem: "", preco: 12, descricao: "Porção individual." }
];

const TIPOS = [ { nome: "Carne bovina", preco: 0 }, { nome: "Frango crocante", preco: 0 }, { nome: "Vegetariano", preco: 2 } ];
const TAMANHOS = [ { nome: "Normal", preco: 0 }, { nome: "Grande", preco: 6 } ];
const EXTRAS = [
  { nome: "Queijo", preco: 3 },
  { nome: "Cheddar", preco: 3 },
  { nome: "Catupiry", preco: 4 },
  { nome: "Bacon", preco: 4 },
  { nome: "Ovo", preco: 2 },
  { nome: "Carne extra", preco: 7 },
  { nome: "Frango desfiado", preco: 5 },
  { nome: "Calabresa", preco: 4 },
  { nome: "Presunto", preco: 3 },
  { nome: "Cebola caramelizada", preco: 3 },
  { nome: "Picles", preco: 2 },
  { nome: "Alface", preco: 1 },
  { nome: "Tomate", preco: 1 },
  { nome: "Milho", preco: 1.5 },
  { nome: "Batata palha", preco: 2 },
  { nome: "Molho especial", preco: 1.5 }
];
