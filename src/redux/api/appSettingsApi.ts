import { baseApi } from "./baseApi";

const appSettingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAppSettings: builder.query({
      query: () => ({
        url: "/app-settings",
        method: "GET",
      }),
      providesTags: ["appSettings"],
    }),
    updateAppSettings: builder.mutation({
      query: (data) => ({
        url: "/app-settings",
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["appSettings"],
    }),
  }),
});

export const { useGetAppSettingsQuery, useUpdateAppSettingsMutation } =
  appSettingsApi;
