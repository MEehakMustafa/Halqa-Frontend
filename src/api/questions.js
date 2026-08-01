import client from "./client";

export async function getTodayQuestion(halaqaId) {
  const { data } = await client.get(`/halaqas/${halaqaId}/questions/today`);
  return data;
}

export async function createQuestion(halaqaId, text, options) {
  const { data } = await client.post(`/halaqas/${halaqaId}/questions`, { text, options });
  return data;
}

export async function answerQuestion(questionId, { answer, reflection, selected_option }) {
  const { data } = await client.post(`/questions/${questionId}/answer`, {
    answer,
    reflection,
    selected_option,
  });
  return data;
}

export async function getQuestionHistory(halaqaId, page = 1, limit = 10) {
  const { data } = await client.get(`/halaqas/${halaqaId}/questions/history`, {
    params: { page, limit },
  });
  return data;
}
