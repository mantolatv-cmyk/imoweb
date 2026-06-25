// =============================================================================
// ImoWeb — Cliente HTTP tipado para comunicação com a API SaaS
// =============================================================================

import type { ApiResponse, LoginResponse, Lead, Property, Reminder, AIQualificationResult } from './types';
import { storageManager } from './storage';

/** URL base da API — configurável via variável de ambiente no build */
const API_BASE_URL = (import.meta as any).env.VITE_API_URL || 'http://localhost:3001';

/**
 * Cliente HTTP tipado para a API SaaS do ImoWeb.
 * Adiciona automaticamente o token JWT em todas as requisições autenticadas.
 */
class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  // ─── Helpers ──────────────────────────────────────────────────────────

  private async getAuthHeaders(): Promise<HeadersInit> {
    const token = await storageManager.getToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  private async request<T>(
    method: string,
    path: string,
    body?: unknown,
  ): Promise<ApiResponse<T>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });

      const data: ApiResponse<T> = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || `Erro ${response.status}`,
        };
      }

      return data;
    } catch (error) {
      console.error(`[ImoWeb API] Erro em ${method} ${path}:`, error);
      return {
        success: false,
        error: 'Erro de conexão com o servidor',
      };
    }
  }

  // ─── Auth ─────────────────────────────────────────────────────────────

  async login(email: string, password: string): Promise<ApiResponse<LoginResponse>> {
    return this.request<LoginResponse>('POST', '/auth/login', { email, password });
  }

  async register(data: {
    email: string;
    password: string;
    name: string;
    role?: string;
  }): Promise<ApiResponse<LoginResponse>> {
    return this.request<LoginResponse>('POST', '/auth/register', data);
  }

  async validateToken(): Promise<ApiResponse<{ valid: boolean }>> {
    return this.request<{ valid: boolean }>('GET', '/auth/validate');
  }

  // ─── Leads ────────────────────────────────────────────────────────────

  async getLeads(): Promise<ApiResponse<Lead[]>> {
    return this.request<Lead[]>('GET', '/leads');
  }

  async createLead(data: Partial<Lead>): Promise<ApiResponse<Lead>> {
    return this.request<Lead>('POST', '/leads', data);
  }

  async updateLead(id: string, data: Partial<Lead>): Promise<ApiResponse<Lead>> {
    return this.request<Lead>('PUT', `/leads/${id}`, data);
  }

  async updateLeadStage(id: string, stage: string): Promise<ApiResponse<Lead>> {
    return this.request<Lead>('PATCH', `/leads/${id}/stage`, { currentStage: stage });
  }

  async deleteLead(id: string): Promise<ApiResponse<void>> {
    return this.request<void>('DELETE', `/leads/${id}`);
  }

  // ─── Properties ───────────────────────────────────────────────────────

  async getProperties(): Promise<ApiResponse<Property[]>> {
    return this.request<Property[]>('GET', '/properties');
  }

  async createProperty(data: Partial<Property>): Promise<ApiResponse<Property>> {
    return this.request<Property>('POST', '/properties', data);
  }

  async updateProperty(id: string, data: Partial<Property>): Promise<ApiResponse<Property>> {
    return this.request<Property>('PUT', `/properties/${id}`, data);
  }

  async deleteProperty(id: string): Promise<ApiResponse<void>> {
    return this.request<void>('DELETE', `/properties/${id}`);
  }

  // ─── Reminders ────────────────────────────────────────────────────────

  async getReminders(): Promise<ApiResponse<Reminder[]>> {
    return this.request<Reminder[]>('GET', '/reminders');
  }

  async createReminder(data: Partial<Reminder>): Promise<ApiResponse<Reminder>> {
    return this.request<Reminder>('POST', '/reminders', data);
  }

  async deleteReminder(id: string): Promise<ApiResponse<void>> {
    return this.request<void>('DELETE', `/reminders/${id}`);
  }

  // ─── AI Qualification ────────────────────────────────────────────────

  async qualifyLead(leadId: string, messages: string[]): Promise<ApiResponse<AIQualificationResult>> {
    return this.request<AIQualificationResult>('POST', '/ai/qualify', {
      leadId,
      messages,
    });
  }
}

/** Singleton do cliente API */
export const apiClient = new ApiClient(API_BASE_URL);
