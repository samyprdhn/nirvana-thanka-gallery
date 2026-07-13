export interface Artwork {
  id: number;
  title: string;
  artist: string;
  monastery: string;
  medium: string;
  size: string;
  priceRange: string;
  price: string;
  category: string;
  isNew: boolean;
  imageUrl: string;
}

// Real thanka photos from the gallery
const T1 = "/20241222_161435.jpg";   // Kalachakra Mandala (gold/coloured)
const T2 = "/20250101_113212.jpg";   // Shakyamuni Buddha (navy/gold)
const T3 = "/20250101_142211.jpg";   // Red-border Mandala (black/gold/red)
const T4 = "/20250107_184402.jpg";   // Black & White Mandala

export const artworks: Artwork[] = [
  {
    id: 1,
    title: "Kalachakra Mandala",
    artist: "Master Tenzin Norbu",
    monastery: "Namgyal Monastery",
    medium: "Mineral Pigment on Cotton",
    size: "Large",
    priceRange: "2000to5000",
    price: "$3,500",
    category: "Mandalas",
    isNew: true,
    imageUrl: T1,
  },
  {
    id: 2,
    title: "Shakyamuni Buddha in Pure Land",
    artist: "Lama Phuntsok",
    monastery: "Sera Monastery",
    medium: "Gold Leaf on Silk",
    size: "Extra Large",
    priceRange: "5000plus",
    price: "$6,200",
    category: "Buddha",
    isNew: false,
    imageUrl: T2,
  },
  {
    id: 3,
    title: "Stupa Mandala of Liberation",
    artist: "Sonam Rinpo",
    monastery: "Drepung Monastery",
    medium: "Mineral Pigment on Cotton",
    size: "Medium",
    priceRange: "500to2000",
    price: "$1,800",
    category: "Mandalas",
    isNew: true,
    imageUrl: T3,
  },
  {
    id: 4,
    title: "Silver Mandala — Ink on Black",
    artist: "Tsering Dolma",
    monastery: "Ganden Monastery",
    medium: "Acrylic on Canvas",
    size: "Medium",
    priceRange: "500to2000",
    price: "$1,200",
    category: "Mandalas",
    isNew: false,
    imageUrl: T4,
  },
  {
    id: 5,
    title: "Wheel of Samsara Mandala",
    artist: "Kalsang Dawa",
    monastery: "Tashilhunpo Monastery",
    medium: "Mineral Pigment on Cotton",
    size: "Large",
    priceRange: "2000to5000",
    price: "$4,100",
    category: "Wheel of Life",
    isNew: false,
    imageUrl: T1,
  },
  {
    id: 6,
    title: "Medicine Buddha",
    artist: "Pema Dorjee",
    monastery: "Sera Monastery",
    medium: "Gold Leaf on Silk",
    size: "Small",
    priceRange: "under500",
    price: "$450",
    category: "Buddha",
    isNew: true,
    imageUrl: T2,
  },
  {
    id: 7,
    title: "Vajrayogini Deity",
    artist: "Master Tenzin Norbu",
    monastery: "Namgyal Monastery",
    medium: "Hand-embroidered Silk",
    size: "Large",
    priceRange: "2000to5000",
    price: "$3,800",
    category: "Deities",
    isNew: false,
    imageUrl: T3,
  },
  {
    id: 8,
    title: "Chenrezig Mandala",
    artist: "Karma Lhundrup",
    monastery: "Palcho Monastery",
    medium: "Mineral Pigment on Cotton",
    size: "Medium",
    priceRange: "500to2000",
    price: "$1,650",
    category: "Mandalas",
    isNew: false,
    imageUrl: T4,
  },
  {
    id: 9,
    title: "White Tara",
    artist: "Tsering Dolma",
    monastery: "Ganden Monastery",
    medium: "Acrylic on Canvas",
    size: "Small",
    priceRange: "under500",
    price: "$350",
    category: "Deities",
    isNew: false,
    imageUrl: T1,
  },
  {
    id: 10,
    title: "Mahakala Protector",
    artist: "Lobsang Thubten",
    monastery: "Sakya Monastery",
    medium: "Mineral Pigment on Cotton",
    size: "Extra Large",
    priceRange: "5000plus",
    price: "$5,500",
    category: "Deities",
    isNew: true,
    imageUrl: T2,
  },
  {
    id: 11,
    title: "Thousand-Armed Avalokiteshvara",
    artist: "Pema Dorjee",
    monastery: "Sera Monastery",
    medium: "Mineral Pigment on Cotton",
    size: "Medium",
    priceRange: "500to2000",
    price: "$950",
    category: "Avalokiteshvara",
    isNew: false,
    imageUrl: T3,
  },
  {
    id: 12,
    title: "Hevajra Mandala",
    artist: "Karma Lhundrup",
    monastery: "Palcho Monastery",
    medium: "Gold Leaf on Silk",
    size: "Large",
    priceRange: "2000to5000",
    price: "$4,800",
    category: "Mandalas",
    isNew: false,
    imageUrl: T4,
  }
];