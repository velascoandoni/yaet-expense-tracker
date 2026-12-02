import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { baseURL } from "../../CONSTS";
import type { Expense, CreateExpense, ExpenseWithRelations, QueryExpenses } from "../../../../types/expenses"
import { useDispatch } from 'react-redux';
import { ActiveQueriesState, clearActiveQuery, setActiveQuery } from '../slices/ActiveQuerySlice';
import type { User } from '../../../../types/users';
import { useAppDispatch } from '../hooks';

export const expensesApi = createApi({
  reducerPath: 'expensesApi',
  baseQuery: fetchBaseQuery({ baseUrl: `${baseURL}/expenses` }),
  tagTypes: ['Expense'], // Optional: for cache invalidation
  endpoints: (build) => ({
    getExpensesByUser: build.query<Expense[], QueryExpenses>({
      query: (query) => ({
        url: ``,
        method: "GET",
        params: query
      }),
      providesTags: ['Expense'],
      onQueryStarted: async (queryArgs, { dispatch, queryFulfilled }) => {
        // Store this as the active query
        dispatch(setActiveQuery({
          endpointName: 'getExpensesByUser',
          queryArgs
        }));

        try {
          await queryFulfilled;
        } catch (error) {
          if(error instanceof Error) console.error(error.message)
          // Optional: Clear the active query on error if desired
          dispatch(clearActiveQuery({ endpointName: 'getExpensesByUser' }));
        }
      },

    }),
    createExpense: build.mutation<Expense, CreateExpense>({
      query: (data) => ({
        url: "",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ['Expense'],

    }),
    mergeExpenses: build.mutation<Expense, CreateExpense>({
      query: (data) => ({
        url: "/merge",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ['Expense'],

    }),
    updateExpense: build.mutation<Expense & {error:string}, Expense>({
      query: (data) => ({
        url: "",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ['Expense'],
      onQueryStarted: async (updatedExpense, { dispatch, queryFulfilled, getState }) => {
        try {
          // Wait for the API call to complete first
          const { data: serverUpdatedExpense } = await queryFulfilled;

          // Now update the cache with the server response
          const state = getState() as unknown as {
            activeQueries: ActiveQueriesState ;
          };
          const queries = state.activeQueries.getExpensesByUser;

          if (queries) {
            const patchResult = dispatch(
              expensesApi.util.updateQueryData(
                'getExpensesByUser',
                queries,
                (draft) => {
                  const index = draft.findIndex(exp => {
                    return exp.expense_id == serverUpdatedExpense.expense_id
                  });
                  if (index !== -1) {
                    draft[index] = serverUpdatedExpense;
                  }
                }
              )
            );
            if (!patchResult) {
              console.log('❌ updateQueryData returned undefined - no cache entry found');
            }
          }
        } catch (error) {
          // API call failed - no update to cache
          console.error('Failed to update expense:', error);
        }
      },

    }),
    createExpenses: build.mutation<(Expense & {error:string})[], CreateExpense[]>({
      query: (data) => ({
        url: "collection",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ['Expense'],

    }),
    splitExpense: build.mutation<{ newExpenses: Expense[], splitExpense: Expense }, { newExpenses: CreateExpense[], expenseToSplit: Expense }>({
      query: (data) => ({
        url: "split",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ['Expense'],

    }),
    deleteExpense: build.mutation<boolean, Expense>({
      query: (data) => ({
        url: `${data.expense_id}`,
        method: "DELETE",
        body: data,
      }),
      invalidatesTags: ['Expense'],

    }),
    getExpense: build.query<ExpenseWithRelations | undefined, Expense>({
      query: (data) => ({
        url: `${data.expense_id}`,
        method: "GET",
      })


    }),
  }),
});

// Export hooks for usage in components
export const {
  useGetExpenseQuery,
  useLazyGetExpenseQuery,
  useLazyGetExpensesByUserQuery,
  useCreateExpenseMutation,
  useDeleteExpenseMutation,
  useGetExpensesByUserQuery,
  useCreateExpensesMutation,
  useUpdateExpenseMutation,
  useSplitExpenseMutation,
  useMergeExpensesMutation 
} = expensesApi;



export const useExpenseUpdater = () => {
  const [updateExpenseApi] = useUpdateExpenseMutation();
  const dispatch = useAppDispatch();

  const updateExpense = async ({ updatedExpense, query, user }:{updatedExpense:Expense,query:QueryExpenses,user:User}) => {
    // Update cache
    dispatch(
      expensesApi.util.updateQueryData(
        'getExpensesByUser',
        { ...query, user_id: user?.user_id },
        (draft) => {
          const index = draft.findIndex(exp => exp.expense_id === updatedExpense.expense_id);
          if (index !== -1) {
            Object.assign(draft[index], updatedExpense);
          }
        }
      )
    );

    // API call
    return updateExpenseApi(updatedExpense);
  };

  return updateExpense;
};