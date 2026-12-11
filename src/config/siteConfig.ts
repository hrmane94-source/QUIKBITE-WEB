export type MenuCategory =
  | 'All'
  | 'Snacks & Street Food'
  | 'Breakfast & South Indian'
  | 'Quick Bites'
  | 'Tea & Cold Drinks';

export type FoodIllustrationKind =
  | 'chai'
  | 'vada-pav'
  | 'samosa'
  | 'poha'
  | 'pakora'
  | 'frooti'
  | 'idli'
  | 'maggi'
  | 'medu-wada'
  | 'cold-coffee'
  | 'sandwich'
  | 'dosa'
  | 'misal';

export interface MenuItem {
  id: string;
  name: string;
  priceInr: number;
  prepMins: number;
  isVeg: true;
  category: Exclude<MenuCategory, 'All Items'>;
  description: string;
  illustration: FoodIllustrationKind;
  isSimulatorFeatured?: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const SITE_CONFIG = {
  platformName: 'QuickBite',
  tagline: 'Campus Canteen Pre-Ordering & Instant UPI Pickup Tokens',
  founderOperator: 'Harshad Rajaram Mane',
  pilotCanteenName: "ADCET Chougule's Cafe",
  campusAddress:
    "ADCET Chougule's Cafe, Annasaheb Dange College of Engineering and Technology (ADCET), Ashta, Taluka Walwa, District Sangli, Maharashtra 416301, India",
  supportEmail: 'support@quickbite-campus.in',
  supportPhone: '+91 84519 50908',
  operatingHours: 'Monday – Saturday, 08:00 AM – 06:00 PM IST',
  effectiveDate: 'December 11, 2026',
  jurisdiction: 'Sangli, Maharashtra, India',
  paymentPartner: 'Razorpay UPI',
} as const;

export const MENU_CATEGORIES: MenuCategory[] = [
  'All',
  'Snacks & Street Food',
  'Breakfast & South Indian',
  'Quick Bites',
  'Tea & Cold Drinks',
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'cutting-masala-chai',
    name: 'Cutting Masala Chai',
    priceInr: 12,
    prepMins: 4,
    isVeg: true,
    category: 'Tea & Cold Drinks',
    description:
      'Freshly brewed Assam tea simmered with crushed green cardamom, ginger, and creamy milk.',
    illustration: 'chai',
    isSimulatorFeatured: true,
  },
  {
    id: 'mumbai-vada-pav',
    name: 'Mumbai Vada Pav',
    priceInr: 15,
    prepMins: 5,
    isVeg: true,
    category: 'Snacks & Street Food',
    description:
      'Hot spiced batata vada inside a soft toasted ladi pav with dry garlic peanut chutney and fried chili.',
    illustration: 'vada-pav',
    isSimulatorFeatured: true,
  },
  {
    id: 'punjabi-samosa',
    name: 'Punjabi Samosa (2 pcs)',
    priceInr: 20,
    prepMins: 5,
    isVeg: true,
    category: 'Snacks & Street Food',
    description:
      'Crisp golden pastry triangles stuffed with cumin-spiced potatoes and green peas, served with tamarind chutney.',
    illustration: 'samosa',
  },
  {
    id: 'kanda-poha',
    name: 'Kanda Poha',
    priceInr: 20,
    prepMins: 5,
    isVeg: true,
    category: 'Breakfast & South Indian',
    description:
      'Flattened rice tempered with mustard seeds, curry leaves, caramelized onions, peanuts, lemon, and fresh sev.',
    illustration: 'poha',
    isSimulatorFeatured: true,
  },
  {
    id: 'bread-pakora',
    name: 'Bread Pakora',
    priceInr: 20,
    prepMins: 6,
    isVeg: true,
    category: 'Snacks & Street Food',
    description:
      'Golden gram-flour battered bread triangles stuffed with spiced mashed potato and mint chutney.',
    illustration: 'pakora',
  },
  {
    id: 'chilled-mango-frooti',
    name: 'Chilled Mango Frooti / Soda',
    priceInr: 20,
    prepMins: 2,
    isVeg: true,
    category: 'Tea & Cold Drinks',
    description:
      'Ice-cold mango drink or sparkling masala nimbu soda served straight from the counter chiller.',
    illustration: 'frooti',
  },
  {
    id: 'steamed-idli-sambar',
    name: 'Steamed Idli Sambar (2 pcs)',
    priceInr: 30,
    prepMins: 6,
    isVeg: true,
    category: 'Breakfast & South Indian',
    description:
      'Fluffy steamed rice cakes paired with piping hot vegetable sambar and fresh coconut chutney.',
    illustration: 'idli',
  },
  {
    id: 'classic-masala-maggi',
    name: 'Classic Masala Maggi',
    priceInr: 30,
    prepMins: 7,
    isVeg: true,
    category: 'Quick Bites',
    description:
      'Campus favorite hot noodles tossed with signature spice mix, sweet corn, and crisp veggies.',
    illustration: 'maggi',
    isSimulatorFeatured: true,
  },
  {
    id: 'crispy-medu-wada',
    name: 'Crispy Medu Wada (2 pcs)',
    priceInr: 35,
    prepMins: 6,
    isVeg: true,
    category: 'Breakfast & South Indian',
    description:
      'Golden crunchy lentil doughnuts tempered with black pepper and curry leaves, served with sambar.',
    illustration: 'medu-wada',
  },
  {
    id: 'chilled-cold-coffee',
    name: 'Chilled Cold Coffee',
    priceInr: 40,
    prepMins: 4,
    isVeg: true,
    category: 'Tea & Cold Drinks',
    description:
      'Velvety blended espresso and chilled milk topped with rich cocoa dusting for afternoon lectures.',
    illustration: 'cold-coffee',
  },
  {
    id: 'veg-grilled-sandwich',
    name: 'Veg Grilled Sandwich',
    priceInr: 40,
    prepMins: 8,
    isVeg: true,
    category: 'Quick Bites',
    description:
      'Triple-layered buttered bread grilled crisp with cucumber, tomato, capsicum, cheese, and green chutney.',
    illustration: 'sandwich',
  },
  {
    id: 'masala-dosa',
    name: 'Masala Dosa',
    priceInr: 50,
    prepMins: 10,
    isVeg: true,
    category: 'Breakfast & South Indian',
    description:
      'Golden fermented rice crepe roasted in butter, filled with turmeric potato masala and chutneys.',
    illustration: 'dosa',
    isSimulatorFeatured: true,
  },
  {
    id: 'kolhapuri-misal-pav',
    name: 'Kolhapuri Misal Pav',
    priceInr: 50,
    prepMins: 8,
    isVeg: true,
    category: 'Snacks & Street Food',
    description:
      'Authentic spicy sprouted matki usal topped with crunchy farsan, diced onion, coriander, and two soft pavs.',
    illustration: 'misal',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-upi',
    question: 'Which UPI apps are accepted for campus canteen checkout?',
    answer:
      'QuickBite accepts all major Indian UPI apps including Google Pay, PhonePe, Paytm, and BHIM UPI via Razorpay. Menu prices are listed in Indian Rupees (INR) inclusive of applicable taxes with zero hidden platform surcharge.',
  },
  {
    id: 'faq-pickup',
    question: 'How does the digital Pickup Token work at the counter?',
    answer:
      'Once your UPI payment succeeds, you receive a unique token number (such as #QB-108). Wait in your classroom or corridor while the kitchen prepares your order. As soon as your status changes to "Ready for Pickup", walk directly to the QuickBite express pickup counter at ADCET Chougule\'s Cafe and show your token.',
  },
  {
    id: 'faq-window',
    question: 'What if I am late to collect my food after it turns Ready?',
    answer:
      'Prepared orders are held safely at the express pickup counter for up to 30 minutes during operating hours (Monday–Saturday, 08:00 AM – 06:00 PM IST). Please collect promptly so your snacks stay piping hot.',
  },
  {
    id: 'faq-refund',
    question: 'What happens if an item runs out or a UPI payment fails?',
    answer:
      'Once the kitchen accepts and begins preparing a fresh item, cancellations are not permitted. However, if the canteen declines an order due to unavailability, closure, or a technical UPI deduction failure, a 100% refund is automatically initiated to your original UPI/bank account within 5–7 working days.',
  },
];
