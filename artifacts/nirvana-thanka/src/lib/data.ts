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
    imageUrl: "https://res.cloudinary.com/drgabcd8c/image/upload/f_auto,q_auto/20250101_113212_hrp0zz"
  },
  {
    id: 2,
    title: "Amitabha Buddha in Pure Land",
    artist: "Lama Phuntsok",
    monastery: "Sera Monastery",
    medium: "Gold Leaf on Silk",
    size: "Extra Large",
    priceRange: "5000plus",
    price: "$6,200",
    category: "Buddha",
    isNew: false,
    imageUrl: "https://res.cloudinary.com/drgabcd8c/image/upload/f_auto,q_auto/20250101_113212_hrp0zz"
  },
  {
    id: 3,
    title: "Thousand-Armed Avalokiteshvara",
    artist: "Sonam Rinpo",
    monastery: "Drepung Monastery",
    medium: "Mineral Pigment on Cotton",
    size: "Medium",
    priceRange: "500to2000",
    price: "$1,800",
    category: "Avalokiteshvara",
    isNew: true,
    imageUrl: "https://res.cloudinary.com/drgabcd8c/image/upload/f_auto,q_auto/20250101_113212_hrp0zz"
  },
  {
    id: 4,
    title: "Green Tara of Liberation",
    artist: "Tsering Dolma",
    monastery: "Ganden Monastery",
    medium: "Acrylic on Canvas",
    size: "Medium",
    priceRange: "500to2000",
    price: "$1,200",
    category: "Green Tara",
    isNew: false,
    imageUrl: "https://res.cloudinary.com/drgabcd8c/image/upload/f_auto,q_auto/20250101_113212_hrp0zz"
  },
  {
    id: 5,
    title: "Wheel of Samsara",
    artist: "Kalsang Dawa",
    monastery: "Tashilhunpo Monastery",
    medium: "Mineral Pigment on Cotton",
    size: "Large",
    priceRange: "2000to5000",
    price: "$4,100",
    category: "Wheel of Life",
    isNew: false,
    imageUrl: "https://picsum.photos/seed/samsara/600/800"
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
    imageUrl: "https://picsum.photos/seed/medicinebuddha/600/800"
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
    imageUrl: "https://picsum.photos/seed/vajrayogini/600/800"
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
    imageUrl: "https://picsum.photos/seed/chenrezig/600/800"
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
    imageUrl: "https://picsum.photos/seed/whitetara/600/800"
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
    imageUrl: "https://picsum.photos/seed/mahakala/600/800"
  },
  {
    id: 11,
    title: "Shakyamuni Buddha",
    artist: "Pema Dorjee",
    monastery: "Sera Monastery",
    medium: "Mineral Pigment on Cotton",
    size: "Medium",
    priceRange: "500to2000",
    price: "$950",
    category: "Buddha",
    isNew: false,
    imageUrl: "https://picsum.photos/seed/shakyamuni/600/800"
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
    imageUrl: "https://picsum.photos/seed/hevajra/600/800"
  }
];