/**
 * 真实后端接入点
 * 目前所有 api 模块直接读取 src/mock，接入后端时把各模块的实现替换为
 * `request<T>('/customers', {...})` 即可，页面无需改动。
 */

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });

  if (!response.ok) {
    throw new ApiError(`请求失败 (${response.status})`, response.status);
  }

  return (await response.json()) as T;
}
