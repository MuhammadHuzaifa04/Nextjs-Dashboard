"use client";

import { useEffect, useState } from "react";
import { Employee, seedEmployees } from "./employeeData";

const API_URL = "/api/employees";

export function useEmployees() {
    const [employees, setEmployees] = useState<Employee[]>(seedEmployees);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchEmployees = async () => {
        try {
            console.log("Fetching employees from API...");
            const response = await fetch(API_URL, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();
            console.log("API response:", data);
            if (data.data && Array.isArray(data.data)) {
                const apiEmployees: Employee[] = data.data.map((emp: { id: number; employee_name: string; employee_salary: string; employee_age: string; profile_image?: string }) => ({
                    id: emp.id,
                    employee_name: emp.employee_name,
                    employee_salary: emp.employee_salary,
                    employee_age: emp.employee_age,
                    profile_image: emp.profile_image || "",
                    status: "Active" as const, // Default status
                }));
                setEmployees(apiEmployees);
                console.log("Loaded employees from API:", apiEmployees.length);
            } else {
                throw new Error("Invalid API response structure");
            }
        } catch (err) {
            console.error("Failed to fetch from API:", err);
            setError(err instanceof Error ? err.message : "Unknown error");
            // Fallback to seed data
            setEmployees(seedEmployees);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    const addEmployee = async (newEmployee: Omit<Employee, 'id' | 'profile_image'>) => {
        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    employee_name: newEmployee.employee_name,
                    employee_salary: newEmployee.employee_salary,
                    employee_age: newEmployee.employee_age,
                }),
            });
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();
            console.log("Add employee response:", data);
            if (data.data) {
                // Add to local state
                setEmployees((prev) => [data.data, ...prev]);
            } else {
                throw new Error("Invalid add response");
            }
        } catch (err) {
            console.error("Failed to add employee:", err);
            // Fallback: add locally
            const localEmployee: Employee = {
                id: Date.now(), // Temporary ID
                ...newEmployee,
                profile_image: "",
            };
            setEmployees((prev) => [localEmployee, ...prev]);
        }
    };

    const deleteEmployee = async (id: number) => {
        try {
            // Note: The dummy API may not support DELETE, so this might fail
            const response = await fetch(`${API_URL}/${id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            // Remove from local state
            setEmployees((prev) => prev.filter(e => e.id !== id));
        } catch (err) {
            console.error("Failed to delete from API:", err);
            // Fallback: delete locally
            setEmployees((prev) => prev.filter(e => e.id !== id));
        }
    };

    return { employees, loading, error, addEmployee, deleteEmployee, refetch: fetchEmployees };
}