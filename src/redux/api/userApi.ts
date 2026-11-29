import { baseApi } from "./baseApi";

type GetUsersParams = {
  page: number;
  limit: number;
};

type ChangeAccountStatusPayload = {
  userId: string;
  status: "ACTIVE" | "BLOCKED";
};

const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query({
      query: ({ page, limit }: GetUsersParams) => ({
        url: "/auths",
        method: "GET",
        params: { page, limit },
      }),
      providesTags: ["user"],
    }),
    getUser: builder.query({
      query: (id: string) => ({
        url: `/auths/${id}`,
        method: "GET",
      }),
      providesTags: ["user"],
    }),
    updateTester: builder.mutation({
      query: ({ userId, isTester }: { userId: string; isTester: boolean }) => ({
        url: `/auths/${userId}/tester`,
        method: "PATCH",
        body: { isTester },
      }),
      invalidatesTags: ["user"],
    }),
    changeAccountStatus: builder.mutation({
      query: ({ userId, status }: ChangeAccountStatusPayload) => ({
        url: `/auths/change-account-status/${userId}`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["user"],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserQuery,
  useUpdateTesterMutation,
  useChangeAccountStatusMutation,
} = userApi;
