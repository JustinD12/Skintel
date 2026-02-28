// ============================================================
//  Skintel — Local Brand Registry Database
//  Known authentic product patterns for PH market brands
// ============================================================

export interface BrandEntry {
  brand: string;
  country: string;
  parent_company: string;
  official_website: string;
  ph_distributor: string;
  batch_code_format: string;
  batch_code_regex: string;
  barcode_prefixes: string[];
  authentic_indicators: string[];
  counterfeit_warnings: string[];
  price_range_php: { min: number; max: number };
  authorized_sellers: string[];
}

export const BRAND_REGISTRY: Record<string, BrandEntry> = {
  'cetaphil': {
    brand: 'Cetaphil', country: 'USA', parent_company: 'Galderma',
    official_website: 'cetaphil.com',
    ph_distributor: 'Galderma Philippines',
    batch_code_format: 'Alphanumeric, 6-10 characters on bottom',
    batch_code_regex: '^[A-Z]{1,3}[0-9]{4,7}$',
    barcode_prefixes: ['305950', '302994', '302993'],
    authentic_indicators: ['Galderma logo on packaging', 'Lot number on bottom', 'Dermatologist recommended seal', 'Made in Canada/USA', 'Clean crisp label printing'],
    counterfeit_warnings: ['Missing Galderma logo', 'Blurry or smudged label', 'Price below ₱300 for 250ml', 'Unusual scent', 'Watery consistency'],
    price_range_php: { min: 350, max: 1200 },
    authorized_sellers: ["Watson's", 'SM Beauty', 'Rose Pharmacy', 'Mercury Drug', 'Lazada Official Store', 'Shopee Mall'],
  },
  'cerave': {
    brand: 'CeraVe', country: 'USA', parent_company: "L'Oreal",
    official_website: 'cerave.com',
    ph_distributor: "L'Oreal Philippines",
    batch_code_format: 'Numbers and letters, embossed on bottom',
    batch_code_regex: '^[0-9]{8}[A-Z]$',
    barcode_prefixes: ['301871', '301872'],
    authentic_indicators: ['MVE Technology mentioned on label', "L'Oreal ownership mark", 'Developed with dermatologists seal', 'Fragrance-free label', 'NDC number on packaging'],
    counterfeit_warnings: ['No MVE Technology mention', 'Spelling errors on packaging', 'Price below ₱400 for 250ml', 'Strong fragrance (CeraVe is fragrance-free)', 'Missing NDC number'],
    price_range_php: { min: 450, max: 1500 },
    authorized_sellers: ["Watson's", 'SM Beauty', 'Robinsons', 'Lazada Official Store', 'Shopee Mall'],
  },
  'nivea': {
    brand: 'NIVEA', country: 'Germany', parent_company: 'Beiersdorf',
    official_website: 'nivea.com',
    ph_distributor: 'Beiersdorf Philippines',
    batch_code_format: '4 digits + letter, stamped on bottom of tin',
    batch_code_regex: '^[0-9]{4}[A-Z]$',
    barcode_prefixes: ['4005808', '4006000', '4005900'],
    authentic_indicators: ['NIVEA embossed on tin lid', 'Beiersdorf logo', 'Batch code on bottom', 'Made in Germany/EU label', 'Consistent blue pantone color'],
    counterfeit_warnings: ['Lid not embossed with NIVEA', 'Off-shade blue color', 'Price below ₱150 for 60ml tin', 'Runny or separated cream', 'Missing batch code'],
    price_range_php: { min: 150, max: 600 },
    authorized_sellers: ['7-Eleven', 'Alfamart', 'SM', "Watson's", 'Mercury Drug', 'Shopee Mall'],
  },
  'neutrogena': {
    brand: 'Neutrogena', country: 'USA', parent_company: 'Johnson & Johnson',
    official_website: 'neutrogena.com',
    ph_distributor: 'Johnson & Johnson Philippines',
    batch_code_format: 'Alphanumeric on box flap and bottle',
    batch_code_regex: '^[A-Z][0-9]{6}[A-Z]$',
    authentic_indicators: ['Johnson & Johnson mark', 'Dermatologist recommended seal', 'Fragrance-free variants clearly labeled', 'Expiry date clearly printed', 'Consistent logo font'],
    counterfeit_warnings: ['J&J logo missing or altered', 'Inconsistent label fonts', 'Price below ₱250 for sunscreen', 'Unusual texture or color', 'No expiry date'],
    price_range_php: { min: 250, max: 900 },
    authorized_sellers: ["Watson's", 'Mercury Drug', 'SM', 'Shopee Mall', 'Lazada Official Store'],
    barcode_prefixes: ['070501', '086800'],
  },
  'loreal': {
    brand: "L'Oreal Paris", country: 'France', parent_company: "L'Oreal",
    official_website: 'loreal-paris.com',
    ph_distributor: "L'Oreal Philippines Inc.",
    batch_code_format: 'Mixed alphanumeric batch code on packaging',
    batch_code_regex: '^[A-Z0-9]{6,12}$',
    barcode_prefixes: ['3600523', '3600522', '3600525'],
    authentic_indicators: ["L'Oreal Paris logo with tagline", 'Country of origin on label', 'Batch code clearly printed', 'Professional formula mention', 'Consistent packaging quality'],
    counterfeit_warnings: ['Logo font inconsistency', 'Tagline missing or altered', 'Price 50%+ below retail', 'Unusual smell', 'Separated or discolored product'],
    price_range_php: { min: 200, max: 1500 },
    authorized_sellers: ["Watson's", 'SM Beauty', 'Robinsons', 'Lazada Mall', 'Shopee Mall'],
  },
  'garnier': {
    brand: 'Garnier', country: 'France', parent_company: "L'Oreal",
    official_website: 'garnier.com',
    ph_distributor: "L'Oreal Philippines Inc.",
    batch_code_format: 'Alphanumeric on product bottom or tube crimp',
    batch_code_regex: '^[A-Z0-9]{6,10}$',
    barcode_prefixes: ['3600541', '3600542', '3614273'],
    authentic_indicators: ['Garnier green leaf logo', 'Made in France/EU stamp', 'Dermatologically tested mark', 'Batch code visible', 'Consistent green brand color'],
    counterfeit_warnings: ['Leaf logo altered or missing', 'Off-brand green color shade', 'Missing dermatologist tested mark', 'Price below ₱150', 'Thin watery formula'],
    price_range_php: { min: 150, max: 800 },
    authorized_sellers: ["Watson's", 'SM', 'Alfamart', 'Mercury Drug', 'Shopee Mall', 'Lazada Mall'],
  },
  'human nature': {
    brand: 'Human Nature', country: 'Philippines', parent_company: 'Gandang Kalikasan Inc.',
    official_website: 'humanheartnature.com',
    ph_distributor: 'Gandang Kalikasan Inc. (local brand)',
    batch_code_format: 'Date-based batch code on label',
    batch_code_regex: '^[0-9]{6,8}$',
    barcode_prefixes: ['4800361'],
    authentic_indicators: ['Human Heart Nature full name on label', 'Philippine made label', 'PETA cruelty-free logo', 'Natural ingredients highlighted', 'Sunflower branding elements'],
    counterfeit_warnings: ['Logo shortened to just Human Nature without Heart', 'Missing Philippine Made label', 'No PETA logo', 'Counterfeit rare but check authorized stores', 'Unusual preservative smell'],
    price_range_php: { min: 100, max: 700 },
    authorized_sellers: ['Human Nature official stores', 'SM', 'Robinsons', 'Official website', 'Shopee Official Store'],
  },
  'cosrx': {
    brand: 'COSRX', country: 'South Korea', parent_company: 'COSRX Inc.',
    official_website: 'cosrx.com',
    ph_distributor: 'Various authorized importers',
    batch_code_format: 'Korean + alphanumeric code on box bottom',
    batch_code_regex: '^[A-Z0-9]{8,12}$',
    barcode_prefixes: ['8809598'],
    authentic_indicators: ['Korean text on packaging', 'Manufactured in Korea label', 'COSRX logo consistent font', 'Holographic authenticity sticker', 'Ingredient list in Korean and English'],
    counterfeit_warnings: ['No Korean text', 'Missing holographic sticker', 'Price below ₱400 for snail mucin', 'Unusual smell or texture', 'Blurry or misspelled English text'],
    price_range_php: { min: 400, max: 1200 },
    authorized_sellers: ['Althea Philippines', 'Shopee Mall (official)', 'Lazada Mall', 'BeautyMNL'],
  },
  'the ordinary': {
    brand: 'The Ordinary', country: 'Canada', parent_company: 'DECIEM',
    official_website: 'theordinary.com',
    ph_distributor: 'Various authorized importers',
    batch_code_format: 'Alphanumeric on tube/bottle bottom',
    batch_code_regex: '^[A-Z]{2}[0-9]{6}$',
    barcode_prefixes: ['655439'],
    authentic_indicators: ['DECIEM branding on packaging', 'Clinical formula name on label', 'Percentage concentrations listed', 'Black and white minimal design', 'Expiry date on bottle'],
    counterfeit_warnings: ['DECIEM logo missing', 'Concentration percentages missing or wrong', 'Color other than black/white labels', 'Price below ₱400', 'Unusual texture or separation'],
    price_range_php: { min: 400, max: 900 },
    authorized_sellers: ['BeautyMNL', 'Shopee Mall', 'Lazada Mall', 'DECIEM official website'],
  },
};

