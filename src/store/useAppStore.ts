import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  EnterpriseApplication,
  ReviewRecord,
  OpenCapability,
  AccessTicket,
  SandboxEnv,
  AcceptanceApplication,
  BillingRecord,
  QuotaInfo,
  ServiceRating,
  TicketMessage,
} from '@/types';
import {
  mockApplication,
  mockReviewRecords,
  mockCapabilities,
  mockTickets,
  mockSandboxEnvs,
  mockAcceptanceApps,
  mockBillings,
  mockQuotas,
  mockRatings,
} from '@/data/mockData';

interface AppState {
  application: EnterpriseApplication | null;
  reviewRecords: ReviewRecord[];
  capabilities: OpenCapability[];
  tickets: AccessTicket[];
  activeTicket: AccessTicket | null;
  sandboxEnvs: SandboxEnv[];
  acceptanceApps: AcceptanceApplication[];
  billings: BillingRecord[];
  quotas: QuotaInfo[];
  ratings: ServiceRating[];

  setApplication: (app: Partial<EnterpriseApplication>) => void;
  submitApplication: () => void;
  createTicket: (ticket: Partial<AccessTicket>) => void;
  updateTicket: (id: string, updates: Partial<AccessTicket>) => void;
  setActiveTicket: (ticket: AccessTicket | null) => void;
  addTicketMessage: (
    ticketId: string,
    message: Omit<TicketMessage, 'id' | 'ticketId' | 'sendTime' | 'isRead'>
  ) => void;
  submitSandboxResult: (envId: string, data: Partial<SandboxEnv>) => void;
  submitAcceptance: (app: Partial<AcceptanceApplication>) => void;
  addRating: (rating: Partial<ServiceRating>) => void;
  applyForCapability: (capabilityId: string) => void;
  updateCapabilityStatus: (
    id: string,
    status: OpenCapability['status']
  ) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      application: mockApplication,
      reviewRecords: mockReviewRecords,
      capabilities: mockCapabilities,
      tickets: mockTickets,
      activeTicket: null,
      sandboxEnvs: mockSandboxEnvs,
      acceptanceApps: mockAcceptanceApps,
      billings: mockBillings,
      quotas: mockQuotas,
      ratings: mockRatings,

      setApplication: (app) =>
        set((state) => ({
          application: state.application
            ? { ...state.application, ...app }
            : (app as EnterpriseApplication),
        })),

      submitApplication: () =>
        set((state) => ({
          application: state.application
            ? {
                ...state.application,
                status: 'submitted',
                submitTime: new Date().toISOString(),
              }
            : state.application,
        })),

      createTicket: (ticket) =>
        set((state) => {
          const newTicket: AccessTicket = {
            id: `ticket-${Date.now()}`,
            capabilityId: ticket.capabilityId || '',
            capabilityName: ticket.capabilityName || '',
            title: ticket.title || '',
            requirement: ticket.requirement || '',
            attachments: ticket.attachments || [],
            status: 'open',
            creator: ticket.creator || '当前用户',
            createTime: new Date().toISOString(),
            updateTime: new Date().toISOString(),
            messages: [],
            ...ticket,
          };
          return { tickets: [newTicket, ...state.tickets] };
        }),

      updateTicket: (id, updates) =>
        set((state) => ({
          tickets: state.tickets.map((t) =>
            t.id === id
              ? { ...t, ...updates, updateTime: new Date().toISOString() }
              : t
          ),
          activeTicket:
            state.activeTicket?.id === id
              ? {
                  ...state.activeTicket,
                  ...updates,
                  updateTime: new Date().toISOString(),
                }
              : state.activeTicket,
        })),

      setActiveTicket: (ticket) => set({ activeTicket: ticket }),

      addTicketMessage: (ticketId, message) =>
        set((state) => {
          const newMessage: TicketMessage = {
            ...message,
            id: `msg-${Date.now()}`,
            ticketId,
            sendTime: new Date().toISOString(),
            isRead: false,
          };
          return {
            tickets: state.tickets.map((t) =>
              t.id === ticketId
                ? {
                    ...t,
                    messages: [...t.messages, newMessage],
                    updateTime: new Date().toISOString(),
                  }
                : t
            ),
            activeTicket:
              state.activeTicket?.id === ticketId
                ? {
                    ...state.activeTicket,
                    messages: [...state.activeTicket.messages, newMessage],
                    updateTime: new Date().toISOString(),
                  }
                : state.activeTicket,
          };
        }),

      submitSandboxResult: (envId, data) =>
        set((state) => ({
          sandboxEnvs: state.sandboxEnvs.map((env) =>
            env.capabilityId === envId || (env as { id?: string }).id === envId
              ? { ...env, ...data }
              : env
          ),
        })),

      submitAcceptance: (app) =>
        set((state) => {
          if (app.id) {
            return {
              acceptanceApps: state.acceptanceApps.map((a) =>
                a.id === app.id
                  ? { ...a, ...app, status: 'submitted' as const }
                  : a
              ),
            };
          }
          const newApp: AcceptanceApplication = {
            id: `accept-${Date.now()}`,
            capabilityId: app.capabilityId || '',
            capabilityName: app.capabilityName || '',
            status: 'submitted',
            criteria: app.criteria || [],
            materials: app.materials || [],
            launchPlan: app.launchPlan || '',
            rollbackPlan: app.rollbackPlan || '',
            applyTime: new Date().toISOString(),
          };
          return { acceptanceApps: [...state.acceptanceApps, newApp] };
        }),

      addRating: (rating) =>
        set((state) => {
          const newRating: ServiceRating = {
            id: `rating-${Date.now()}`,
            ticketId: rating.ticketId || '',
            responseSpeed: rating.responseSpeed || 0,
            professionalism: rating.professionalism || 0,
            effectiveness: rating.effectiveness || 0,
            overall: rating.overall || 0,
            tags: rating.tags || [],
            comment: rating.comment || '',
            createTime: new Date().toISOString(),
          };
          return { ratings: [newRating, ...state.ratings] };
        }),

      applyForCapability: (capabilityId) =>
        set((state) => ({
          capabilities: state.capabilities.map((cap) =>
            cap.id === capabilityId
              ? { ...cap, status: 'applying', applyCount: cap.applyCount + 1 }
              : cap
          ),
        })),

      updateCapabilityStatus: (id, status) =>
        set((state) => ({
          capabilities: state.capabilities.map((cap) =>
            cap.id === id ? { ...cap, status } : cap
          ),
        })),
    }),
    {
      name: 'partner-portal-store',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
