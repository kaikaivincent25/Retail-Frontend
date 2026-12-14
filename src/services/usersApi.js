import api from "./api";
import { normalizeListPage } from "./listPage";

export const listUsers = ({ skip = 0, limit = 50 } = {}) =>
  api.get(`/users?skip=${skip}&limit=${limit}`).then((r) =>
    normalizeListPage(r.data, { skip, limit })
  );

export async function listAllUsers() {
  const page = await listUsers({ skip: 0, limit: 200 });
  return page.items;
}

export const createUser = (data) => api.post("/users", data).then((r) => r.data);
export const updateUser = (id, data) => api.patch(`/users/${id}`, data).then((r) => r.data);