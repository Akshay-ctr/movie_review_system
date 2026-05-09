import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8000",
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
        localStorage.removeItem("username");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default API;

// Auth
export const signup = (username: string, password: string) =>
  API.post("/auth/signup", { username, password });

export const login = (username: string, password: string) =>
  API.post("/auth/login", { username, password });

// Movies
export const getMovies = () => API.get("/movies/");

// Reviews
export const getReviews = () => API.get("/reviews/");
export const getReviewsByMovie = (movie_name: string) =>
  API.get(`/reviews/movie/${movie_name}`);
export const createReview = (movie_name: string, review_text: string) =>
  API.post("/reviews/", { movie_name, review_text });
export const updateReview = (review_id: number, review_text: string) =>
  API.put(`/reviews/${review_id}`, { review_text });
export const deleteReview = (review_id: number) =>
  API.delete(`/reviews/${review_id}`);

// Chatbot
export const askChatbot = (question: string) =>
  API.post("/chatbot/", { question });

// TMDB Movie Search
export const searchMovies = async (query: string) => {
  const TMDB_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;
  const res = await fetch(
    `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_KEY}&query=${encodeURIComponent(query)}&page=1`
  );
  const data = await res.json();
  return data.results || [];
};