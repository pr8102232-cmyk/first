const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

export interface SuperAdminOrder {
  order_id: string;
  order_amount: number;
  order_currency: string;
  customer_email: string;
  customer_phone: string;
  customer_name: string;
  order_status: string;
  order_created_at: string;
  order_updated_at: string;
  order_notes: string;
  order_meta: any;
  order_note: string;
  plan_id?: string;
  webhook_events?: Array<{
    event_type: string;
    event_data: any;
    received_at: string;
    signature_verified: boolean;
  }>;
  payment_details?: {
    payment_id: string;
    payment_status: string;
    payment_message: string;
    payment_method: string;
    payment_amount: number;
    payment_currency: string;
    payment_time: string;
  };
  cf_order_id?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SearchOrdersResponse {
  success: boolean;
  message: string;
  data: SuperAdminOrder[];
  count: number;
}

export class FirstStepOrdersService {
  /**
   * Search orders for Super Admin by order_id or customer_email
   */
  static async searchOrders(orderId?: string, email?: string): Promise<SearchOrdersResponse> {
    try {
      if (!orderId && !email) {
        throw new Error('Either order_id or customer_email is required');
      }

      const payload: any = {};
      if (orderId) {
        payload.order_id = orderId;
      }
      if (email) {
        payload.customer_email = email;
      }

      const response = await fetch(`${API_BASE_URL}/firstStep/super-admin/orders/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Error searching orders:', error);
      throw new Error(error.message || 'Failed to search orders');
    }
  }
}

export default FirstStepOrdersService;

