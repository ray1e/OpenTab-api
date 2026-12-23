import {createApi, fetchBaseQuery}  from "@reduxjs/toolkit/query/react"

export const openTabApi = createApi({
    reducerPath: "openTabApi",
    baseQuery: fetchBaseQuery({
        baseUrl: "http://localhost:5000/api/v1/"
    }),
    endpoints: (build) => ({
        getAllDebtors: build.query({
            query: () => ({url: "debtors"})
        }),
        getDebtorTabs: build.query({
            query: (debtorId) => ({url: `debtors/${debtorId}/tabs`})
        }),
        getOneDebtor: build.query({
            query: (debtorId) => ({url: `debtors/${debtorId}/debt-profile`})
        })
    })
})

export const {useGetAllDebtorsQuery, useGetOneDebtorQuery, useGetDebtorTabsQuery} = openTabApi;