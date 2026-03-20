// ─── Backend Response Types ──────────────────────────────
// Backend'den gelen ham DTO yapilari

export interface BackendProductResponse {
  id: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  imageUrls?: string[];
  categoryName: string;
  createdAt: string;
  totalStock?: number;
  inStock?: boolean;
}

export interface BackendProductListResponse {
  products: BackendProductResponse[];
  totalCount: number;
  isSuccess: boolean;
  message: string;
}

export interface BackendProductDetailResponse {
  product: BackendProductResponse;
  isSuccess: boolean;
  message: string;
}

export interface BackendCategoryResponse {
  id: string;
  name: string;
  imageUrl?: string;
  createdAt: string;
  productCount: number;
}

export interface BackendCategoryListResponse {
  categories: BackendCategoryResponse[];
  totalCount: number;
  isSuccess: boolean;
  message: string;
}

export interface BackendCampaignResponse {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  discountPercentage: number;
  deadline: string;
  isActive: boolean;
  createdAt: string;
  productCount: number;
}

export interface BackendCampaignListResponse {
  campaigns: BackendCampaignResponse[];
  totalCount: number;
  isSuccess: boolean;
  message: string;
}

export interface BackendCartItemDTO {
  id: string;
  cartId: string;
  productId: string;
  productName: string;
  productDescription: string;
  productPrice: number;
  productDiscountedPrice?: number;
  productImageUrl?: string;
  categoryName: string;
  quantity: number;
  unitPrice: number;
  discountedUnitPrice: number;
  totalPrice: number;
  discountedTotalPrice: number;
  createdAt: string;
  updatedAt: string;
}

export interface BackendCartResponse {
  cartItems: BackendCartItemDTO[];
  isSuccess: boolean;
  message: string;
}

export interface BackendAddToCartResponse {
  isSuccess: boolean;
  message: string;
  cartItemId?: string;
}

export interface BackendGenericResponse {
  isSuccess: boolean;
  message: string;
}

export interface BackendFavoriteResponse {
  id: string;
  userId: string;
  userName?: string;
  productId: string;
  productName?: string;
  productPrice?: number;
  productImageUrl?: string;
  createdAt: string;
}

export interface BackendFavoriteListResponse {
  favorites: BackendFavoriteResponse[];
  totalCount: number;
  isSuccess: boolean;
  message: string;
}

export interface BackendCreateFavoriteResponse {
  isSuccess: boolean;
  message: string;
  id?: string;
}

export interface BackendUserDto {
  id: string;
  name: string;
  surname: string;
  email: string;
  phoneNumber?: string;
  address?: string;
  role: string;
}

export interface BackendAuthResponse {
  isSuccess: boolean;
  message: string;
  token?: string;
  refreshToken?: string;
  expiresAt?: string;
  user?: BackendUserDto;
}

// ─── Frontend Types (UI tarafindan kullanilan) ───────────

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  originalPrice?: number;
  images: string[];
  category: string;
  categorySlug: string;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  stockCount: number;
  tags: string[];
  featured: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  productCount: number;
  image: string;
}

export interface Campaign {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  discount: number;
  code: string;
  image: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  categorySlug?: string;
}

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
}

export interface FavoriteItem {
  id: string;
  product: Product;
  addedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  phone?: string;
  address?: string;
  joinedAt: string;
  role?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  surname?: string;
  email: string;
  password: string;
  confirmPassword: string;
  phoneNumber?: string;
  address?: string;
}

// ─── API Response Wrapper ────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ProductFilters {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'price-asc' | 'price-desc' | 'name' | 'rating' | 'newest';
  inStock?: boolean;
}

// ─── Mappers: Backend -> Frontend ────────────────────────

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function mapBackendProduct(bp: BackendProductResponse): Product {
  return {
    id: bp.id,
    name: bp.name,
    slug: slugify(bp.name),
    description: bp.description || '',
    price: bp.price,
    originalPrice: undefined,
    images: bp.imageUrls?.length ? bp.imageUrls : (bp.imageUrl ? [bp.imageUrl] : []),
    category: bp.categoryName,
    categorySlug: slugify(bp.categoryName),
    rating: 0,
    reviewCount: 0,
    inStock: bp.inStock ?? true,
    stockCount: bp.totalStock ?? 0,
    tags: [],
    featured: false,
    createdAt: bp.createdAt,
  };
}

export function mapBackendCategory(bc: BackendCategoryResponse): Category {
  return {
    id: bc.id,
    name: bc.name,
    slug: slugify(bc.name),
    description: '',
    icon: '',
    productCount: bc.productCount,
    image: bc.imageUrl || '',
  };
}

export function mapBackendCampaign(bc: BackendCampaignResponse): Campaign {
  return {
    id: bc.id,
    title: bc.name,
    subtitle: `%${bc.discountPercentage} indirim`,
    description: bc.description || '',
    discount: bc.discountPercentage,
    code: '',
    image: bc.imageUrl || '',
    startDate: bc.createdAt,
    endDate: bc.deadline,
    isActive: bc.isActive,
    categorySlug: undefined,
  };
}

export function mapBackendCartItem(item: BackendCartItemDTO): CartItem {
  const product: Product = {
    id: item.productId,
    name: item.productName,
    slug: slugify(item.productName),
    description: item.productDescription || '',
    price: item.productPrice,
    originalPrice: item.productDiscountedPrice
      ? item.productPrice
      : undefined,
    images: item.productImageUrl ? [item.productImageUrl] : [],
    category: item.categoryName,
    categorySlug: slugify(item.categoryName),
    rating: 0,
    reviewCount: 0,
    inStock: true,
    stockCount: 99,
    tags: [],
    featured: false,
    createdAt: item.createdAt,
  };

  return {
    id: item.id,
    product,
    quantity: item.quantity,
  };
}

export function mapBackendFavorite(fav: BackendFavoriteResponse): FavoriteItem {
  const product: Product = {
    id: fav.productId,
    name: fav.productName || '',
    slug: slugify(fav.productName || ''),
    description: '',
    price: fav.productPrice || 0,
    originalPrice: undefined,
    images: fav.productImageUrl ? [fav.productImageUrl] : [],
    category: '',
    categorySlug: '',
    rating: 0,
    reviewCount: 0,
    inStock: true,
    stockCount: 99,
    tags: [],
    featured: false,
    createdAt: fav.createdAt,
  };

  return {
    id: fav.id,
    product,
    addedAt: fav.createdAt,
  };
}

export function mapBackendUser(u: BackendUserDto): User {
  return {
    id: u.id,
    name: `${u.name} ${u.surname}`.trim(),
    email: u.email,
    avatar: undefined,
    phone: u.phoneNumber,
    address: u.address,
    joinedAt: new Date().toISOString().split('T')[0],
    role: u.role,
  };
}

// ─── Order & Address Types (re-export) ───────────────────
export type {
  OrderDTO,
  OrderItemDTO,
  PaymentInfo,
  CheckoutRequest,
  CheckoutResponse,
} from './order';
export type {
  UserAddressDTO,
  AddUserAddressRequest,
  AddUserAddressResponse,
} from './address';
export type {
  ShipmentSummary,
  ShippingHistoryItem,
  TrackResponse,
  MyShipmentsResponse,
} from './shipping';
