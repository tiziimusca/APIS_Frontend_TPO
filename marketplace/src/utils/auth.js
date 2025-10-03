/**
 * Save authentication token to localStorage
 * @param {string} token - JWT access token
 */
export const saveToken = (token) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("accessToken", token)
  }
}

/**
 * Get authentication token from localStorage
 * @returns {string|null} JWT access token or null
 */
export const getToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("accessToken")
  }
  return null
}

/**
 * Remove authentication token from localStorage
 */
export const removeToken = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("accessToken")
    localStorage.removeItem("user")
  }
}

/**
 * Save user data to localStorage
 * @param {Object} user - User object
 */
export const saveUser = (user) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("user", JSON.stringify(user))
  }
}

/**
 * Get user data from localStorage
 * @returns {Object|null} User object or null
 */
export const getUser = () => {
  if (typeof window !== "undefined") {
    const user = localStorage.getItem("user")
    return user ? JSON.parse(user) : null
  }
  return null
}

/**
 * Check if user is authenticated
 * @returns {boolean} True if user has valid token
 */
export const isAuthenticated = () => {
  return !!getToken()
}
