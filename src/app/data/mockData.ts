export type Grade = { [size: string]: number };

export interface Product {
  id: string;
  name: string;
  reference: string;
  line: string;
  category: string;
  collection: string;
  price: number;
  priceRetail: number;
  image: string;
  images?: string[];
  availability: 'disponível' | 'baixo estoque' | 'esgotado';
  colors: string[];
  material: string;
  isFavorite?: boolean;
  rating: number;
  soldUnits: number;
  grades: Grade;
  description: string;
}

export interface CommercialPolicy {
  id: string;
  name: string;
  discount: number;
  paymentCondition: string;
  minOrderValue: number;
}

export interface Order {
  id: string;
  date: string;
  client: string;
  clientId: string;
  rep: string;
  status: 'aprovado' | 'em análise' | 'faturado' | 'cancelado' | 'entregue';
  total: number;
  items: number;
  paymentCondition: string;
  collection: string;
}

export interface Client {
  id: string;
  name: string;
  cnpj: string;
  city: string;
  state: string;
  region: string;
  rep: string;
  lastOrder: string;
  totalPurchased: number;
  status: 'ativo' | 'inativo' | 'em aberto';
  avatar: string;
  policyId: string;
}

export interface SelloutRecord {
  month: string;
  sellIn: number;
  sellOut: number;
  stock: number;
}

export interface RegionPerformance {
  region: string;
  revenue: number;
  target: number;
  growth: number;
  orders: number;
}

export const commercialPolicies: CommercialPolicy[] = [
  { id: 'TAB-A', name: 'Tabela A', discount: 0, paymentCondition: '5x sem juros', minOrderValue: 1500 },
  { id: 'TAB-B', name: 'Tabela B', discount: 3, paymentCondition: '5x sem juros', minOrderValue: 1200 },
  { id: 'TAB-C', name: 'Tabela C', discount: 5, paymentCondition: '3x sem juros', minOrderValue: 800 },
];

