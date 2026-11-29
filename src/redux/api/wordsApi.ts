import { baseApi } from "./baseApi";

export type GetWordsParams = {
  targetLanguageId?: string;
  levelId?: string;
  search?: string;
  page?: number;
  limit?: number;
};

const wordsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getWords: builder.query({
      query: (params?: GetWordsParams) => ({
        url: "/words",
        method: "GET",
        params,
      }),
      providesTags: ["words"],
    }),
    createWord: builder.mutation({
      query: (data) => ({
        url: "/words",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["words"],
    }),
    updateWord: builder.mutation({
      query: ({ id, data }) => ({
        url: `/words/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["words"],
    }),
    deleteWord: builder.mutation({
      query: (id) => ({
        url: `/words/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["words"],
    }),
  }),
});

export const {
  useGetWordsQuery,
  useCreateWordMutation,
  useUpdateWordMutation,
  useDeleteWordMutation,
} = wordsApi;
