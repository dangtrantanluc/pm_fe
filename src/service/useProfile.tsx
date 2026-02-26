import axios from "axios";
import { useState, useEffect } from "react";

export function useProfile() {
    const [profileData, setProfileData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<any>(null);

    //get user
    useEffect(() => {
        const fetchProfileData = async () => {
            try {
                const response = await axios.get("/users");
                console.log("this is response:", response)
                setProfileData(response.data);
            } catch (error) {
                setError(error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfileData();
    }, []);

    useEffect(() => {
        const fetchProfileData = async () => {
            try {
                const response = await axios.get("/profile");
                console.log("this is response:", response)
                setProfileData(response.data);
            } catch (error) {
                setError(error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfileData();
    }, []);

    //update user
    const updateUser = async (userId: any, user: any) => {
        try {
            const response = await axios.put(`/users/${userId}`, user);
            console.log("this is response:", response)
            setProfileData(response.data);
        } catch (error) {
            setError(error);
        } finally {
            setLoading(false);
        }
    };

    //get user by id
    const getUserById = async (userId: any) => {
        try {
            const response = await axios.get(`/users/${userId}`);
            console.log("this is response:", response)
            setProfileData(response.data);
        } catch (error) {
            setError(error);
        } finally {
            setLoading(false);
        }
    };

    //put user by  id
    const putUserById = async (userId: any, user: any) => {
        try {
            const response = await axios.put(`/users/${userId}`, user);
            console.log("this is response:", response)
            setProfileData(response.data);
        } catch (error) {
            setError(error);
        } finally {
            setLoading(false);
        }
    };
    return { profileData, loading, error };
}