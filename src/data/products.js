export const categories = [
  "Todos",
  "Ofertas",
  "Tortas para Cumpleaños",
  "Tortas para Boda",
  "San Valentín",
  "Pasteles",
  "Cupcakes",
  "Galletas",
  "Especiales"
];

export const materials = [
  "Todos",
  "Chocolate",
  "Vainilla",
  "Fresa",
  "Zanahoria",
  "Red Velvet",
  "Sin Gluten",
  "Vegano"
];

/** Precios en pesos chilenos (CLP). */
export const products = [
  {
    id: 1,
    name: "Torta Cumpleaños Explosión de Chocolate",
    description: "Una deliciosa torta cubierta de trufas y ganache de chocolate, perfecta para celebrar a lo grande.",
    price: 28000,
    originalPrice: 35000,
    onSale: true,
    category: "Tortas para Cumpleaños",
    material: "Chocolate",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    ingredients: [
      "Bizcocho de chocolate",
      "Ganache de chocolate amargo",
      "Trufas artesanales",
      "Crema mantequilla cacao",
      "Cobertura brillante de chocolate",
    ],
  },
  {
    id: 2,
    name: "Pastel Elegante para Boda",
    description: "Diseño clásico con flores de azúcar finamente elaboradas a mano. Elige pisos y porciones.",
    price: 150000,
    category: "Tortas para Boda",
    material: "Vainilla",
    image: "https://images.unsplash.com/photo-1535254973040-607b474cb50d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    ingredients: [
      "Bizcocho de vainilla premium",
      "Buttercream suave de vainilla",
      "Flores de azúcar artesanales",
      "Relleno de frutos del bosque",
      "Fondant satinado blanco marfil",
      "Detalles en pasta de goma",
    ],
  },
  {
    id: 3,
    name: "Corazón de Red Velvet",
    description: "Ideal para enamorados. Textura suave, color intenso y frosting de queso crema.",
    price: 22000,
    originalPrice: 28000,
    onSale: true,
    category: "San Valentín",
    material: "Red Velvet",
    image: "https://images.unsplash.com/photo-1512223792601-592a980900db?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 4,
    name: "Cupcakes Mágicos de Fresa",
    description: "Mini postres esponjosos con un fresco sabor a fresa natural y crema batida.",
    price: 9500,
    originalPrice: 12000,
    onSale: true,
    category: "Cupcakes",
    material: "Fresa",
    image: "https://images.unsplash.com/photo-1486427944299-d1955d23e34d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 5,
    name: "Galletas Choco-Chips Clásicas",
    description: "Receta tradicional de galletas crujientes por fuera y suaves por dentro con chispas 100% cacao.",
    price: 6500,
    originalPrice: 8500,
    onSale: true,
    category: "Galletas",
    material: "Chocolate",
    image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 6,
    name: "Torta Rústica de Zanahoria",
    description: "Sabor a hogar con un toque de nueces, especias cálidas y un glaseado espectacular.",
    price: 30000,
    category: "Pasteles",
    material: "Zanahoria",
    image: "https://images.unsplash.com/photo-1621236378699-859efcb8a2ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 7,
    name: "Brownies Veganos de Fudge",
    description: "Totalmente libre de productos animales, pero manteniendo toda la intensidad destructiva del chocolate.",
    price: 12000,
    originalPrice: 15000,
    onSale: true,
    category: "Especiales",
    material: "Vegano",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 8,
    name: "Cheesecake de Frutos Rojos (Sin Gluten)",
    description: "Base de almendras y una suave capa de queso con un mix perfecto de frutos rojos frescos.",
    price: 40000,
    category: "Pasteles",
    material: "Sin Gluten",
    image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 9,
    name: "Fiesta de Cumpleaños Confetti",
    description: "Divertida y colorida, ideal para niños. Bizcocho de vainilla repleto de chispas de colores festivas.",
    price: 25500,
    originalPrice: 32000,
    onSale: true,
    category: "Tortas para Cumpleaños",
    material: "Vainilla",
    image: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    ingredients: [
      "Bizcocho de vainilla",
      "Chispas de colores comestibles",
      "Crema mantequilla vainilla",
      "Relleno de dulce de leche",
      "Glaseado arcoíris",
      "Topper festivo opcional",
    ],
  },
  {
    id: 10,
    name: "Macarons de Amor (Pack 12)",
    description: "Dulce típico francés rellenos de ganache de frambuesa, perfectos para un regalo detallista.",
    price: 19000,
    originalPrice: 24000,
    onSale: true,
    category: "San Valentín",
    material: "Fresa",
    image: "https://images.unsplash.com/photo-1569864358642-9d1684040f43?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
  }
];

/** Productos con precio en oferta. */
export const saleProducts = products.filter((p) => p.onSale);
