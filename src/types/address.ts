// UserAddressDTO (GET /api/UserAddress/my-addresses)
export interface UserAddressDTO {
  id: string;
  title: string;
  address: string;
  city: string;
  district: string;
  latitude?: number;
  longitude?: number;
  isDefault: boolean;
  createdAt: string;
}

// AddUserAddress request (POST /api/UserAddress/add)
// Backend AddUserAddressCommandValidator: Title, City, District, Neighborhood, Street, BuildingNumber zorunlu
export interface AddUserAddressRequest {
  title: string;
  city: string;
  district: string;
  neighborhood: string;
  street: string;
  buildingNumber: string;
  apartmentNumber?: string;
  floor?: string;
  description?: string;
  postalCode?: string;
  isDefault: boolean;
}

// AddUserAddress response
export interface AddUserAddressResponse {
  isSuccess: boolean;
  addressId: string;
  formattedAddress: string;
  latitude: number;
  longitude: number;
  message: string;
}
