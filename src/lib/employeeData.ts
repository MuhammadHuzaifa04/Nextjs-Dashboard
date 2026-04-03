export type Employee = {
    id: number;
    employee_name: string;
    employee_salary: string;
    employee_age: string;
    profile_image: string;
    status?: "Active" | "On leave" | "Inactive"; // Added for UI
};

export const seedEmployees: Employee[] = [
    { id: 1, employee_name: "Tiger Nixon", employee_salary: "320800", employee_age: "61", profile_image: "", status: "Active" },
    { id: 2, employee_name: "Garrett Winters", employee_salary: "170750", employee_age: "63", profile_image: "", status: "Active" },
    { id: 3, employee_name: "Ashton Cox", employee_salary: "86000", employee_age: "66", profile_image: "", status: "On leave" },
    { id: 4, employee_name: "Cedric Kelly", employee_salary: "433060", employee_age: "22", profile_image: "", status: "Active" },
    { id: 5, employee_name: "Airi Satou", employee_salary: "162700", employee_age: "33", profile_image: "", status: "Active" },
    { id: 6, employee_name: "Brielle Williamson", employee_salary: "372000", employee_age: "61", profile_image: "", status: "Inactive" },
    { id: 7, employee_name: "Herrod Chandler", employee_salary: "137500", employee_age: "59", profile_image: "", status: "Active" },
    { id: 8, employee_name: "Rhona Davidson", employee_salary: "327900", employee_age: "55", profile_image: "", status: "Active" },
];

export type LogEntry = {
    action: string;
    subject: string;
    by: string;
    time: string;
    type: "danger" | "success" | "info" | "neutral";
};

export const logs: LogEntry[] = [
    { action: "Deleted employee", subject: "Paul Byrd", by: "Admin", time: "2 min ago", type: "danger" },
    { action: "Added employee", subject: "Suki Burks", by: "Admin", time: "18 min ago", type: "success" },
    { action: "Edited salary", subject: "Tiger Nixon — $320,800 → $340,000", by: "Admin", time: "1 hr ago", type: "info" },
    { action: "Exported CSV", subject: "All 248 employees", by: "Admin", time: "3 hr ago", type: "neutral" },
    { action: "Added employee", subject: "Bruno Nash", by: "Admin", time: "Yesterday, 4:22 PM", type: "success" },
    { action: "Edited status", subject: "Ashton Cox — Active → On leave", by: "Manager", time: "Yesterday, 2:10 PM", type: "info" },
    { action: "Deleted employee", subject: "Unity Butler", by: "Admin", time: "2 days ago", type: "danger" },
    { action: "Edited role", subject: "Jenette Caldwell — Viewer → Manager", by: "Admin", time: "2 days ago", type: "info" },
    { action: "Added employee", subject: "Colleen Hurst", by: "Manager", time: "3 days ago", type: "success" },
    { action: "Exported CSV", subject: "Salary > $10,000 filter", by: "Admin", time: "4 days ago", type: "neutral" },
];

