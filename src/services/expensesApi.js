import api from "./api";

export const listExpenses = ({ skip = 0, limit = 50 } = {}) =>
  api.get(`/expenses?skip=${skip}&limit=${limit}`).then((response) => response.data);

export const createExpense = (expense) =>
  api.post("/expenses", expense).then((response) => response.data);
