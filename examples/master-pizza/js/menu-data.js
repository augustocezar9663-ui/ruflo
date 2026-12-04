/*
 * CARDÁPIO — Master Pizza. Edite aqui pratos e preços reais.
 * art: estilo da ilustração
 *   pizzas: mussarela, calabresa, portuguesa, frango, frangobatata, pepperoni, carneseca,
 *           bacon, queijos, margherita, chocolate, morango, romeu
 *   pratos: lasanha, massa, prato, sopa, bebida
 */
window.MENU = {
  "Pizzas": [
    { name: "Frango c/ Batata Palha", ing: "Frango · catupiry · batata palha · azeitona", tag: "A queridinha", price: "R$ 49,90", art: "frangobatata" },
    { name: "Pepperoni", ing: "Pepperoni · jalapeño · mussarela", tag: "Picante na medida", price: "R$ 52,90", art: "pepperoni" },
    { name: "Carne Seca", ing: "Carne seca desfiada · cebola · mussarela", tag: "Pedida da casa", price: "R$ 54,90", art: "carneseca" },
    { name: "Calabresa", ing: "Calabresa · cebola · mussarela", tag: "A clássica", price: "R$ 44,90", art: "calabresa" },
    { name: "Portuguesa", ing: "Presunto · ovo · cebola · ervilha", tag: "Tradição", price: "R$ 47,90", art: "portuguesa" },
    { name: "Quatro Queijos", ing: "Mussarela · provolone · parmesão · catupiry", tag: "Pura cremosidade", price: "R$ 49,90", art: "queijos" }
  ],
  "Pizzas Doces": [
    { name: "Morango c/ Chocolate", ing: "Chocolate ao leite · morango · chocolate branco", tag: "Hoje você merece", price: "R$ 49,90", art: "morango" },
    { name: "Chocolate", ing: "Chocolate ao leite · granulado", tag: "Sobremesa", price: "R$ 42,90", art: "chocolate" },
    { name: "Romeu e Julieta", ing: "Mussarela · goiabada", tag: "Clássico brasileiro", price: "R$ 42,90", art: "romeu" }
  ],
  "Massas": [
    { name: "Lasanha à Bolonhesa", ing: "Molho bolonhesa · presunto · queijo gratinado", tag: "Um abraço em cada garfada", price: "R$ 39,90", art: "lasanha" },
    { name: "Espaguete ao Sugo", ing: "Molho de tomate da casa · parmesão · manjericão", tag: "Simples e perfeito", price: "R$ 32,90", art: "massa" }
  ],
  "Executivos": [
    { name: "Bife Acebolado", ing: "Arroz · feijão · salada · bife acebolado", tag: "Almoço de verdade", price: "R$ 29,90", art: "prato" }
  ],
  "Sopas": [
    { name: "Sopa de Carne c/ Legumes", ing: "Carne · batata · cenoura · macarrão", tag: "Quentinha e saborosa", price: "R$ 22,90", art: "sopa" }
  ],
  "Bebidas": [
    { name: "Refrigerante 2L", ing: "Consulte os sabores", tag: "Para dividir", price: "R$ 14,00", art: "bebida" },
    { name: "Refrigerante lata", ing: "350 ml", tag: "Gelado", price: "R$ 6,00", art: "bebida" },
    { name: "Suco natural", ing: "500 ml", tag: "Da fruta", price: "R$ 9,00", art: "bebida" }
  ]
};

/* Pedidos: o formulário abre o WhatsApp com a mensagem pronta. */
window.ORDER_LINK = "https://pedir.delivery/app/masterpizzaRO/menu";
window.WHATSAPP = "5569984620550";
window.SHOP_NAME = "Master Pizza";
