require('dotenv').config();
const mongoose = require('mongoose');
const MenuItem = require('./models/MenuItems');

const allItems = [
  // Starters
  {
    name: 'Paneer Tikka',
    category: 'Starters',
    price: 240,
    description: 'Grilled cottage cheese cubes with mint chutney',
    isAvailable: true,
  },
  {
    name: 'Chicken 65',
    category: 'Starters',
    price: 280,
    description: 'Crispy spicy fried chicken bites',
    isAvailable: true,
  },
  {
    name: 'Crispy Corn',
    category: 'Starters',
    price: 210,
    description: 'Golden fried sweet corn tossed with spices and herbs',
    isAvailable: true,
  },
  {
    name: 'Chilli Paneer',
    category: 'Starters',
    price: 250,
    description: 'Wok-tossed paneer cubes with bell peppers and spicy sauce',
    isAvailable: true,
  },

  // Main Course
  {
    name: 'Butter Naan & Dal Makhani',
    category: 'Main Course',
    price: 320,
    description: 'Creamy black lentils served with 2 butter naans',
    isAvailable: true,
  },
  {
    name: 'Hyderabadi Chicken Biryani',
    category: 'Main Course',
    price: 360,
    description: 'Aromatic basmati rice cooked with spiced chicken',
    isAvailable: true,
  },
  {
    name: 'Paneer Butter Masala',
    category: 'Main Course',
    price: 310,
    description: 'Soft paneer cubes in a rich tomato-cashew gravy',
    isAvailable: true,
  },
  {
    name: 'Mutton Rogan Josh',
    category: 'Main Course',
    price: 420,
    description: 'Slow-cooked tender mutton in aromatic spices',
    isAvailable: true,
  },

  // Beverages
  {
    name: 'Fresh Lime Soda',
    category: 'Beverages',
    price: 90,
    description: 'Chilled sweet and salted lime refresher',
    isAvailable: true,
  },
  {
    name: 'Mango Lassi',
    category: 'Beverages',
    price: 120,
    description: 'Thick chilled yogurt drink blended with ripe mango',
    isAvailable: true,
  },

  // Desserts
  {
    name: 'Gulab Jamun (2 pcs)',
    category: 'Desserts',
    price: 110,
    description: 'Warm khoya dumplings soaked in sugar syrup',
    isAvailable: true,
  },
  {
    name: 'Chocolate Brownie',
    category: 'Desserts',
    price: 150,
    description: 'Rich warm brownie topped with chocolate sauce',
    isAvailable: true,
  },
];

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    await MenuItem.deleteMany({});
    await MenuItem.insertMany(allItems);
    console.log('Successfully added all 12 menu items!');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  });