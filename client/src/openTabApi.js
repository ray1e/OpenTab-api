import {createApi, fetchBaseQuery}  from "@reduxjs/toolkit/query/react"

export const openTabApi = createApi({
    reducerPath: "openTabApi",
    baseQuery: fetchBaseQuery({
        baseUrl: "http://localhost:5000/api/v1/"
    }),
    endpoints: (build) => ({
        getAllDebtors: build.query({
            query: () => ({url: "debtors"})
        })
    })
})

export const {useGetAllDebtorsQuery} = openTabApi;