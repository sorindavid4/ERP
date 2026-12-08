import { apiSlice } from "../../api/apiSlice";

export const adminsApi = apiSlice.injectEndpoints({
  endpoints: builder => ({
    getAdmins: builder.query<{ email: string; role: string }[], void>({
      query: () => "admins",
    }),
    inviteAdmin: builder.mutation<{ message: string }, { email: string }>({
      query: body => ({ url: "admins/invitations", method: "POST", body }),
    }),
    acceptAdminInvitation: builder.mutation<{ message: string }, { email: string; token: string; password: string }>({
      query: body => ({ url: "admins/invitations/accept", method: "POST", body }),
    }),
  }),
});

export const { useGetAdminsQuery, useInviteAdminMutation, useAcceptAdminInvitationMutation } = adminsApi;
