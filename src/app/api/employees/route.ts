import { NextResponse } from 'next/server';

const API_URL = "https://dummy.restapiexample.com/api/v1/employees";
const CREATE_URL = "https://dummy.restapiexample.com/api/v1/create";

export async function GET() {
    try {
        const response = await fetch(API_URL, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data.status === "success" && data.data && Array.isArray(data.data)) {
            return NextResponse.json({ data: data.data, status: "success" });
        } else {
            throw new Error("Invalid API response");
        }
    } catch (error) {
        console.error("API fetch error:", error);
        return NextResponse.json({ error: "Failed to fetch employees" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { employee_name, employee_salary, employee_age } = body;

        if (!employee_name || !employee_salary || !employee_age) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const response = await fetch(CREATE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: employee_name,
                salary: employee_salary,
                age: employee_age,
            }),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data.status === "success" && data.data) {
            return NextResponse.json({ data: data.data, status: "success" });
        } else {
            throw new Error("Invalid API response");
        }
    } catch (error) {
        console.error("API create error:", error);
        return NextResponse.json({ error: "Failed to create employee" }, { status: 500 });
    }
}