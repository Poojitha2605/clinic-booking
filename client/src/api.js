const API = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export async function api(path, { method = "GET", body } = {}) {
  const user = JSON.parse(localStorage.getItem("user"));
  const res = await fetch(API + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(user && { Authorization: `Bearer ${user.token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}