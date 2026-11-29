import { baseApi } from "./baseApi";

export type CourseTranslationsParams = {
  id: string;
  status?: "missing" | "translated" | "all";
  entityType?: "CHAPTER" | "QUESTION" | "WORD";
  search?: string;
  page?: number;
  limit?: number;
};

const translationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCourseTranslations: builder.query({
      query: ({ id, ...params }: CourseTranslationsParams) => ({
        url: `/courses/${id}/translations`,
        method: "GET",
        params,
      }),
      providesTags: ["translations"],
    }),
    // The list keeps its own row state, so it is not refetched here; the
    // course progress is.
    saveCourseTranslations: builder.mutation({
      query: ({
        id,
        items,
      }: {
        id: string;
        items: { key: string; value: string }[];
      }) => ({
        url: `/courses/${id}/translations`,
        method: "PUT",
        body: { items },
      }),
      invalidatesTags: ["courses"],
    }),
    getEntityTranslations: builder.query({
      query: ({
        entityType,
        entityId,
      }: {
        entityType: string;
        entityId: string;
      }) => ({
        url: `/translations/${entityType}/${entityId}`,
        method: "GET",
      }),
      providesTags: ["translations"],
    }),
    saveEntityTranslations: builder.mutation({
      query: ({
        entityType,
        entityId,
        translations,
      }: {
        entityType: string;
        entityId: string;
        translations: { languageCode: string; field: string; value: string }[];
      }) => ({
        url: `/translations/${entityType}/${entityId}`,
        method: "PUT",
        body: { translations },
      }),
      invalidatesTags: ["translations", "courses"],
    }),
  }),
});

export const {
  useGetCourseTranslationsQuery,
  useSaveCourseTranslationsMutation,
  useGetEntityTranslationsQuery,
  useSaveEntityTranslationsMutation,
} = translationsApi;
