import axios from "axios";
import { useState, useEffect } from "react";

export function useProject() {
    const [projectData, setProjectData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<any>(null);

    useEffect(() => {
        const fetchProjectData = async () => {
            try {
                const response = await axios.get("/project");
                console.log("this is response:", response)
                setProjectData(response.data);
            } catch (error) {
                setError(error);
            } finally {
                setLoading(false);
            }
        };
        fetchProjectData();
    }, []);

    //create project
    const createProject = async (project: any) => {
        try {
            const response = await axios.post("/project", project);
            console.log("this is response:", response)
            setProjectData(response.data);
        } catch (error) {
            setError(error);
        } finally {
            setLoading(false);
        }
    };

    //get project by id
    const getProjectById = async (projectId: any) => {
        try {
            const response = await axios.get(`/project/${projectId}`);
            console.log("this is response:", response)
            setProjectData(response.data);
        } catch (error) {
            setError(error);
        } finally {
            setLoading(false);
        }
    };

    //update project
    const updateProject = async (projectId: any, project: any) => {
        try {
            const response = await axios.put(`/project/${projectId}`, project);
            console.log("this is response:", response)
            setProjectData(response.data);
        } catch (error) {
            setError(error);
        } finally {
            setLoading(false);
        }
    };

    //assign project
    const assignProject = async (projectId: any, project: any) => {
        try {
            const response = await axios.put(`/project/${projectId}/assign`, project);
            console.log("this is response:", response)
            setProjectData(response.data);
        } catch (error) {
            setError(error);
        } finally {
            setLoading(false);
        }
    };
    return { projectData, loading, error };
}