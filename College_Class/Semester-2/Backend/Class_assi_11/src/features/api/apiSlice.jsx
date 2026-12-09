// features/api/apiSlice.js
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://jsonplaceholder.typicode.com"
  }),
  tagTypes: ["Users"],
  endpoints: (builder) => ({

    // ✅ API CALL #2 → LIST
    getUsers: builder.query({
      query: () => "/users",
      providesTags: ["Users"]
    }),

    // ✅ API CALL #1 → SINGLE ITEM
    getUserById: builder.query({
      query: (id) => `/users/${id}`
    })

  })
});

export const {
  useGetUsersQuery,
  useGetUserByIdQuery
} = apiSlice;