import { createContext, useContext, useEffect, useState } from "react";
import { loginApi, logoutApi, meApi, signupApi } from "../api/auth.api";
import { log } from "../utils/logger";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [org, setOrg] = useState(null);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    meApi()
      .then((d) => {
        log("AUTH", "Session restored", d.org.email);
        setOrg(d.org);
      })
      .catch(() => log("AUTH", "No active session (401 on /auth/me is normal when logged out)"))
      .finally(() => setLoading(false));
  }, []);

  const login = async (creds) => {
    const data = await loginApi(creds);
    log("AUTH", "Logged in", data.org.email);
    setOrg(data.org);
  };

  const signup = async (formData) => {
    const data = await signupApi(formData);
    log("AUTH", "Signed up", data.org.email);
    setOrg(data.org);
  };

  const logout = async () => {
    await logoutApi();
    log("AUTH", "Logged out");
    setOrg(null);
  };

  return (
    <AuthContext.Provider value={{ org, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);