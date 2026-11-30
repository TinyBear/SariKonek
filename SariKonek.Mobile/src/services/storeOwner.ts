import { api } from './api';
import type {
  Order,
  OrderStatus,
  Product,
  SaveProductRequest,
  Store,
} from '../types';

function getErrorMessage(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'response' in error
  ) {
    const response = (error as {
      response?: { data?: unknown; status?: number };
    }).response;

    if (typeof response?.data === 'string') {
      return response.data;
    }

    if (response?.data && typeof response.data === 'object') {
      const data = response.data as {
        message?: string;
        title?: string;
      };

      if (data.message) return data.message;
      if (data.title) return data.title;
    }

    if (response?.status) {
      return `Request failed (HTTP ${response.status}).`;
    }
  }

  if (error instanceof Error) return error.message;
  return 'An unexpected error occurred.';
}

function asArray<T>(data: unknown, resourceName: string): T[] {
  // Keep response-shape normalization here.
  if (Array.isArray(data)) return data as T[];

  // If Scalar confirms a wrapper, normalize it here only.
  if (
    data &&
    typeof data === 'object' &&
    'items' in data &&
    Array.isArray((data as { items: unknown }).items)
  ) {
    return (data as { items: T[] }).items;
  }

  throw new Error(
    `Unexpected ${resourceName} response. Check the API response schema.`
  );
}

export async function getMyStore(): Promise<Store> {
  try {
    const response = await api.get('/stores/mine');
    return response.data as Store;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}

export async function getMyProducts(storeId: string): Promise<Product[]> {
  try {
    const response = await api.get(
      `/stores/${encodeURIComponent(storeId)}/products`
    );
    return asArray<Product>(response.data, 'products');
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}

export async function createProduct(
  request: SaveProductRequest
): Promise<Product> {
  try {
    // Contract assumption: POST body is { storeId, name, price, stockQuantity }.
    // If Scalar shows a different DTO, adapt this payload here.
    const response = await api.post('/products', request);
    return response.data as Product;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}

export async function updateProduct(
  productId: string,
  request: SaveProductRequest
): Promise<Product | void> {
  try {
    // Contract assumption: PUT body accepts the same product fields as POST.
    // If the API uses a different update DTO, adapt this payload here.
    const response = await api.put(
      `/products/${encodeURIComponent(productId)}`,
      request
    );
    return response.data as Product;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  try {
    await api.delete(`/products/${encodeURIComponent(productId)}`);
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}

export async function getStoreOrders(): Promise<Order[]> {
  try {
    const response = await api.get('/orders/store');
    return asArray<Order>(response.data, 'store orders');
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  try {
    // Contract assumption: PUT body is { status: "Processing" }.
    // If the API expects a bare string or a differently named DTO field,
    // change this one request body to match the controller/Scalar contract.
    await api.put(
      `/orders/${encodeURIComponent(orderId)}/status`,
      { status }
    );
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}