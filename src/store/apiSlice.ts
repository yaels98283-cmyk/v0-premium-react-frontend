import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { RootState } from './index'

const BASE_URL = 'http://localhost:8080'

// Types
export interface Event {
  id: number
  title: string
  description: string
  imageUrl?: string
  maxParticipants: number
  date: string
  time: string
  location: 'LECTURE_HALL' | 'COMPUTER_ROOM' | 'GYM' | 'STUDIO'
  eventType: 'LECTURE' | 'SPORT' | 'WORKSHOP' | 'SHOW'
  creatorId?: number
}

export interface CreateEventPayload {
  title: string
  description: string
  imageUrl?: string
  maxParticipants: number
  date: string
  time: string
  location: 'LECTURE_HALL' | 'COMPUTER_ROOM' | 'GYM' | 'STUDIO'
  eventType: 'LECTURE' | 'SPORT' | 'WORKSHOP' | 'SHOW'
  creatorId: number
}

export interface SeatDTO {
  id: number
  blockName: string
  rowNumber: number
  seatNumber: number
  price: number
  isBooked: boolean
}

export interface UserDTO {
  id: number
  username: string
  role: 'USER' | 'INSTRUCTOR' | 'ADMIN'
  email: string
}

export interface RegistrationDTO {
  registrationId: number
  eventId: number
  eventTitle: string
  eventDate: string
  status: 'CONFIRMED' | 'OFFERED' | 'WAITING' | 'CANCELLED'
}

export interface Interest {
  id: number
  name: string
}

export interface AdminStats {
  totalEvents: number
  totalUsers: number
  mostRequestedEventTitle: string
  maxWaitingListCount: number
}

export interface LoginPayload {
  credentials: {
    email: string
    password: string
  }
}

export interface RegisterPayload {
  username: string
  credentials: {
    email: string
    password: string
  }
  role: 'USER' | 'INSTRUCTOR'
}

// API Slice
export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token
      if (token) {
        headers.set('Authorization', `Bearer ${token}`)
      }
      headers.set('Content-Type', 'application/json')
      return headers
    },
  }),
  tagTypes: ['Events', 'Users', 'Registrations', 'Seats', 'Stats', 'Interests'],
  endpoints: (builder) => ({
    // Auth
    login: builder.mutation<string, LoginPayload>({
      query: (body) => ({
        url: '/api/auth/login',
        method: 'POST',
        body,
        responseHandler: (response) => response.text(),
      }),
    }),
    register: builder.mutation<void, RegisterPayload>({
      query: (body) => ({
        url: '/api/auth/register',
        method: 'POST',
        body,
      }),
    }),

    // Users
    getUserByEmail: builder.query<UserDTO, string>({
      query: (email) => `/api/users/by-email?email=${encodeURIComponent(email)}`,
      providesTags: ['Users'],
    }),
    getAllUsers: builder.query<UserDTO[], void>({
      query: () => '/api/users',
      providesTags: ['Users'],
    }),
    promoteUser: builder.mutation<void, number>({
      query: (userId) => ({
        url: `/api/admin/promote/${userId}`,
        method: 'PUT',
      }),
      invalidatesTags: ['Users'],
    }),

    // Events
    getEvents: builder.query<Event[], void>({
      query: () => '/api/events',
      providesTags: ['Events'],
    }),
    getEventById: builder.query<Event, number>({
      query: (id) => `/api/events/${id}`,
      providesTags: (result, error, id) => [{ type: 'Events', id }],
    }),
    getEventsByCreator: builder.query<Event[], number>({
      query: (userId) => `/api/events/creator/${userId}`,
      providesTags: ['Events'],
    }),
    getSuggestions: builder.query<Event[], number>({
      query: (userId) => `/api/events/suggestions/${userId}`,
      providesTags: ['Events'],
    }),
    createEvent: builder.mutation<Event, CreateEventPayload>({
      query: (body) => ({
        url: '/api/events',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Events'],
    }),
    updateEvent: builder.mutation<Event, { id: number; data: Partial<CreateEventPayload> }>({
      query: ({ id, data }) => ({
        url: `/api/events/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Events'],
    }),
    deleteEvent: builder.mutation<void, number>({
      query: (id) => ({
        url: `/api/events/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Events'],
    }),

    // Seats
    getEventSeats: builder.query<SeatDTO[], number>({
      query: (eventId) => `/api/events/${eventId}/seats`,
      providesTags: (result, error, eventId) => [{ type: 'Seats', id: eventId }],
    }),
    bookSeats: builder.mutation<void, { eventId: number; userId: number; seatIds: number[] }>({
      query: ({ eventId, userId, seatIds }) => ({
        url: `/api/events/${eventId}/book?userId=${userId}`,
        method: 'POST',
        body: seatIds,
      }),
      invalidatesTags: ['Seats', 'Registrations'],
    }),

    // Registrations
    getUserRegistrations: builder.query<RegistrationDTO[], number>({
      query: (userId) => `/api/registrations/user-dto/${userId}`,
      providesTags: ['Registrations'],
    }),
    registerForEvent: builder.mutation<void, { eventId: number; userId: number }>({
      query: ({ eventId, userId }) => ({
        url: `/api/events/${eventId}/register?userId=${userId}`,
        method: 'POST',
      }),
      invalidatesTags: ['Registrations', 'Events'],
    }),
    confirmOffer: builder.mutation<void, { userId: number; eventId: number }>({
      query: ({ userId, eventId }) => ({
        url: `/api/registrations/confirm-offer?userId=${userId}&eventId=${eventId}`,
        method: 'POST',
      }),
      invalidatesTags: ['Registrations'],
    }),
    cancelRegistration: builder.mutation<void, { userId: number; eventId: number }>({
      query: ({ userId, eventId }) => ({
        url: `/api/registrations/unregister?userId=${userId}&eventId=${eventId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Registrations', 'Events'],
    }),

    // Interests
    getInterests: builder.query<Interest[], void>({
      query: () => '/api/interests',
      providesTags: ['Interests'],
    }),
    getEventsByInterest: builder.query<Event[], number>({
      query: (interestId) => `/api/events/by-interest/${interestId}`,
      providesTags: ['Events'],
    }),

    // Admin
    getAdminStats: builder.query<AdminStats, void>({
      query: () => '/api/admin/stats',
      providesTags: ['Stats'],
    }),
  }),
})

export const {
  useLoginMutation,
  useRegisterMutation,
  useGetUserByEmailQuery,
  useLazyGetUserByEmailQuery,
  useGetAllUsersQuery,
  usePromoteUserMutation,
  useGetEventsQuery,
  useGetEventByIdQuery,
  useGetEventsByCreatorQuery,
  useGetSuggestionsQuery,
  useCreateEventMutation,
  useUpdateEventMutation,
  useDeleteEventMutation,
  useGetEventSeatsQuery,
  useBookSeatsMutation,
  useGetUserRegistrationsQuery,
  useRegisterForEventMutation,
  useConfirmOfferMutation,
  useCancelRegistrationMutation,
  useGetInterestsQuery,
  useGetEventsByInterestQuery,
  useGetAdminStatsQuery,
} = apiSlice
