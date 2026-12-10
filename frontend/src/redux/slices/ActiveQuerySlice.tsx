// features/activeQueries/activeQueriesSlice.js
import { createSlice } from '@reduxjs/toolkit';
import type { QueryExpenses } from '../../../../types/expenses';

const activeQueriesSlice = createSlice({
  name: 'activeQueries',
  initialState: {} as Record<string, unknown>,
  reducers: {
    setActiveQuery: (state, action) => {
      const { endpointName, queryArgs } = action.payload;
      state[endpointName] = queryArgs;
    },
    clearActiveQuery: (state, action) => {
      const { endpointName } = action.payload;
      delete state[endpointName];
    },
  },
});

export const { setActiveQuery, clearActiveQuery } = activeQueriesSlice.actions;
export const {reducer:activeQueriesReducer}=activeQueriesSlice ;

export type ActiveQueriesState = Partial<Record<'getExpensesByUser', QueryExpenses>>;