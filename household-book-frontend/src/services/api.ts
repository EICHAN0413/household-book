import axios from 'axios';
import type { HouseholdTransaction, TransactionFormData, Category, UserProfile } from '../types';

const API_BASE_URL = 'http://localhost:8080/api';
const VAPID_PUBLIC_KEY ='BFOrx2hDIoEaHzC97i1AdN5-kQID1I778xLSczFWgpMh8HaZnP7g6DsJt2cR7SngglEusvH9mOO4bsxuTYdznWU'

// Base64変換ユーティリティ
function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

const client = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    headers: {
      'Content-Type': 'application/json',
    },
});


export const notificationApi = {
  // 購読情報をバックエンドに送信
  subscribe: async (subscription: PushSubscription) => {
    await client.post('/notifications/subscribe', subscription);
  },
  // テスト通知を要求
  sendTest: async () => {
    await client.post('/notifications/test');
  },
　// 購読削除
  unsubscribe: async (endpoint: string) => {
    await client.post('/notifications/unsubscribe', { endpoint });
  }
};

// 通知登録ヘルパー
export const registerPushNotification = async () => {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    throw new Error('Push notifications are not supported');
  }

  // Service Workerの登録
  const registration = await navigator.serviceWorker.register('/sw.js');
  
  // 購読の作成
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
  });

  // バックエンドへ送信
  await notificationApi.subscribe(subscription);
};

// 家計簿Api
export const transactionApi = {
	getAll: async () => {
        const response = await client.get<HouseholdTransaction[]>('/transactions');
		return response.data;
	},

	getById: async (id: number) => {
		const response = await client.get<HouseholdTransaction>(`/transactions/${id}`);
		return response.data;
	},

	create: async (data: TransactionFormData) => {
		const response = await client.post<HouseholdTransaction>('/transactions', data);
		return response.data;
	},

	update: async (id: number, data: TransactionFormData) => {
        const response = await client.put<HouseholdTransaction>(`/transactions/${id}`, data);
		return response.data;
	},

	delete: async (id: number) => {
        await client.delete(`/transactions/${id}`);
	},

  import: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    
    // Spring Bootへ送信
    await client.post('/transactions/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
};

// ユーザ認証Api
export const authApi = {
    // ログイン (Spring標準に合わせてフォーム形式で送信)
    login: async (username: string, password: string) => {
      const params = new URLSearchParams();
      params.append('username', username);
      params.append('password', password);
      
      await client.post('/auth/login', params, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });
    },
  
    // ログアウト
    logout: async () => {
      await client.post('/auth/logout');
    },
  
    // 登録
    register: async (username: string, password: string, email: string) => {
        // BackendのUserエンティティに合わせてJSONを送信
        await client.post('/auth/register', { username, password, email });
      },
  
    // 認証チェック
    checkStatus: async () => {
      await client.get('/auth/status');
    },

    // パスワード忘れ
    forgotPassword: async (email: string) => {
        await client.post('/auth/password/forgot', { email });
      },
    
    
    // パスワードリセット
    resetPassword: async (token: string, password: string) => {
        await client.post('/auth/password/reset', { token, password });
      }
  };

  export const userApi = {
    changePassword: async (currentPassword: string, newPassword: string) => {
      await client.patch('/users/password', { currentPassword, newPassword });
    },

    getMe: async () => {
      const response = await client.get<UserProfile>('/users/me');
      return response.data;
    },
  
    changeUsername: async (newUsername: string) => {
      await client.patch('/users/username', { newUsername });
    },
  
    deleteAccount: async () => {
      await client.delete('/users/me');
    },

    uploadAvatar: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      await client.post('/users/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    }
  };

// カテゴリ登録Api
export const categoryApi = {
  getAll: async () => {
    const response = await client.get<Category[]>('/categories');
    return response.data;
  },
  add: async (name: string) => {
    const response = await client.post<Category>('/categories', { name });
    return response.data;
  },
  delete: async (id: number) => {
    await client.delete(`/categories/${id}`);
  }
};