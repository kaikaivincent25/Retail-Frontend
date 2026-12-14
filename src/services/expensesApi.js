import api from "./api";
import { normalizeListPage } from "./listPage";

export const listExpenses = ({ skip = 0, limit = 50 } = {}) =>
  api.get(`/expenses?skip=${skip}&limit=${limit}`).then((response) =>
    normalizeListPage(response.data, { skip, limit })
  );

export const createExpense = (expense) =>
  api.post("/expenses", expense).then((response) => response.data);
