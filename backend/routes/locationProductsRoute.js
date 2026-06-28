import express from 'express';

const locationProductsRouter = express.Router();

const products = [
  { id: 1, name: 'Premium Cotton T-Shirt', price: 899, availability: true, location: { country: 'Bangladesh', city: 'Dhaka' } },
  { id: 2, name: 'Leather Wallet', price: 1499, availability: true, location: { country: 'Bangladesh', city: 'Chattogram' } },
  { id: 3, name: 'Wireless Earbuds', price: 2999, availability: true, location: { country: 'India', city: 'Delhi' } },
  { id: 4, name: 'Running Shoes', price: 4599, availability: false, location: { country: 'India', city: 'Mumbai' } },
  { id: 5, name: 'Traditional Kurta', price: 1999, availability: true, location: { country: 'Pakistan', city: 'Lahore' } },
  { id: 6, name: 'Travel Backpack', price: 3499, availability: true, location: { country: 'Nepal', city: 'Kathmandu' } }
];

locationProductsRouter.get('/', (req, res) => {
  const location = String(req.query.location || '').trim();

  if (!location) {
    return res.json({ products });
  }

  const [countryInput = '', cityInput = ''] = location.split(',').map((part) => part.trim().toLowerCase());

  const filteredProducts = products.filter((product) => {
    const countryMatch = countryInput ? product.location.country.toLowerCase() === countryInput : true;
    const cityMatch = cityInput ? product.location.city.toLowerCase() === cityInput : true;
    return countryMatch && cityMatch;
  });

  return res.json({ products: filteredProducts });
});

export default locationProductsRouter;