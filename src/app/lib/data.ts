export interface Product {
  id: number;
  name: string;
  brand: string;
  sku: string;
  cat: string;
  status: 'authentic' | 'flagged' | 'counterfeit';
  scanned: string;
  icon: string;
}

export interface Ingredient {
  name: string;
  inci: string;
  function: string;
  standard: string;
  rating: 'safe' | 'caution' | 'avoid';
}

export const defaultProducts: Product[] = [
  { id: 1, name: 'Brightening Serum',    brand: 'Glow Lab',   sku: 'GL-4421', cat: 'Serum',    status: 'authentic',   scanned: '2025-01-20', icon: '🧴' },
  { id: 2, name: 'Hydra Boost Toner',    brand: 'HydraBoost', sku: 'HB-0012', cat: 'Toner',    status: 'flagged',     scanned: '2025-01-18', icon: '🍶' },
  { id: 3, name: 'Vita-C Ampule 30ml',   brand: 'Vita-C',     sku: 'VC-4430', cat: 'Serum',    status: 'counterfeit', scanned: '2025-01-17', icon: '💊' },
  { id: 4, name: 'Gentle Foam Cleanser', brand: 'CeraSmooth', sku: 'CS-1100', cat: 'Cleanser', status: 'authentic',   scanned: '2025-01-15', icon: '🫧' },
  { id: 5, name: 'SPF 50 Sunscreen',     brand: 'Glow Lab',   sku: 'GL-8801', cat: 'SPF',      status: 'authentic',   scanned: '2025-01-14', icon: '☀️' },
];

export const defaultIngredients: Ingredient[] = [
  { name: 'Niacinamide',           inci: 'Nicotinamide',       function: 'Brightening, Sebum control', standard: 'FDA GRAS', rating: 'safe'    },
  { name: 'Hyaluronic Acid',       inci: 'Sodium Hyaluronate', function: 'Humectant, Hydration',       standard: 'EWG 1',    rating: 'safe'    },
  { name: 'Retinol',               inci: 'Retinol',            function: 'Anti-aging, Cell turnover',  standard: 'EWG 2',    rating: 'safe'    },
  { name: 'Sodium Lauryl Sulfate', inci: 'SLS',                function: 'Surfactant, Lather',         standard: 'EWG 4',    rating: 'caution' },
  { name: 'Benzyl Alcohol',        inci: 'Benzyl Alcohol',     function: 'Preservative',               standard: 'EWG 3',    rating: 'caution' },
  { name: 'Parabens',              inci: 'Methylparaben',      function: 'Preservative',               standard: 'EWG 6',    rating: 'avoid'   },
  { name: 'Zinc PCA',              inci: 'Zinc PCA',           function: 'Oil control, Antibacterial', standard: 'EWG 1',    rating: 'safe'    },
  { name: 'Fragrance',             inci: 'Parfum',             function: 'Scent',                      standard: 'EWG 8',    rating: 'avoid'   },
];

export const defaultRoutines = {
  morning: [
    { name: 'Gentle Foam Cleanser',  product: 'CeraSmooth Gentle Cleanser',           time: 'AM Step 1 · 60 sec',        icon: '🫧' },
    { name: 'Hydrating Toner',       product: 'HydraBoost Witch Hazel Toner',          time: 'AM Step 2 · 30 sec',        icon: '💧' },
    { name: 'Niacinamide Serum 10%', product: 'Glow Lab Brightening Serum',            time: 'AM Step 3 · 2 min',         icon: '🧴' },
    { name: 'Gel Moisturizer',       product: 'Aqua-Boost Water Cream',                time: 'AM Step 4 · 1 min',         icon: '🫙' },
    { name: 'SPF 50 Sunscreen',      product: 'Glow Lab UV Shield SPF50',              time: 'AM Step 5 · Last step!',    icon: '☀️' },
  ],
  evening: [
    { name: 'Micellar Cleanse',      product: 'Remove makeup + SPF',                   time: 'PM Step 1 · 2 min',         icon: '🧹' },
    { name: 'Foam Cleanse',          product: 'CeraSmooth Gentle Cleanser',            time: 'PM Step 2 · Double cleanse', icon: '🫧' },
    { name: 'Exfoliating Toner',     product: 'AHA/BHA 7% Solution',                   time: 'PM Step 3 · Alternate nights', icon: '✨' },
    { name: 'Retinol Serum 0.3%',   product: 'Begin with low % · Increase gradually', time: 'PM Step 4 · 2 min',         icon: '🔬' },
    { name: 'Squalane 1% (Night)',   product: 'Non-comedogenic barrier repair',        time: 'PM Step 5 · Lock moisture',  icon: '💎' },
  ],
  weekly: [
    { name: 'Clay Mask',              product: 'Kaolin Clay · T-zone focus',           time: 'Wednesday · 10–15 min',     icon: '🌿' },
    { name: 'Sheet Mask (Hydration)', product: 'Post-mask: lock in moisturizer',       time: 'Saturday · 20 min',         icon: '💆' },
    { name: 'Scalp & Face Steam',     product: 'Opens pores pre-treatment',            time: 'Sunday · 5 min',            icon: '♨️' },
  ],
};
