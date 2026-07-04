import client from "./client";

export async function getFeed(page = 1, limit = 20) {
  const { data } = await client.get("/me/feed", { params: { page, limit } });
  return data;
}

export async function getPost(id) {
  const { data } = await client.get(`/posts/${id}`);
  return data;
}

export async function createComment(postId, content) {
  const { data } = await client.post(`/posts/${postId}/comments`, { content });
  return data;
}