// Imagens recortadas da vitrine do demo (src/assets/beira-rio/produtos/<chave>.webp)
const productFiles = import.meta.glob('../../assets/beira-rio/produtos/*.webp', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const productImage = (key: string) =>
  productFiles[`../../assets/beira-rio/produtos/${key}.webp`];

export const products: Product[] = [
  {
    id: 'P001',
    name: "Sapato Casual Feminino Activitta",
    reference: 'BR-001',
    line: "Activitta",
    category: "Sapato",
    collection: 'Coleção 2026',
    price: 99.9,
    priceRetail: 199.8,
    image: productImage('activitta-sapato-casual-99'),
    images: [productImage('activitta-sapato-casual-99')],
    availability: 'disponível',
    colors: ["Preto 01"],
    material: '—',
    isFavorite: false,
    rating: 4.4,
    soldUnits: 437,
    description: "Calçado Activitta. Linha sapato casual feminino.",
    grades: { '34': 12, '35': 24, '36': 36, '37': 36, '38': 24, '39': 12 },
  },
  {
    id: 'P002',
    name: "Sapato Casual Feminino Activitta",
    reference: 'BR-002',
    line: "Activitta",
    category: "Sapato",
    collection: 'Coleção 2026',
    price: 249.9,
    priceRetail: 499.8,
    image: productImage('activitta-sapato-casual-249'),
    images: [productImage('activitta-sapato-casual-249')],
    availability: 'baixo estoque',
    colors: ["Preto/Preto"],
    material: '—',
    isFavorite: false,
    rating: 4.5,
    soldUnits: 574,
    description: "Calçado Activitta. Linha sapato casual feminino.",
    grades: { '34': 12, '35': 24, '36': 36, '37': 36, '38': 24, '39': 12 },
  },
  {
    id: 'P003',
    name: "Sapato Casual Feminino Activitta",
    reference: 'BR-003',
    line: "Activitta",
    category: "Sapato",
    collection: 'Coleção 2026',
    price: 169.9,
    priceRetail: 339.8,
    image: productImage('activitta-sapato-casual-169'),
    images: [productImage('activitta-sapato-casual-169')],
    availability: 'disponível',
    colors: ["Preto 01"],
    material: '—',
    isFavorite: false,
    rating: 4.6,
    soldUnits: 711,
    description: "Calçado Activitta. Linha sapato casual feminino.",
    grades: { '34': 12, '35': 24, '36': 36, '37': 36, '38': 24, '39': 12 },
  },
  {
    id: 'P004',
    name: "Sapato Feminino Beira Rio",
    reference: 'BR-004',
    line: "Beira Rio",
    category: "Sapato",
    collection: 'Coleção 2026',
    price: 89.9,
    priceRetail: 179.8,
    image: productImage('beira-rio-sapato-89'),
    images: [productImage('beira-rio-sapato-89')],
    availability: 'disponível',
    colors: ["Preto 01"],
    material: '—',
    isFavorite: false,
    rating: 4.7,
    soldUnits: 848,
    description: "Calçado Beira Rio. Linha sapato feminino.",
    grades: { '34': 12, '35': 24, '36': 36, '37': 36, '38': 24, '39': 12 },
  },
  {
    id: 'P005',
    name: "Sapato Feminino Beira Rio",
    reference: 'BR-005',
    line: "Beira Rio",
    category: "Sapato",
    collection: 'Coleção 2026',
    price: 109.9,
    priceRetail: 219.8,
    image: productImage('beira-rio-sapato-109'),
    images: [productImage('beira-rio-sapato-109')],
    availability: 'disponível',
    colors: ["Preto 01"],
    material: '—',
    isFavorite: true,
    rating: 4.8,
    soldUnits: 985,
    description: "Calçado Beira Rio. Linha sapato feminino.",
    grades: { '34': 12, '35': 24, '36': 36, '37': 36, '38': 24, '39': 12 },
  },
  {
    id: 'P006',
    name: "Sandália Feminina Beira Rio",
    reference: 'BR-006',
    line: "Beira Rio",
    category: "Sandália",
    collection: 'Coleção 2026',
    price: 189.9,
    priceRetail: 379.8,
    image: productImage('beira-rio-sandalia-189'),
    images: [productImage('beira-rio-sandalia-189')],
    availability: 'baixo estoque',
    colors: ["Preto 01"],
    material: '—',
    isFavorite: false,
    rating: 4.9,
    soldUnits: 1122,
    description: "Calçado Beira Rio. Linha sandália feminina.",
    grades: { '34': 12, '35': 24, '36': 36, '37': 36, '38': 24, '39': 12 },
  },
  {
    id: 'P007',
    name: "Sandália Masculina BR Sport",
    reference: 'BR-007',
    line: "BR Sport",
    category: "Sandália",
    collection: 'Coleção 2026',
    price: 249.9,
    priceRetail: 499.8,
    image: productImage('br-sport-sandalia-249a'),
    images: [productImage('br-sport-sandalia-249a')],
    availability: 'disponível',
    colors: ["Branco/Preto"],
    material: '—',
    isFavorite: false,
    rating: 4.3,
    soldUnits: 1259,
    description: "Calçado BR Sport. Linha sandália masculina.",
    grades: { '34': 12, '35': 24, '36': 36, '37': 36, '38': 24, '39': 12 },
  },
  {
    id: 'P008',
    name: "Sandália Masculina BR Sport",
    reference: 'BR-008',
    line: "BR Sport",
    category: "Sandália",
    collection: 'Coleção 2026',
    price: 79.9,
    priceRetail: 159.8,
    image: productImage('br-sport-sandalia-79'),
    images: [productImage('br-sport-sandalia-79')],
    availability: 'disponível',
    colors: ["Branco 08/Preto 01"],
    material: '—',
    isFavorite: false,
    rating: 4.4,
    soldUnits: 1396,
    description: "Calçado BR Sport. Linha sandália masculina.",
    grades: { '34': 12, '35': 24, '36': 36, '37': 36, '38': 24, '39': 12 },
  },
  {
    id: 'P009',
    name: "Sandália Masculina BR Sport",
    reference: 'BR-009',
    line: "BR Sport",
    category: "Sandália",
    collection: 'Coleção 2026',
    price: 249.9,
    priceRetail: 499.8,
    image: productImage('br-sport-sandalia-249b'),
    images: [productImage('br-sport-sandalia-249b')],
    availability: 'disponível',
    colors: ["Marinho/Branco/Azul"],
    material: '—',
    isFavorite: false,
    rating: 4.5,
    soldUnits: 333,
    description: "Calçado BR Sport. Linha sandália masculina.",
    grades: { '34': 12, '35': 24, '36': 36, '37': 36, '38': 24, '39': 12 },
  },
  {
    id: 'P010',
    name: "Sapatilha Moleca",
    reference: 'BR-010',
    line: "Moleca",
    category: "Sapatilha",
    collection: 'Coleção 2026',
    price: 89.9,
    priceRetail: 179.8,
    image: productImage('moleca-sapatilha-89'),
    images: [productImage('moleca-sapatilha-89')],
    availability: 'baixo estoque',
    colors: ["Preto 01"],
    material: '—',
    isFavorite: true,
    rating: 4.6,
    soldUnits: 470,
    description: "Calçado Moleca. Linha sapatilha moleca.",
    grades: { '34': 12, '35': 24, '36': 36, '37': 36, '38': 24, '39': 12 },
  },
  {
    id: 'P011',
    name: "Sapatilha Moleca",
    reference: 'BR-011',
    line: "Moleca",
    category: "Sapatilha",
    collection: 'Coleção 2026',
    price: 119.9,
    priceRetail: 239.8,
    image: productImage('moleca-sapatilha-119'),
    images: [productImage('moleca-sapatilha-119')],
    availability: 'disponível',
    colors: ["Preto 01"],
    material: '—',
    isFavorite: false,
    rating: 4.7,
    soldUnits: 607,
    description: "Calçado Moleca. Linha sapatilha moleca.",
    grades: { '34': 12, '35': 24, '36': 36, '37': 36, '38': 24, '39': 12 },
  },
  {
    id: 'P012',
    name: "Sandália Feminina Moleca",
    reference: 'BR-012',
    line: "Moleca",
    category: "Sandália",
    collection: 'Coleção 2026',
    price: 99.9,
    priceRetail: 199.8,
    image: productImage('moleca-sandalia-99'),
    images: [productImage('moleca-sandalia-99')],
    availability: 'disponível',
    colors: ["Preto 01"],
    material: '—',
    isFavorite: false,
    rating: 4.8,
    soldUnits: 744,
    description: "Calçado Moleca. Linha sandália feminina.",
    grades: { '34': 12, '35': 24, '36': 36, '37': 36, '38': 24, '39': 12 },
  },
  {
    id: 'P013',
    name: "Sapatilha Infantil Molekinha",
    reference: 'BR-013',
    line: "Molekinha",
    category: "Sapatilha",
    collection: 'Coleção 2026',
    price: 149.9,
    priceRetail: 299.8,
    image: productImage('molekinha-sapatilha-149'),
    images: [productImage('molekinha-sapatilha-149')],
    availability: 'disponível',
    colors: ["Preto 01"],
    material: '—',
    isFavorite: false,
    rating: 4.9,
    soldUnits: 881,
    description: "Calçado Molekinha. Linha sapatilha infantil.",
    grades: { '24': 12, '26': 24, '28': 24, '30': 12, '32': 0, '34': 0 },
  },
  {
    id: 'P014',
    name: "Sapatilha Infantil Molekinha",
    reference: 'BR-014',
    line: "Molekinha",
    category: "Sapatilha",
    collection: 'Coleção 2026',
    price: 99.9,
    priceRetail: 199.8,
    image: productImage('molekinha-sapatilha-99'),
    images: [productImage('molekinha-sapatilha-99')],
    availability: 'baixo estoque',
    colors: ["Preto 01"],
    material: '—',
    isFavorite: false,
    rating: 4.3,
    soldUnits: 1018,
    description: "Calçado Molekinha. Linha sapatilha infantil.",
    grades: { '24': 12, '26': 24, '28': 24, '30': 12, '32': 0, '34': 0 },
  },
  {
    id: 'P015',
    name: "Sandália Infantil Molekinha",
    reference: 'BR-015',
    line: "Molekinha",
    category: "Sandália",
    collection: 'Coleção 2026',
    price: 69.9,
    priceRetail: 139.8,
    image: productImage('molekinha-sandalia-69'),
    images: [productImage('molekinha-sandalia-69')],
    availability: 'disponível',
    colors: ["Prata/Cristal/Branco"],
    material: '—',
    isFavorite: true,
    rating: 4.4,
    soldUnits: 1155,
    description: "Calçado Molekinha. Linha sandália infantil.",
    grades: { '24': 12, '26': 24, '28': 24, '30': 12, '32': 0, '34': 0 },
  },
  {
    id: 'P016',
    name: "Sapato Casual Infantil Molekinho",
    reference: 'BR-016',
    line: "Molekinho",
    category: "Sapato",
    collection: 'Coleção 2026',
    price: 119.9,
    priceRetail: 239.8,
    image: productImage('molekinho-sapato-119'),
    images: [productImage('molekinho-sapato-119')],
    availability: 'disponível',
    colors: ["Branco/Marinho/Azul"],
    material: '—',
    isFavorite: false,
    rating: 4.5,
    soldUnits: 1292,
    description: "Calçado Molekinho. Linha sapato casual infantil.",
    grades: { '24': 12, '26': 24, '28': 24, '30': 12, '32': 0, '34': 0 },
  },
  {
    id: 'P017',
    name: "Sapato Casual Infantil Molekinho",
    reference: 'BR-017',
    line: "Molekinho",
    category: "Sapato",
    collection: 'Coleção 2026',
    price: 109.9,
    priceRetail: 219.8,
    image: productImage('molekinho-sapato-109'),
    images: [productImage('molekinho-sapato-109')],
    availability: 'disponível',
    colors: ["Preto 01"],
    material: '—',
    isFavorite: false,
    rating: 4.6,
    soldUnits: 1429,
    description: "Calçado Molekinho. Linha sapato casual infantil.",
    grades: { '24': 12, '26': 24, '28': 24, '30': 12, '32': 0, '34': 0 },
  },
  {
    id: 'P018',
    name: "Sapato Casual Infantil Molekinho",
    reference: 'BR-018',
    line: "Molekinho",
    category: "Sapato",
    collection: 'Coleção 2026',
    price: 99.9,
    priceRetail: 199.8,
    image: productImage('molekinho-sapato-99'),
    images: [productImage('molekinho-sapato-99')],
    availability: 'baixo estoque',
    colors: ["Preto 01"],
    material: '—',
    isFavorite: false,
    rating: 4.7,
    soldUnits: 366,
    description: "Calçado Molekinho. Linha sapato casual infantil.",
    grades: { '24': 12, '26': 24, '28': 24, '30': 12, '32': 0, '34': 0 },
  },
  {
    id: 'P019',
    name: "Sapato Feminino Vizzano",
    reference: 'BR-019',
    line: "Vizzano",
    category: "Sapato",
    collection: 'Coleção 2026',
    price: 189.9,
    priceRetail: 379.8,
    image: productImage('vizzano-sapato-189'),
    images: [productImage('vizzano-sapato-189')],
    availability: 'disponível',
    colors: ["Preto 01"],
    material: '—',
    isFavorite: false,
    rating: 4.8,
    soldUnits: 503,
    description: "Calçado Vizzano. Linha sapato feminino.",
    grades: { '34': 12, '35': 24, '36': 36, '37': 36, '38': 24, '39': 12 },
  },
  {
    id: 'P020',
    name: "Sapato Feminino Vizzano",
    reference: 'BR-020',
    line: "Vizzano",
    category: "Sapato",
    collection: 'Coleção 2026',
    price: 109.9,
    priceRetail: 219.8,
    image: productImage('vizzano-sapato-109'),
    images: [productImage('vizzano-sapato-109')],
    availability: 'disponível',
    colors: ["Preto 01"],
    material: '—',
    isFavorite: true,
    rating: 4.9,
    soldUnits: 640,
    description: "Calçado Vizzano. Linha sapato feminino.",
    grades: { '34': 12, '35': 24, '36': 36, '37': 36, '38': 24, '39': 12 },
  },
  {
    id: 'P021',
    name: "Sapato Feminino Vizzano",
    reference: 'BR-021',
    line: "Vizzano",
    category: "Sapato",
    collection: 'Coleção 2026',
    price: 239.9,
    priceRetail: 479.8,
    image: productImage('vizzano-sapato-239'),
    images: [productImage('vizzano-sapato-239')],
    availability: 'disponível',
    colors: ["Branco"],
    material: '—',
    isFavorite: false,
    rating: 4.3,
    soldUnits: 777,
    description: "Calçado Vizzano. Linha sapato feminino.",
    grades: { '34': 12, '35': 24, '36': 36, '37': 36, '38': 24, '39': 12 },
  },
  {
    id: 'P022',
    name: "Tamanco Infantil Molekinha",
    reference: 'BR-022',
    line: "Molekinha",
    category: "Tamanco",
    collection: 'Coleção 2026',
    price: 119.9,
    priceRetail: 239.8,
    image: productImage('molekinha-tamanco-119'),
    images: [productImage('molekinha-tamanco-119')],
    availability: 'baixo estoque',
    colors: ["Preto 01"],
    material: '—',
    isFavorite: false,
    rating: 4.4,
    soldUnits: 914,
    description: "Calçado Molekinha. Linha tamanco infantil.",
    grades: { '24': 12, '26': 24, '28': 24, '30': 12, '32': 0, '34': 0 },
  },
  {
    id: 'P023',
    name: "Sandália Casual Infantil Molekinho",
    reference: 'BR-023',
    line: "Molekinho",
    category: "Sandália",
    collection: 'Coleção 2026',
    price: 119.9,
    priceRetail: 239.8,
    image: productImage('molekinho-sandalia-119'),
    images: [productImage('molekinho-sandalia-119')],
    availability: 'disponível',
    colors: ["Preto 01"],
    material: '—',
    isFavorite: false,
    rating: 4.5,
    soldUnits: 1051,
    description: "Calçado Molekinho. Linha sandália casual infantil.",
    grades: { '24': 12, '26': 24, '28': 24, '30': 12, '32': 0, '34': 0 },
  },
  {
    id: 'P024',
    name: "Sandália Casual Infantil Molekinho",
    reference: 'BR-024',
    line: "Molekinho",
    category: "Sandália",
    collection: 'Coleção 2026',
    price: 129.9,
    priceRetail: 259.8,
    image: productImage('molekinho-sandalia-129'),
    images: [productImage('molekinho-sandalia-129')],
    availability: 'disponível',
    colors: ["Preto 01/Caramelo"],
    material: '—',
    isFavorite: false,
    rating: 4.6,
    soldUnits: 1188,
    description: "Calçado Molekinho. Linha sandália casual infantil.",
    grades: { '24': 12, '26': 24, '28': 24, '30': 12, '32': 0, '34': 0 },
  },
];

export const orders: Order[] = [
  { id: 'PED-2026-0412', date: '2026-06-09', client: 'Calçadão Paulista LTDA', clientId: 'CLI-001', rep: 'Marcos Andrade', status: 'aprovado', total: 10540.00, items: 124, paymentCondition: '5x sem juros', collection: 'Coleção 2026' },
  { id: 'PED-2026-0411', date: '2026-06-08', client: 'Sapataria Mineira', clientId: 'CLI-002', rep: 'Fernanda Lima', status: 'faturado', total: 7310.00, items: 86, paymentCondition: '5x sem juros', collection: 'Coleção 2026' },
  { id: 'PED-2026-0410', date: '2026-06-07', client: 'Mundo dos Sapatos RJ', clientId: 'CLI-003', rep: 'Carlos Mendes', status: 'em análise', total: 14616.00, items: 168, paymentCondition: '5x sem juros', collection: 'Coleção 2026' },
  { id: 'PED-2026-0409', date: '2026-06-06', client: 'Pé de Pato Bahia', clientId: 'CLI-004', rep: 'Ana Santos', status: 'entregue', total: 5760.00, items: 72, paymentCondition: '3x sem juros', collection: 'Coleção 2026' },
  { id: 'PED-2026-0408', date: '2026-06-05', client: 'Shoestore Norte', clientId: 'CLI-005', rep: 'Marcos Andrade', status: 'cancelado', total: 3840.00, items: 48, paymentCondition: '3x sem juros', collection: 'Coleção 2026' },
  { id: 'PED-2026-0407', date: '2026-06-04', client: 'Fashion Feet SP', clientId: 'CLI-006', rep: 'Fernanda Lima', status: 'entregue', total: 18480.00, items: 210, paymentCondition: '5x sem juros', collection: 'Coleção 2026' },
  { id: 'PED-2026-0406', date: '2026-06-03', client: 'Step Up Calçados', clientId: 'CLI-007', rep: 'Carlos Mendes', status: 'faturado', total: 9180.00, items: 108, paymentCondition: '5x sem juros', collection: 'Coleção 2026' },
  { id: 'PED-2026-0405', date: '2026-06-02', client: 'Andar Bem Gaúcha', clientId: 'CLI-008', rep: 'Ana Santos', status: 'entregue', total: 5120.00, items: 64, paymentCondition: '3x sem juros', collection: 'Coleção 2026' },
];

export const clients: Client[] = [
  { id: 'CLI-001', name: 'Calçadão Paulista LTDA', cnpj: '12.345.678/0001-90', city: 'São Paulo', state: 'SP', region: 'Sudeste', rep: 'Marcos Andrade', lastOrder: '2026-06-09', totalPurchased: 142000, status: 'ativo', avatar: 'CP', policyId: 'TAB-A' },
  { id: 'CLI-002', name: 'Sapataria Mineira', cnpj: '23.456.789/0001-01', city: 'Belo Horizonte', state: 'MG', region: 'Sudeste', rep: 'Fernanda Lima', lastOrder: '2026-06-08', totalPurchased: 76500, status: 'ativo', avatar: 'SM', policyId: 'TAB-B' },
  { id: 'CLI-003', name: 'Mundo dos Sapatos RJ', cnpj: '34.567.890/0001-12', city: 'Rio de Janeiro', state: 'RJ', region: 'Sudeste', rep: 'Carlos Mendes', lastOrder: '2026-06-07', totalPurchased: 196000, status: 'ativo', avatar: 'MS', policyId: 'TAB-A' },
  { id: 'CLI-004', name: 'Pé de Pato Bahia', cnpj: '45.678.901/0001-23', city: 'Salvador', state: 'BA', region: 'Nordeste', rep: 'Ana Santos', lastOrder: '2026-06-06', totalPurchased: 54000, status: 'ativo', avatar: 'PB', policyId: 'TAB-C' },
  { id: 'CLI-005', name: 'Shoestore Norte', cnpj: '56.789.012/0001-34', city: 'Manaus', state: 'AM', region: 'Norte', rep: 'Marcos Andrade', lastOrder: '2026-06-05', totalPurchased: 33400, status: 'em aberto', avatar: 'SN', policyId: 'TAB-C' },
  { id: 'CLI-006', name: 'Fashion Feet SP', cnpj: '67.890.123/0001-45', city: 'Campinas', state: 'SP', region: 'Sudeste', rep: 'Fernanda Lima', lastOrder: '2026-06-04', totalPurchased: 246000, status: 'ativo', avatar: 'FF', policyId: 'TAB-A' },
  { id: 'CLI-007', name: 'Step Up Calçados', cnpj: '78.901.234/0001-56', city: 'Curitiba', state: 'PR', region: 'Sul', rep: 'Carlos Mendes', lastOrder: '2026-06-03', totalPurchased: 123500, status: 'ativo', avatar: 'SU', policyId: 'TAB-B' },
  { id: 'CLI-008', name: 'Andar Bem Gaúcha', cnpj: '89.012.345/0001-67', city: 'Porto Alegre', state: 'RS', region: 'Sul', rep: 'Ana Santos', lastOrder: '2026-06-02', totalPurchased: 70400, status: 'ativo', avatar: 'AB', policyId: 'TAB-B' },
  { id: 'CLI-009', name: 'Passo Certo Campinas', cnpj: '98.765.432/0001-11', city: 'Campinas', state: 'SP', region: 'Sudeste', rep: 'Marcos Andrade', lastOrder: '2026-06-01', totalPurchased: 87000, status: 'ativo', avatar: 'PC', policyId: 'TAB-A' },
  { id: 'CLI-010', name: 'Péquenos do Sul', cnpj: '11.222.333/0001-22', city: 'Florianópolis', state: 'SC', region: 'Sul', rep: 'Marcos Andrade', lastOrder: '2026-05-28', totalPurchased: 45200, status: 'ativo', avatar: 'PS', policyId: 'TAB-B' },
  { id: 'CLI-011', name: 'Caminhos Infantis RJ', cnpj: '22.333.444/0001-33', city: 'Niterói', state: 'RJ', region: 'Sudeste', rep: 'Marcos Andrade', lastOrder: '2026-05-25', totalPurchased: 67800, status: 'em aberto', avatar: 'CI', policyId: 'TAB-A' },
  { id: 'CLI-012', name: 'Pé de Anjo Brasília', cnpj: '33.444.555/0001-44', city: 'Brasília', state: 'DF', region: 'Centro-Oeste', rep: 'Marcos Andrade', lastOrder: '2026-05-20', totalPurchased: 115000, status: 'ativo', avatar: 'PA', policyId: 'TAB-B' },
  { id: 'CLI-013', name: 'Estilo Kids SP', cnpj: '44.555.666/0001-55', city: 'Guarulhos', state: 'SP', region: 'Sudeste', rep: 'Marcos Andrade', lastOrder: '2026-05-18', totalPurchased: 92000, status: 'ativo', avatar: 'EK', policyId: 'TAB-A' },
  { id: 'CLI-014', name: 'Sapatinho de Ouro BH', cnpj: '55.666.777/0001-66', city: 'Contagem', state: 'MG', region: 'Sudeste', rep: 'Marcos Andrade', lastOrder: '2026-05-15', totalPurchased: 38100, status: 'inativo', avatar: 'SO', policyId: 'TAB-C' },
  { id: 'CLI-015', name: 'Mundo Infantil Vitória', cnpj: '66.777.888/0001-77', city: 'Vitória', state: 'ES', region: 'Sudeste', rep: 'Marcos Andrade', lastOrder: '2026-05-10', totalPurchased: 56400, status: 'ativo', avatar: 'MV', policyId: 'TAB-B' },
  { id: 'CLI-016', name: 'Alegria nos Pés PR', cnpj: '77.888.999/0001-88', city: 'Londrina', state: 'PR', region: 'Sul', rep: 'Marcos Andrade', lastOrder: '2026-05-08', totalPurchased: 72300, status: 'ativo', avatar: 'AP', policyId: 'TAB-A' },
];

export const selloutData: SelloutRecord[] = [
  { month: 'Jan', sellIn: 420000, sellOut: 380000, stock: 140000 },
  { month: 'Fev', sellIn: 380000, sellOut: 410000, stock: 110000 },
  { month: 'Mar', sellIn: 510000, sellOut: 480000, stock: 140000 },
  { month: 'Abr', sellIn: 620000, sellOut: 590000, stock: 170000 },
  { month: 'Mai', sellIn: 580000, sellOut: 540000, stock: 210000 },
  { month: 'Jun', sellIn: 490000, sellOut: 460000, stock: 240000 },
];

export const regionData: RegionPerformance[] = [
  { region: 'Sudeste', revenue: 1840000, target: 1600000, growth: 12.4, orders: 284 },
  { region: 'Sul', revenue: 920000, target: 850000, growth: 8.2, orders: 142 },
  { region: 'Nordeste', revenue: 680000, target: 720000, growth: -5.6, orders: 108 },
  { region: 'Centro-Oeste', revenue: 480000, target: 440000, growth: 9.1, orders: 76 },
  { region: 'Norte', revenue: 280000, target: 300000, growth: -6.7, orders: 44 },
];

export const kpiData = {
  totalSellIn: 3000000,
  totalSellOut: 2860000,
  activeClients: 247,
  pendingOrders: 18,
  avgTicket: 8800,
  collectionGiro: 78.4,
  monthlyGrowth: 9.8,
  encalheAlerts: 6,
};

export const topProducts = [
  { name: "Sapato Feminino Beira Rio", units: 1340, revenue: 120466, growth: 6.8 },
  { name: "Sandália Masculina BR Sport", units: 1340, revenue: 334066, growth: 17.0 },
  { name: "Sapato Feminino Vizzano", units: 1260, revenue: 238014, growth: 18.3 },
  { name: "Sandália Feminina Moleca", units: 1220, revenue: 120780, growth: 14.2 },
  { name: "Sapatilha Infantil Molekinha", units: 1180, revenue: 176882, growth: 15.4 },
];

export const repTargets = [
  { name: 'Marcos Andrade', target: 480000, achieved: 524000, clients: 68, orders: 82 },
  { name: 'Fernanda Lima', target: 420000, achieved: 398000, clients: 54, orders: 71 },
  { name: 'Carlos Mendes', target: 390000, achieved: 441000, clients: 62, orders: 79 },
  { name: 'Ana Santos', target: 350000, achieved: 312000, clients: 48, orders: 58 },
];

export const formatCurrency = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

export const formatDate = (dateStr: string) => {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
};
