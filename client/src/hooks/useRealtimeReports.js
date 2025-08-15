import { useEffect, useContext, useRef } from "react";
import { ReportContext } from "../context/ReportContext";
import { AuthContext } from "../context/AuthContext";

export const useRealtimeReports = (intervalMs = 30000) => {
  const { fetchReports } = useContext(ReportContext);
  const { auth } = useContext(AuthContext);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!auth.isAuthenticated) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // Initial fetch
    fetchReports();

    // Setup polling interval
    intervalRef.current = setInterval(() => {
      fetchReports();
    }, intervalMs);

    // Cleanup
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [fetchReports, auth.isAuthenticated, intervalMs]);

  // Manual refresh function
  const refreshNow = () => {
    if (auth.isAuthenticated) {
      fetchReports();
    }
  };

  return { refreshNow };
};
