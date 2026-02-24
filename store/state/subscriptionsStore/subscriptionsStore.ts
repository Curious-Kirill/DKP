import { makeAutoObservable, runInAction } from 'mobx';
import {
  SubscriptionPlan,
  SubscriptionDuration,
  Subscription,
  getSubscriptionsApi,
  purchaseSubscriptionApi,
} from './subscriptionsStore.api';

class SubscriptionsStore {
  isLoading = false;
  plans: SubscriptionPlan[] = [];
  errorMessage: string = '';

  constructor() {
    makeAutoObservable(this);
  }

  get durations(): SubscriptionDuration[] {
    if (this.plans.length === 0) return [];
    return this.plans[0].durations;
  }

  get subscriptions(): Subscription[] {
    const result: Subscription[] = [];
    for (const plan of this.plans) {
      for (const duration of plan.durations) {
        result.push({
          id: duration.id,
          name: `${plan.name} (${duration.days} дней)`,
          price: duration.price,
          days: duration.days,
          duration: duration.days,
        });
      }
    }
    return result;
  }

  clearError = () => {
    this.errorMessage = '';
  };

  fetchSubscriptions = async () => {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      const response = await getSubscriptionsApi();
      runInAction(() => {
        if (response.data.success) {
          this.plans = response.data.data;
        }
        this.isLoading = false;
      });
      return true;
    } catch (error: any) {
      runInAction(() => {
        this.isLoading = false;
        this.errorMessage = error.response?.data?.message || 'Ошибка загрузки подписок';
      });
      return false;
    }
  };

  purchaseSubscription = async (subscriptionId: number) => {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      const response = await purchaseSubscriptionApi({ subscription_id: subscriptionId });
      runInAction(() => {
        this.isLoading = false;
      });
      if (response.data.success) {
        return response.data.data;
      }
      return null;
    } catch (error: any) {
      runInAction(() => {
        this.isLoading = false;
        this.errorMessage = error.response?.data?.message || 'Ошибка покупки подписки';
      });
      return null;
    }
  };
}

const subscriptionsStore = new SubscriptionsStore();
export default subscriptionsStore;
