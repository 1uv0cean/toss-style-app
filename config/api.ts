export const API_CONFIG = {
  BASE_URL: "https://jfhwadsrsg.execute-api.ap-northeast-2.amazonaws.com/prod",
  CLOUDFRONT_URL: "d1qdf42mhhrfik.cloudfront.net", 
  TIMEOUT: 10000,
};

export const API_ENDPOINTS = {
  // Auth
  REGISTER: "/auth/register",
  LOGIN: "/auth/login",
  REFRESH: "/auth/refresh",
  VERIFY_EMAIL: "/auth/verify",
  RESEND_CODE: "/auth/resend",

  // Questions
  QUESTIONS: "/questions",
  QUESTION_BY_ID: (id: string) => `/questions/${id}`,

  // Voting
  VOTE: (questionId: string) => `/questions/${questionId}/vote`,

  // User
  PROFILE: "/users/profile",
  TRANSACTIONS: "/users/transactions", 
  WITHDRAW: "/users/withdraw",

  // Images
  UPLOAD_IMAGE: "/images/upload",
};
