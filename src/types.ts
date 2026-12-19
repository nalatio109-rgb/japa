export type PageRoute = 'home' | 'menu' | 'about' | 'reserve' | 'orders' | 'admin';

export type FulfillmentMode = 'delivery' | 'pickup' | 'dinein';

export type CategoryId =
  | 'all'
  | 'sashimi'
  | 'sushi'
  | 'japa-bowl'
  | 'wagyu-bbq'
  | 'hotpot'
  | 'appetizers'
  | 'drinks';

export interface DishModifierOption {
  id: string;
  label: string;
  priceDelta: number;
}

export interface DishModifierGroup {
  id: string;
  title: string;
  required?: boolean;
  multiSelect?: boolean;
  options: DishModifierOption[];
}

export interface MenuItem {
  id: string;
  code: string;
  name: string;
  enName: string;
  jpName: string;
  category: Exclude<CategoryId, 'all'>;
  price: number;
  image: string;
  shortDesc: string;
  story: string;
  portion: string;
  prepTime: string;
  tags: ('chef' | 'bestseller' | 'premium' | 'spicy' | 'vegetarian' | 'gf')[];
  allergens: string[];
  modifiers?: DishModifierGroup[];
  isAvailable?: boolean;
}

export interface SelectedModifier {
  groupId: string;
  groupTitle: string;
  optionId: string;
  optionLabel: string;
  priceDelta: number;
}

export interface CartItem {
  cartItemId: string;
  dish: MenuItem;
  quantity: number;
  selectedModifiers: SelectedModifier[];
  note: string;
  unitPrice: number;
}

export type PaymentMethod = 'vietqr' | 'momo' | 'card' | 'cod';

export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';

export type OrderStatus =
  | 'received'
  | 'preparing'
  | 'packing'
  | 'delivering'
  | 'completed'
  | 'cancelled';

export interface OrderRecord {
  id: string;
  createdAt: string;
  fulfillment: FulfillmentMode;
  customerName: string;
  phone: string;
  address?: string;
  deliverySlot: string;
  utensils: boolean;
  extraGingerWasabi: boolean;
  orderNote: string;
  paymentMethod: PaymentMethod;
  paymentStatus?: PaymentStatus;
  items: CartItem[];
  subtotal: number;
  discount: number;
  promoCode?: string;
  shippingFee: number;
  total: number;
  status: OrderStatus;
}

export interface ReservationRecord {
  id: string;
  createdAt: string;
  guests: number;
  date: string;
  time: string;
  seating: 'sushi-counter' | 'main-hall' | 'moon-vip';
  experience: 'alacarte' | 'bbq-party' | 'japa-night';
  customerName: string;
  phone: string;
  email: string;
  occasion: string;
  specialRequest: string;
  status?: 'confirmed' | 'seated' | 'completed' | 'cancelled';
}