export function lookupBrand(brandName: string): BrandEntry | null {
  const key = brandName.toLowerCase().trim();
  // Direct match
  if (BRAND_REGISTRY[key]) return BRAND_REGISTRY[key];
  // Partial match
  for (const [registryKey, entry] of Object.entries(BRAND_REGISTRY)) {
    if (key.includes(registryKey) || registryKey.includes(key)) return entry;
  }
  return null;
}

export function validateBatchCode(batchCode: string, brandName: string): { valid: boolean; message: string } {
  const brand = lookupBrand(brandName);
  if (!brand) return { valid: false, message: 'Brand not in registry — cannot validate batch code' };
  if (!batchCode) return { valid: false, message: 'No batch code provided' };
  try {
    const regex = new RegExp(brand.batch_code_regex);
    const isValid = regex.test(batchCode.toUpperCase().trim());
    return {
      valid: isValid,
      message: isValid
        ? `✅ Batch code format matches ${brand.brand} pattern`
        : `⚠️ Batch code format does not match expected ${brand.batch_code_format}`,
    };
  } catch { return { valid: false, message: 'Could not validate batch code format' }; }
}

export function checkPriceRange(price: string, brandName: string): { withinRange: boolean; message: string; suspicion: 'none' | 'low' | 'high' } {
  const brand = lookupBrand(brandName);
  if (!brand) return { withinRange: true, suspicion: 'none', message: 'Brand not in registry' };
  const numericPrice = parseFloat(price.replace(/[₱,\s]/g, ''));
  if (isNaN(numericPrice)) return { withinRange: true, suspicion: 'none', message: 'Could not parse price' };
  if (numericPrice < brand.price_range_php.min * 0.5) {
    return { withinRange: false, suspicion: 'high', message: `🚨 Price (₱${numericPrice}) is far below typical range (₱${brand.price_range_php.min}–₱${brand.price_range_php.max}). High counterfeit risk.` };
  }
  if (numericPrice < brand.price_range_php.min * 0.75) {
    return { withinRange: false, suspicion: 'low', message: `⚠️ Price (₱${numericPrice}) is below typical range (₱${brand.price_range_php.min}–₱${brand.price_range_php.max}). Verify source.` };
  }
  return { withinRange: true, suspicion: 'none', message: `✅ Price (₱${numericPrice}) is within normal range for ${brand.brand}.` };
}

export function getAllBrands(): string[] {
  return Object.values(BRAND_REGISTRY).map(b => b.brand);
}
