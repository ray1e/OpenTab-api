import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const openTabApi = createApi({
  reducerPath: "openTabApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "http://localhost:5000/api/v1/",
  }),
  tagTypes: ["Debtor", "Tab"],
  endpoints: (build) => ({
    getAllDebtors: build.query({
      query: () => ({ url: "debtors" }),
      transformResponse: (response, meta, arg) => response?.data ?? [],
      providesTags: (result, error, arg) =>
        result ? [{ type: "Debtor", id: "LIST" }] : [{ type: "Debtor" }],
    }),

    getDebtorTabs: build.query({
      query: (debtorId) => ({ url: `debtors/${debtorId}/tabs` }),
      transformResponse: (response, meta, arg) =>
        response?.data ?? { tabs: [] },
      providesTags: (result, error, arg) =>
        result
          ? [
              ...result.tabs.map((tab) => ({
                type: "Tab",
                id: tab.id,
              })),
              { type: "Tab" },
            ]
          : [{ type: "Tab" }],
    }),

    getOneDebtor: build.query({
      query: (debtorId) => ({ url: `debtors/${debtorId}/debt-profile` }),
      transformResponse: (response, error, arg) =>
        response?.data ?? { debtor: [] },
      providesTags: (result, error, arg) =>
        result
          ? [{ type: "Debtor", id: result.debtor.id }]
          : [{ type: "Debtor" }],
    }),

    addDebtor: build.mutation({
      query: (data) => ({
        url: "debtors/",
        method: "POST",
        body: data,
      }),
      transformResponse: (response, error, arg) =>
        response?.data ?? { debtor: {} },
      invalidatesTags: [{ type: "Debtor", id: "LIST" }, { type: "Tab" }],
    }),

    addDebt: build.mutation({
      query: (debtData) => ({
        url: "tabs/",
        method: "POST",
        body: debtData,
      }),
      transformResponse: (response, error, args) => response.data,
      invalidatesTags: [{ type: "Debtor" }, { type: "Tab" }],
    }),

    updateItem: build.mutation({
      query: ({ tabId, itemId, itemData }) => ({
        url: `tabs/${tabId}/items/${itemId}`,
        method: "PATCH",
        body: itemData,
      }),
      transformResponse: (response, error, args) => response.data,
      invalidatesTags: [{ type: "Debtor" }, { type: "Tab" }],
    }),

    payItems: build.mutation({
      query: ({ tabId, itemData }) => ({
        url: `tabs/${tabId}/items/pay`,
        method: "POST",
        body: itemData,
      }),
      transformResponse: (response, error, args) => response.data,
      invalidatesTags: [{ type: "Debtor" }, { type: "Tab" }],
    }),

    unPayItems: build.mutation({
      query: ({ tabId, itemData }) => ({
        url: `tabs/${tabId}/items/un-pay`,
        method: "POST",
        body: itemData,
      }),
      transformResponse: (response, error, args) => response.data,
      invalidatesTags: [{ type: "Debtor" }, { type: "Tab" }],
    }),

    deleteItem: build.mutation({
      query: ({ tabId, itemId }) => ({
        url: `tabs/${tabId}/items/${itemId}`,
        method: "DELETE",
      }),
      transformResponse: (response, error, args) => response.data,
      invalidatesTags: [{ type: "Debtor" }, { type: "Tab" }],
    }),
  }),
});

export const {
  useGetAllDebtorsQuery,
  useGetOneDebtorQuery,
  useGetDebtorTabsQuery,
  useAddDebtorMutation,
  useAddDebtMutation,
  useUpdateItemMutation,
  usePayItemsMutation,
  useUnPayItemsMutation,
  useDeleteItemMutation,
} = openTabApi;
