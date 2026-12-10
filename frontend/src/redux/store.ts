import { configureStore } from "@reduxjs/toolkit";
import { expensesApi } from "./api/expensesApi";
import { expenseTypesApi } from "./api/expenseTypesApi";
import { userApi } from "./api/usersApi";
import { activeQueriesReducer } from "./slices/ActiveQuerySlice";



export const store = configureStore({
  reducer: {
    activeQueries: activeQueriesReducer,
    [userApi.reducerPath]: userApi.reducer,
    [expensesApi.reducerPath]: expensesApi.reducer,
    [expenseTypesApi.reducerPath]: expenseTypesApi.reducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(userApi.middleware)
      .concat(expensesApi.middleware)
      .concat(expenseTypesApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;