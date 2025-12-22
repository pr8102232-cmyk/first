import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

export interface CreateOrderRequest {
  amount: number;
  customerId: string;
  customerEmail: string;
  customerPhone: string;
  customerName: string;
  currency: 'INR' | 'USD';
  planId?: string;
  preferredStartDate?: string;
  billingPeriod?: string;
}

export interface CreateOrderResponse {
  success: boolean;
  message: string;
  data: {
    payment_session_id?: string;
    paymentSessionId?: string;
    order_id: string;
    order_token?: string;
    order_status: string;
    [key: string]: any;
  };
}

export interface CreatePayPalOrderResponse {
  success: boolean;
  message: string;
  data: {
    order_id: string;
    paypal_order_id: string;
    status: string;
    approval_url: string;
    links?: any[];
  };
}

export interface Order {
  _id: string;
  order_id: string;
  order_amount: number;
  order_currency: string;
  customer_id: string;
  customer_email: string;
  customer_phone: string;
  customer_name: string;
  order_status: string;
  order_created_at: string | Date;
  order_updated_at: string | Date;
  order_notes: string;
  order_meta: any;
  order_note: string;
  plan_id?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface GetUserOrdersResponse {
  success: boolean;
  message: string;
  data: Order[];
  count: number;
}

/**
 * Create Cashfree payment order
 */
export const createPaymentOrder = async (request: CreateOrderRequest): Promise<CreateOrderResponse> => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/firstStep/payment/createOrder`,
      request,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (error: any) {
    console.error('Error creating payment order:', error);
    throw new Error(error.response?.data?.error || error.message || 'Failed to create payment order');
  }
};

/**
 * Get all orders for the logged-in user
 */
export const getUserOrders = async (userId?: string, userEmail?: string): Promise<GetUserOrdersResponse> => {
  try {
    const payload: any = {};
    if (userId) {
      payload.user_id = userId;
    }
    if (userEmail) {
      payload.customer_email = userEmail;
    }

    const response = await axios.post(
      `${API_BASE_URL}/firstStep/payment/orders`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (error: any) {
    console.error('Error fetching user orders:', error);
    throw new Error(error.response?.data?.error || error.message || 'Failed to fetch orders');
  }
};

/**
 * Initialize Cashfree checkout
 */
export const initializeCashfreeCheckout = (paymentSessionId: string) => {
  return new Promise<void>((resolve, reject) => {
    // Check if script is already loaded
    const existingScript = document.querySelector('script[src="https://sdk.cashfree.com/js/v3/cashfree.js"]');
    
    const initCheckout = () => {
      try {
        // @ts-ignore - Cashfree SDK is loaded dynamically
        if (typeof window !== 'undefined' && (window as any).Cashfree) {
          // Initialize Cashfree with sandbox mode (or production based on env)
          const cashfree = (window as any).Cashfree({
            mode: import.meta.env.VITE_CASHFREE_ENV === 'production' ? 'production' : 'sandbox'
          });

          // Call checkout - it returns a promise
          cashfree.checkout({
            paymentSessionId: paymentSessionId,
            redirectTarget: '_self'
          }).then((result: any) => {
            if (result.error) {
              console.error('Cashfree checkout error:', result.error);
              reject(new Error(result.error.message || 'Payment checkout failed'));
            } else if (result.redirect) {
              console.log('Payment will be redirected');
              resolve();
            } else if (result.paymentDetails) {
              console.log('Payment completed:', result.paymentDetails);
              resolve();
            } else {
              resolve();
            }
          }).catch((error: any) => {
            console.error('Cashfree checkout error:', error);
            reject(error);
          });
        } else {
          reject(new Error('Cashfree SDK not available'));
        }
      } catch (error: any) {
        console.error('Error initializing Cashfree:', error);
        reject(error);
      }
    };

    if (existingScript) {
      // Script already loaded, use it directly
      // Wait a bit to ensure SDK is fully initialized
      setTimeout(initCheckout, 100);
      return;
    }

    // Load Cashfree checkout script
    const script = document.createElement('script');
    script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
    script.async = true;
    
    script.onload = () => {
      // Wait a bit to ensure SDK is fully initialized
      setTimeout(initCheckout, 100);
    };
    
    script.onerror = () => {
      reject(new Error('Failed to load Cashfree SDK'));
    };
    
    document.body.appendChild(script);
  });
};

/**
 * Create PayPal payment order
 */
export const createPayPalOrder = async (request: CreateOrderRequest): Promise<CreatePayPalOrderResponse> => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/firstStep/payment/paypal/createOrder`,
      request,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (error: any) {
    console.error('Error creating PayPal order:', error);
    throw new Error(error.response?.data?.error || error.message || 'Failed to create PayPal order');
  }
};
