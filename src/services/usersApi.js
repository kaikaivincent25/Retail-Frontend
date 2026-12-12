import api from "./api";

export const listUsers = ({ skip = 0, limit = 50 } = {}) =>
  api.get(`/users?skip=${skip}&limit=${limit}`).then((r) => r.data);

export async function listAllUsers() {
  const users = [];
  let skip = 0;
  let hasMore = true;

  while (hasMore) {
    const page = await listUsers({ skip, limit: 200 });
    users.push(...page.items);
    hasMore = page.has_more;
    skip += page.limit;
  }

  return users;
}

export const createUser = (data) => api.post("/users", data).then((r) => r.data);
export const updateUser = (id, data) => api.patch(`/users/${id}`, data).then((r) => r.data);