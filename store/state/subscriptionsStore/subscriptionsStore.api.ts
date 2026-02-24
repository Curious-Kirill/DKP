import httpClient from '../../../src/core/http-client/http-client';

export interface SubscriptionDuration {
  id: number;
  days: number;
  price: number;
}

export interface SubscriptionPlan {
  id: number;
  name: string;
  durations: SubscriptionDuration[];
}

export interface Subscription {
  id: number;
  name: string;
  price: number;
  days: number;
  duration: number;
  description?: string;
}

export interface SubscriptionsListResponse {
  success: boolean;
  message: string;
  data: SubscriptionPlan[];
}

export interface PurchaseSubscriptionResponse {
  success: boolean;
  message: string;
  data: {
    subscription: Subscription;
    valid_thru: string;
  };
}

export interface PurchaseSubscriptionPayload {
  subscription_id: number;
}

export const getSubscriptionsApi = async () => {
  return httpClient.get<SubscriptionsListResponse>('/v1/subs/available');
};

export const purchaseSubscriptionApi = async (data: PurchaseSubscriptionPayload) => {
  return httpClient.post<PurchaseSubscriptionResponse>('/v1/subscriptions', data);
};
