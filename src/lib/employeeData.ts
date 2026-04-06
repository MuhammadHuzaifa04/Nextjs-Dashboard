export type Employee = {
  id: number;
  employee_name: string;
  employee_salary: string;
  employee_age: string;
  profile_image: string;
  status?: 'Active' | 'On leave' | 'Inactive'; // Added for UI
  employee_email?: string;
  employee_phone?: string;
  employee_role?: string;
  employee_department?: string;
  employee_start_date?: string;
};

export const seedEmployees: Employee[] = [
  {
    id: 1,
    employee_name: 'Tiger Nixon',
    employee_salary: '320800',
    employee_age: '61',
    profile_image: '',
    status: 'Active',
  },
  {
    id: 2,
    employee_name: 'Garrett Winters',
    employee_salary: '170750',
    employee_age: '63',
    profile_image: '',
    status: 'Active',
  },
  {
    id: 3,
    employee_name: 'Ashton Cox',
    employee_salary: '86000',
    employee_age: '66',
    profile_image: '',
    status: 'On leave',
  },
  {
    id: 4,
    employee_name: 'Cedric Kelly',
    employee_salary: '433060',
    employee_age: '22',
    profile_image: '',
    status: 'Active',
  },
  {
    id: 5,
    employee_name: 'Airi Satou',
    employee_salary: '162700',
    employee_age: '33',
    profile_image: '',
    status: 'Active',
  },
  {
    id: 6,
    employee_name: 'Brielle Williamson',
    employee_salary: '372000',
    employee_age: '61',
    profile_image: '',
    status: 'Inactive',
  },
  {
    id: 7,
    employee_name: 'Herrod Chandler',
    employee_salary: '137500',
    employee_age: '59',
    profile_image: '',
    status: 'Active',
  },
  {
    id: 8,
    employee_name: 'Rhona Davidson',
    employee_salary: '327900',
    employee_age: '55',
    profile_image: '',
    status: 'Active',
  },
];
