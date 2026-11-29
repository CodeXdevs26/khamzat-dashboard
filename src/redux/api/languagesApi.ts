import { baseApi } from "./baseApi";

type GetLanguagesParams = {
  isTarget?: boolean;
  isBase?: boolean;
};

const languagesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getLanguages: builder.query({
      query: (params?: GetLanguagesParams) => ({
        url: "/languages",
        method: "GET",
        params,
      }),
      providesTags: ["languages"],
    }),
    createLanguage: builder.mutation({
      query: (data) => ({
        url: "/languages",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["languages"],
    }),
    updateLanguage: builder.mutation({
      query: ({ id, data }) => ({
        url: `/languages/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["languages", "courses"],
    }),
    deleteLanguage: builder.mutation({
      query: (id: string) => ({
        url: `/languages/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["languages"],
    }),
  }),
});

export const {
  useGetLanguagesQuery,
  useCreateLanguageMutation,
  useUpdateLanguageMutation,
  useDeleteLanguageMutation,
} = languagesApi;
