import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:3000', // Ensure this matches your backend port
  withCredentials: true
});

// Make sure this exact line is present at the very bottom!
export default API;