import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { useInterval } from "usehooks-ts";
import { useLogout } from "../customHooks/useLogout";

export const useAuth = () => {
  const authToken = useSelector((state) => state.user?.authToken);
  const resetAll = useLogout()
  const [isAuthorized, setIsAuthorized] = useState(null);

  const verifyAuth = async () => {
    try {
      const res = await fetch("http://localhost:8080/auth", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
      });

      if (res.ok) {
        console.log("Access granted");
        setIsAuthorized(true);
      } 
      else {
        if (res.status === 403) {
          resetAll();
        }
        console.error("Access denied:", await res.text());
        setIsAuthorized(false);
        
      }
    } catch (err) {
      console.error("Verification failed:", err);
      setIsAuthorized(false);
    }
  };

  // Initial check on mount
  useEffect(() => {
    verifyAuth();
  }, [authToken]);

  // Re-check every 15 minutes if authorized
  useInterval(() => {
    verifyAuth();
  }, isAuthorized ? 1000 * 60 * 1 : null);

  return isAuthorized;
};
