import axios from "axios";

// Change this to your backend IP if testing on a real device
// Example: http://192.168.xx.xx:5000
const API = axios.create({
  baseURL: "http://192.168.29.143:5000/api/auth",
});

export const signup = (email, password) =>
  API.post("/signup", { email, password });

export const login = (email, password) =>
  API.post("/login", { email, password });
