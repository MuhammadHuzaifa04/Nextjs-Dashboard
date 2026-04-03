"use client";

import { useEffect, useState } from "react";
import { Employee, seedEmployees } from "./employeeData";

const DUMMY_USERS_API = "https://dummyjson.com/users";

type DummyJsonUser = {
    id: number;
    firstName: string;
    lastName: string;
    age: number;
    image?: string;
};

type DummyJsonUsersResponse = {
    users: DummyJsonUser[];
};

function deriveStatus(user: DummyJsonUser): Employee["status"] {
    if (user.age >= 60) return "On leave";
    if (user.id % 7 === 0) return "Inactive";
    return "Active";
}

function deriveSalary(user: DummyJsonUser): string {
    const salary = 50000 + user.age * 2200 + user.id * 350;
    return String(salary);
}

function mapDummyUserToEmployee(user: DummyJsonUser): Employee {
    return {
        id: user.id,
        employee_name: `${user.firstName} ${user.lastName}`,
        employee_salary: deriveSalary(user),
        employee_age: String(user.age),
        profile_image: user.image ?? "",
        status: deriveStatus(user),
    };
}

export function useEmployees() {
    const [employees, setEmployees] = useState<Employee[]>(seedEmployees);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchEmployees = async () => {
        try {
            const response = await fetch(`${DUMMY_USERS_API}?limit=100`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                },
            });
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

            const data = (await response.json()) as DummyJsonUsersResponse;

            if (Array.isArray(data.users)) {
                const apiEmployees = data.users.map(mapDummyUserToEmployee);
                setEmployees(apiEmployees);
                setError(null);
            } else {
                throw new Error("Invalid API response structure");
            }
        } catch (err) {
            // Fallback to seed data
            setEmployees(seedEmployees);
            // If local fallback data is available, keep the page usable instead of showing a hard error state.
            if (seedEmployees.length > 0) {
                setError(null);
            } else {
                setError(err instanceof Error ? err.message : "Unknown error");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    const addEmployee = async (newEmployee: Omit<Employee, 'id' | 'profile_image'>) => {
        try {
            const [firstName, ...rest] = newEmployee.employee_name.trim().split(" ");
            const lastName = rest.join(" ") || "Employee";

            const response = await fetch(`${DUMMY_USERS_API}/add`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    firstName,
                    lastName,
                    age: Number(newEmployee.employee_age),
                }),
            });

            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

            const createdUser = (await response.json()) as Partial<DummyJsonUser>;
            const newEmployeeFromApi: Employee = {
                id: typeof createdUser.id === "number" ? createdUser.id : Date.now(),
                employee_name: `${createdUser.firstName ?? firstName} ${createdUser.lastName ?? lastName}`.trim(),
                employee_salary: newEmployee.employee_salary,
                employee_age: String(createdUser.age ?? newEmployee.employee_age),
                profile_image: createdUser.image ?? "",
                status: newEmployee.status,
            };

            setEmployees((prev) => [newEmployeeFromApi, ...prev]);
        } catch {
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
            const response = await fetch(`${DUMMY_USERS_API}/${id}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                },
            });
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            // Remove from local state
            setEmployees((prev) => prev.filter(e => e.id !== id));
        } catch {
            // Fallback: delete locally
            setEmployees((prev) => prev.filter(e => e.id !== id));
        }
    };

    return { employees, loading, error, addEmployee, deleteEmployee, refetch: fetchEmployees };
}