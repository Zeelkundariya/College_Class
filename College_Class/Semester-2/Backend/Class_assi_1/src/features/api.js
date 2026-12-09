import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://jsonplaceholder.typicode.com/",
  }),
  endpoints: (builder) => ({
    
   
    getPosts: builder.query({
      query: () => "posts",
    }),

   
    getPostById: builder.query({
      query: (id) => `posts/${id}`,
    }),

  }),
});

export const {
  useGetPostsQuery,
  useGetPostByIdQuery,
} = api;