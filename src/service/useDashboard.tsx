import axios from "axios";
import { useState, useEffect } from "react";

export function useDashboard() {
    const [dashboardData, setDashboardData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<any>(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const response = await axios.get("/dashboard/overview");
                console.log("this is response:", response)
                setDashboardData(response.data);
            } catch (error) {
                setError(error);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);


    //project cost
    useEffect(() => {
        const fetchProjectCost = async () => {
            try {
                const response = await axios.get("/dashboard/project-costs");
                console.log("this is response:", response)
                setDashboardData(response.data);
            } catch (error) {
                setError(error);
            } finally {
                setLoading(false);
            }
        };
        fetchProjectCost();
    }, []);

    //employee-productivity
    useEffect(() => {
        const fetchEmployeeProductivity = async () => {
            try {
                const response = await axios.get("/dashboard/employee-productivity");
                console.log("this is response:", response)
                setDashboardData(response.data);
            } catch (error) {
                setError(error);
            } finally {
                setLoading(false);
            }
        };
        fetchEmployeeProductivity();
    }, []);
    return { dashboardData, loading, error };
}