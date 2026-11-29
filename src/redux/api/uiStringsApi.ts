import { baseApi } from "./baseApi";

export type UiStringsParams = {
  search?: string;
  group?: string;
  page?: number;
  limit?: number;
};

const uiStringsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUiStrings: builder.query({
      query: (params?: UiStringsParams) => ({
        url: "/ui-strings",
        method: "GET",
        params,
      }),
      providesTags: ["uiStrings"],
    }),
    createUiString: builder.mutation({
      query: (data) => ({
        url: "/ui-strings",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["uiStrings", "courses"],
    }),
    bulkUiStrings: builder.mutation({
      query: (items) => ({
        url: "/ui-strings/bulk",
        method: "POST",
        body: { items },
      }),
      invalidatesTags: ["uiStrings", "courses"],
    }),
    updateUiString: builder.mutation({
      query: ({ id, data }) => ({
        url: `/ui-strings/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["uiStrings", "translations"],
    }),
    deleteUiString: builder.mutation({
      query: (id: string) => ({
        url: `/ui-strings/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["uiStrings", "translations", "courses"],
    }),
  }),
});

export const {
  useGetUiStringsQuery,
  useCreateUiStringMutation,
  useBulkUiStringsMutation,
  useUpdateUiStringMutation,
  useDeleteUiStringMutation,
} = uiStringsApi;
