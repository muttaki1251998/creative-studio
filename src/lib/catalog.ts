export type CatalogItem = {
  id: string
  name: string
  price: number
  category: string
  modelUrl: string | null // set to '/models/your-file.glb' once you have real assets
  color: string           // used as placeholder swatch + box colour
  dimensions: [number, number, number] // [width, height, depth] in metres
}

export const catalog: CatalogItem[] = [
  {
    id: 'sofa-01',
    name: 'Oslo Sofa',
    price: 1299,
    category: 'Seating',
    modelUrl: null,
    color: '#8B7355',
    dimensions: [2.2, 0.85, 0.9],
  },
  {
    id: 'chair-01',
    name: 'Arc Armchair',
    price: 549,
    category: 'Seating',
    modelUrl: null,
    color: '#A0937D',
    dimensions: [0.8, 0.95, 0.85],
  },
  {
    id: 'lounge-01',
    name: 'Lounge Chair',
    price: 749,
    category: 'Seating',
    modelUrl: null,
    color: '#6B8E6B',
    dimensions: [0.9, 1.0, 0.9],
  },
  {
    id: 'coffee-01',
    name: 'Marble Coffee Table',
    price: 799,
    category: 'Tables',
    modelUrl: null,
    color: '#D5D0C8',
    dimensions: [1.2, 0.45, 0.6],
  },
  {
    id: 'dining-01',
    name: 'Dining Table',
    price: 1100,
    category: 'Tables',
    modelUrl: null,
    color: '#9C7A52',
    dimensions: [1.8, 0.76, 0.9],
  },
  {
    id: 'side-01',
    name: 'Side Table',
    price: 229,
    category: 'Tables',
    modelUrl: null,
    color: '#C4A882',
    dimensions: [0.5, 0.6, 0.5],
  },
  {
    id: 'shelf-01',
    name: 'Tall Bookshelf',
    price: 449,
    category: 'Storage',
    modelUrl: null,
    color: '#5C4A32',
    dimensions: [0.8, 2.0, 0.35],
  },
  {
    id: 'cabinet-01',
    name: 'Media Cabinet',
    price: 699,
    category: 'Storage',
    modelUrl: null,
    color: '#4A3728',
    dimensions: [1.6, 0.55, 0.45],
  },
  {
    id: 'lamp-01',
    name: 'Arc Floor Lamp',
    price: 249,
    category: 'Lighting',
    modelUrl: null,
    color: '#2C2C2C',
    dimensions: [0.3, 1.8, 0.3],
  },
  {
    id: 'pendant-01',
    name: 'Pendant Lamp',
    price: 319,
    category: 'Lighting',
    modelUrl: null,
    color: '#B8A898',
    dimensions: [0.4, 1.2, 0.4],
  },
  {
    id: 'rug-01',
    name: 'Wool Area Rug',
    price: 349,
    category: 'Decor',
    modelUrl: null,
    color: '#C4956A',
    dimensions: [2.0, 0.02, 3.0],
  },
  {
    id: 'plant-01',
    name: 'Floor Plant',
    price: 89,
    category: 'Decor',
    modelUrl: null,
    color: '#4A7C59',
    dimensions: [0.4, 1.4, 0.4],
  },
  {
    id: 'desk-01',
    name: 'Writing Desk',
    price: 699,
    category: 'Office',
    modelUrl: null,
    color: '#8B6914',
    dimensions: [1.4, 0.76, 0.65],
  },
  {
    id: 'bed-01',
    name: 'Platform Bed',
    price: 1499,
    category: 'Bedroom',
    modelUrl: "/models/Bernina.glb",
    color: '#D4C5B0',
    dimensions: [1.6, 0.4, 2.1],
  },
  {
    id: 'wardrobe-01',
    name: 'Wardrobe',
    price: 1199,
    category: 'Bedroom',
    modelUrl: "/models/BondStreet.glb",
    color: '#6B5B4E',
    dimensions: [1.8, 2.2, 0.6],
  },
]

export const categories = ['All', ...new Set(catalog.map((item) => item.category))]
