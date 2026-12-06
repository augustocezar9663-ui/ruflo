/*
 * CARDÁPIO — Chamas Pizzas. Edite aqui sabores e preços reais.
 * art: estilo da ilustração
 *   pizzas: mussarela, calabresa, portuguesa, frango, frangobatata, pepperoni, carneseca,
 *           bacon, queijos, margherita, tomatissima, chocolate, morango, romeu
 *   gigantes: trem, metro   ·   outros: bebida
 */
window.MENU = {
  "Gigantes": [
    { name: "Pizza 1 Metro", ing: "100 × 40 cm · até 5 sabores", tag: "A maior de Porto Velho", price: "R$ 149,99", art: "metro" },
    { name: "Pizza Trem", ing: "35 × 70 cm · até 4 sabores", tag: "Para a galera toda", price: "R$ 109,99", art: "trem" }
  ],
  "Pizzas": [
    { name: "Tomatíssima", ing: "Somente tomate · mussarela · orégano", tag: "Edição especial", price: "R$ 49,99", art: "tomatissima" },
    { name: "Calabresa", ing: "Calabresa · cebola · mussarela", tag: "A clássica", price: "R$ 49,99", art: "calabresa" },
    { name: "Frango c/ Catupiry", ing: "Frango desfiado · catupiry", tag: "Cremosa", price: "R$ 54,99", art: "frango" },
    { name: "Portuguesa", ing: "Presunto · ovo · cebola · ervilha", tag: "Tradição", price: "R$ 54,99", art: "portuguesa" },
    { name: "Pepperoni", ing: "Pepperoni · mussarela", tag: "Picante", price: "R$ 59,99", art: "pepperoni" },
    { name: "Quatro Queijos", ing: "Mussarela · provolone · parmesão · catupiry", tag: "Muito recheio", price: "R$ 56,99", art: "queijos" }
  ],
  "Doces": [
    { name: "Morango c/ Chocolate", ing: "Chocolate · morango · chocolate branco", tag: "Sobremesa", price: "R$ 54,99", art: "morango" },
    { name: "Chocolate", ing: "Chocolate ao leite · granulado", tag: "Doce na medida", price: "R$ 49,99", art: "chocolate" }
  ],
  "Bebidas": [
    { name: "Refrigerante 2L", ing: "Consulte os sabores", tag: "Para dividir", price: "R$ 14,00", art: "bebida" },
    { name: "Refrigerante lata", ing: "350 ml", tag: "Gelado", price: "R$ 6,00", art: "bebida" }
  ]
};

/* Pedidos: o formulário abre o WhatsApp com a mensagem pronta. */
window.ORDER_LINK = "https://app.cardapioweb.com/chamas_pizzas";
window.WHATSAPP = "5569992081026";
window.SHOP_NAME = "Chamas Pizzas";
