/*
 * Lista de imóveis exibida no site.
 *
 * ATENÇÃO: os itens abaixo são EXEMPLOS para demonstrar o layout.
 * Substitua pelos imóveis reais da Imobiliária Ipê (fotos, valores e endereços)
 * antes de publicar.
 *
 * Campos:
 *   tipo:       "casa" | "apartamento" | "comercial"
 *   finalidade: "aluguel" | "venda"
 *   preco:      número em reais (mensal para aluguel, total para venda)
 */
window.IMOVEIS = [
  {
    id: 'casa-centro-3q',
    titulo: 'Casa com quintal amplo',
    tipo: 'casa',
    finalidade: 'aluguel',
    preco: 1800,
    bairro: 'Centro',
    quartos: 3, banheiros: 2, vagas: 2, area: 140,
    foto: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=900&q=70&auto=format&fit=crop'
  },
  {
    id: 'apto-2q-centro',
    titulo: 'Apartamento mobiliado',
    tipo: 'apartamento',
    finalidade: 'aluguel',
    preco: 1300,
    bairro: 'Centro',
    quartos: 2, banheiros: 1, vagas: 1, area: 62,
    foto: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=900&q=70&auto=format&fit=crop'
  },
  {
    id: 'sala-comercial-av',
    titulo: 'Sala comercial na avenida',
    tipo: 'comercial',
    finalidade: 'aluguel',
    preco: 2200,
    bairro: 'Centro',
    quartos: 0, banheiros: 1, vagas: 2, area: 85,
    foto: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=900&q=70&auto=format&fit=crop'
  },
  {
    id: 'casa-2q-varanda',
    titulo: 'Casa com varanda',
    tipo: 'casa',
    finalidade: 'aluguel',
    preco: 1100,
    bairro: 'Nova Mamoré',
    quartos: 2, banheiros: 1, vagas: 1, area: 90,
    foto: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=900&q=70&auto=format&fit=crop'
  },
  {
    id: 'apto-1q-studio',
    titulo: 'Kitnet perto do comércio',
    tipo: 'apartamento',
    finalidade: 'aluguel',
    preco: 750,
    bairro: 'Centro',
    quartos: 1, banheiros: 1, vagas: 0, area: 32,
    foto: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900&q=70&auto=format&fit=crop'
  },
  {
    id: 'casa-venda-4q',
    titulo: 'Casa de alto padrão',
    tipo: 'casa',
    finalidade: 'venda',
    preco: 650000,
    bairro: 'Nova Mamoré',
    quartos: 4, banheiros: 3, vagas: 3, area: 260,
    foto: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=900&q=70&auto=format&fit=crop'
  }
];
