import React, { useState } from 'react';
import { ArrowLeft, Loader2, Star, ChevronDown, ChevronUp } from 'lucide-react';
import { getApiKey } from '../lib/ai';
import { saveToHistory } from './ScanHistoryScreen';

interface SelectionGroupProps {
  title: string;
  options: string[];
  selectedOptions: string[];
  onToggle: (option: string) => void;
}

const SelectionGroup = ({ title, options, selectedOptions, onToggle }: SelectionGroupProps) => (
  <div className="bg-white rounded-[32px] p-6 mb-4 shadow-sm border border-gray-50">
    <h3 className="text-lg font-bold mb-4">{title}</h3>
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const isSelected = selectedOptions.includes(option);
        return (
          <button key={option} onClick={() => onToggle(option)}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition-all duration-200 ${
              isSelected ? 'bg-pink-500 text-white border-pink-500 shadow-sm' : 'bg-white text-gray-800 border-gray-200 hover:border-pink-300'
            }`}>
            {option}
          </button>
        );
      })}
    </div>
  </div>
);

interface Product {
  name: string;
  brand: string;
  type: string;
  price_range: string;
  skin_type: string;
  key_ingredients: string[];
  benefits: string[];
  rating: number;
  why_recommended: string;
  availability: string;
}

const RatingStars = ({ rating }: { rating: number }) => (
  <div className="flex gap-0.5">
    {[1,2,3,4,5].map(i => (
      <Star key={i} size={12} className={i <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'} />
    ))}
    <span className="text-xs text-gray-500 ml-1">{rating.toFixed(1)}</span>
  </div>
);

const ProductCard = ({ product }: { product: Product }) => {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-4">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <span className="text-xs bg-pink-100 text-pink-600 px-2 py-0.5 rounded-full font-semibold">{product.type}</span>
          <p className="font-bold text-gray-900 mt-1.5 leading-tight">{product.name}</p>
          <p className="text-sm text-gray-500">{product.brand}</p>
        </div>
        <div className="text-right ml-3 flex-shrink-0">
          <p className="font-bold text-pink-600 text-sm">{product.price_range}</p>
          <RatingStars rating={product.rating} />
        </div>
      </div>

      <p className="text-sm text-gray-600 mb-3 leading-relaxed">{product.why_recommended}</p>

      <div className="flex flex-wrap gap-1.5 mb-3">
        {product.key_ingredients.map((ing, i) => (
          <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">{ing}</span>
        ))}
      </div>

      <button onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1 text-xs text-pink-500 font-semibold mb-2">
        {expanded ? <><ChevronUp size={14} /> Hide details</> : <><ChevronDown size={14} /> Show more</>}
      </button>

      {expanded && (
        <div className="bg-gray-50 rounded-2xl p-4 space-y-2">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Benefits</p>
            <div className="flex flex-wrap gap-1.5">
              {product.benefits.map((b, i) => (
                <span key={i} className="text-xs bg-green-50 text-green-700 px-2.5 py-1 rounded-full">✓ {b}</span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Best For</p>
            <p className="text-sm text-gray-600">{product.skin_type}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Where to Buy</p>
            <p className="text-sm text-gray-600">{product.availability}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export const SkincareFinder = ({ onBack }: { onBack: () => void }) => {
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedSuitability, setSelectedSuitability] = useState<string[]>([]);
  const [selectedEffects, setSelectedEffects] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const productTypes = ['Face cream', 'Face mask', 'Face scrub', 'Face mist', 'Cleanser', 'Sheet mask', 'Face toner', 'Face serum', 'Eye cream', 'Sunscreen', 'Face oil', 'Repair cream'];
  const skinSuitability = ['Dry', 'Normal', 'Combination', 'Oily', 'Sensitive'];
  const productEffects = ['Moisturizing', 'Calming', 'Anti-acne', 'Anti-aging', 'Brightening', 'Exfoliating', 'Soothing', 'Pore Care', 'Whitening', 'Hydrating'];

  const toggle = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, item: string) => {
    setList(list.includes(item) ? list.filter(i => i !== item) : [...list, item]);
  };

  const findProducts = async () => {
    if (selectedTypes.length === 0 && selectedSuitability.length === 0 && selectedEffects.length === 0) {
      setError('Please select at least one filter to find products.'); return;
    }
    if (!getApiKey()) { setError('Please set your API key in Settings first.'); return; }

    setLoading(true); setError(''); setProducts([]); setSearched(true);

    const prompt = `You are a skincare expert for Filipino/Asian skin. Recommend 5 real skincare products available in the Philippines based on these preferences:
${selectedTypes.length > 0 ? `Product Types: ${selectedTypes.join(', ')}` : ''}
${selectedSuitability.length > 0 ? `Skin Type: ${selectedSuitability.join(', ')}` : ''}
${selectedEffects.length > 0 ? `Desired Effects: ${selectedEffects.join(', ')}` : ''}

Recommend real, popular products available in SM, Watson's, Shopee, or Lazada Philippines.

Respond ONLY with valid JSON (no markdown):
{
  "products": [
    {
      "name": "Product Name",
      "brand": "Brand Name",
      "type": "Product Type",
      "price_range": "₱150-300",
      "skin_type": "Best for oily and combination skin",
      "key_ingredients": ["Niacinamide", "Hyaluronic Acid"],
      "benefits": ["Reduces pores", "Controls oil"],
      "rating": 4.5,
      "why_recommended": "2 sentence explanation why this matches the user's needs.",
      "availability": "Available at Watson's, SM Beauty, Shopee"
    }
  ]
}
Return exactly 5 products. Use real brands like Cetaphil, CeraVe, The Ordinary, Cosrx, Garnier, Neutrogena, Olay, Pond's, Human Nature, etc.`;

    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getApiKey()}` },
        body: JSON.stringify({ model: 'gpt-4o-mini', max_tokens: 2000, messages: [{ role: 'user', content: prompt }] })
      });
      if (!res.ok) { const e = await res.json() as any; throw new Error(e.error?.message || 'API error'); }
      const data = await res.json() as any;
      const text = data.choices[0].message.content;
      const cleaned = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
      const parsed = JSON.parse(cleaned.match(/\{[\s\S]*\}/)?.[0] || cleaned);
      setProducts(parsed.products || []);
      saveToHistory({
        type: 'ingredient',
        title: 'Skincare Finder',
        subtitle: `Found ${parsed.products?.length || 0} products for ${[...selectedTypes, ...selectedSuitability, ...selectedEffects].join(', ')}`
      });
    } catch (e: any) {
      setError('Could not find products. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFA]">
      <div className="flex items-center justify-between px-6 py-4 bg-white sticky top-0 z-10 border-b border-gray-50">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-100 hover:bg-gray-50 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-lg font-bold">Skincare Finder</h2>
        <div className="w-10" />
      </div>

      <div className="flex-1 px-4 py-6 overflow-y-auto pb-32">
        {!searched || products.length === 0 ? (
          <>
            <p className="text-sm text-gray-500 mb-4 px-2">Select your preferences and we'll find the best products for you available in the Philippines 🇵🇭</p>
            <SelectionGroup title="Product Type" options={productTypes} selectedOptions={selectedTypes} onToggle={(opt) => toggle(selectedTypes, setSelectedTypes, opt)} />
            <SelectionGroup title="Skin Type" options={skinSuitability} selectedOptions={selectedSuitability} onToggle={(opt) => toggle(selectedSuitability, setSelectedSuitability, opt)} />
            <SelectionGroup title="Desired Effects" options={productEffects} selectedOptions={selectedEffects} onToggle={(opt) => toggle(selectedEffects, setSelectedEffects, opt)} />
          </>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4 px-1">
              <div>
                <p className="font-bold text-gray-900">{products.length} Products Found</p>
                <p className="text-xs text-gray-400">{[...selectedTypes, ...selectedSuitability, ...selectedEffects].join(' • ')}</p>
              </div>
              <button onClick={() => { setSearched(false); setProducts([]); }}
                className="text-xs text-pink-500 font-semibold bg-pink-50 px-3 py-1.5 rounded-full">
                New Search
              </button>
            </div>
            {products.map((p, i) => <ProductCard key={i} product={p} />)}
          </>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mx-1">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {loading && (
          <div className="text-center py-16">
            <Loader2 size={36} className="text-pink-400 animate-spin mx-auto mb-4" />
            <p className="font-semibold text-gray-700">Finding the best products for you...</p>
            <p className="text-sm text-gray-400 mt-1">This may take a few seconds</p>
          </div>
        )}
      </div>

      {(!searched || products.length === 0) && !loading && (
        <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto p-6 bg-gradient-to-t from-[#F8FAFA] via-[#F8FAFA] to-transparent">
          <button onClick={findProducts}
            className="w-full bg-pink-500 hover:bg-pink-600 text-white py-4 rounded-3xl font-semibold text-lg shadow-sm transition-colors">
            🔍 Find Products
          </button>
        </div>
      )}
    </div>
  );
};
