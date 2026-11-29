import { baseApi } from "./baseApi";

export type GetSubscriptionsParams = {
  status?: string;
  plan?: string;
  store?: string;
  search?: string;
  page?: number;
  limit?: number;
};

const subscriptionsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSubscriptions: builder.query({
      query: (params?: GetSubscriptionsParams) => ({
        url: "/subscriptions",
        method: "GET",
        params,
      }),
      providesTags: ["subscriptions"],
    }),
    getSubscriptionStats: builder.query({
      query: () => ({
        url: "/subscriptions/stats",
        method: "GET",
      }),
      providesTags: ["subscriptions"],
    }),
  }),
});

export const { useGetSubscriptionsQuery, useGetSubscriptionStatsQuery } =
  subscriptionsApi;
