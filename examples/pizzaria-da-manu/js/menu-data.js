/*
 * CARDÁPIO — Pizzaria da Manu (preços do cardápio oficial).
 * sizes: preço por tamanho (M 8 fatias · G 12 fatias · GG 16 fatias).
 * art: estilo da ilustração (calabresa, frango, bacon, portuguesa, donpedon, bebida...)
 */
const P = (m, g, gg) => ({ sizes: { M: m, G: g, GG: gg }, price: `M ${m} · G ${g} · GG ${gg}` });
window.MENU = {
  "Pizzas": [
    { name: "Manu", ing: "Calabresa · frango · bacon · catupiry · cheddar · ovos", tag: "A pizza da casa", art: "donpedon", ...P("R$ 60", "R$ 70", "R$ 80") },
    { name: "Calabresa", ing: "Presunto · calabresa · cebola · tomate · azeitona", tag: "A clássica", art: "calabresa", ...P("R$ 55", "R$ 65", "R$ 75") },
    { name: "Frango", ing: "Presunto · frango · milho · cebola · tomate · azeitona", tag: "Leve e saborosa", art: "frango", ...P("R$ 55", "R$ 66", "R$ 75") },
    { name: "Frango c/ Catupiry", ing: "Presunto · frango c/ catupiry · milho · tomate", tag: "Cremosa", art: "frangobatata", ...P("R$ 55", "R$ 65", "R$ 75") },
    { name: "Bacon", ing: "Presunto · bacon · cebola · tomate · azeitona", tag: "Crocante", art: "bacon", ...P("R$ 55", "R$ 65", "R$ 75") },
    { name: "Portuguesa", ing: "Presunto · calabresa · ovos · cheddar · catupiry", tag: "Caprichada", art: "portuguesa", ...P("R$ 60", "R$ 70", "R$ 80") },
    { name: "Calabresa c/ Bacon e Ovos", ing: "Presunto · calabresa · bacon · ovos · cebola", tag: "Pra matar a fome", art: "bacon", ...P("R$ 60", "R$ 70", "R$ 80") }
  ],
  "Refrigerantes": [
    { name: "Coca-Cola 2L", ing: "Gelada", tag: "Pra dividir", price: "R$ 16,00", art: "bebida" },
    { name: "Coca-Cola Zero 2L", ing: "Gelada", tag: "Zero açúcar", price: "R$ 16,00", art: "bebida" },
    { name: "Coca-Cola 1,5L", ing: "Gelada", tag: "Média", price: "R$ 13,00", art: "bebida" },
    { name: "Coca-Cola 1L", ing: "Gelada", tag: "Individual", price: "R$ 12,00", art: "bebida" },
    { name: "Tuxaua 2L", ing: "Guaraná da região", tag: "Pra dividir", price: "R$ 12,00", art: "bebida" },
    { name: "Fanta Uva ou Laranja 2L", ing: "Gelada", tag: "Pra dividir", price: "R$ 16,00", art: "bebida" }
  ]
};

/* Pedidos: o formulário abre o WhatsApp com a mensagem pronta. */
window.ORDER_LINK = "https://wa.me/5569996011788";
window.WHATSAPP = "5569996011788";
window.SHOP_NAME = "Pizzaria da Manu";
