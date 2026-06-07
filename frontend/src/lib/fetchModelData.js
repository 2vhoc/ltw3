import { API_URL } from "../config";

async function fetchModel(url) {
  try {
    const response = await fetch(API_URL + url, {
      credentials: "include"
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Fetch error:", error);
    throw error;
  }
}

export default fetchModel;
