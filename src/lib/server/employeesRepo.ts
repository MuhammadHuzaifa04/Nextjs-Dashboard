import { Employee, seedEmployees } from '@/lib/employeeData';
import { getDatabase } from './mongodb';

type EmployeeDoc = Employee & {
  createdAt: Date;
  updatedAt: Date;
};

type CounterDoc = {
  _id: string;
  value: number;
};

const EMPLOYEES_COLLECTION = 'employees';
const COUNTERS_COLLECTION = 'counters';
const EMPLOYEE_COUNTER_ID = 'employeeId';

async function getEmployeesCollection() {
  const db = await getDatabase();
  return db.collection<EmployeeDoc>(EMPLOYEES_COLLECTION);
}

async function getCountersCollection() {
  const db = await getDatabase();
  return db.collection<CounterDoc>(COUNTERS_COLLECTION);
}

function normalizeEmployee(employee: EmployeeDoc): Employee {
  return {
    id: employee.id,
    employee_name: employee.employee_name,
    employee_salary: employee.employee_salary,
    employee_age: employee.employee_age,
    profile_image: employee.profile_image ?? '',
    status: employee.status,
    employee_email: employee.employee_email,
    employee_phone: employee.employee_phone,
    employee_role: employee.employee_role,
    employee_department: employee.employee_department,
    employee_start_date: employee.employee_start_date,
  };
}

async function ensureSeedData() {
  const employeesCollection = await getEmployeesCollection();
  const count = await employeesCollection.countDocuments();
  if (count > 0) return;

  const now = new Date();
  await employeesCollection.insertMany(
    seedEmployees.map(employee => ({
      ...employee,
      createdAt: now,
      updatedAt: now,
    }))
  );

  const countersCollection = await getCountersCollection();
  const maxSeedId = Math.max(...seedEmployees.map(employee => employee.id), 0);
  await countersCollection.updateOne(
    { _id: EMPLOYEE_COUNTER_ID },
    { $max: { value: maxSeedId } },
    { upsert: true }
  );
}

async function getNextEmployeeId() {
  const countersCollection = await getCountersCollection();
  const result = await countersCollection.findOneAndUpdate(
    { _id: EMPLOYEE_COUNTER_ID },
    { $inc: { value: 1 } },
    {
      upsert: true,
      returnDocument: 'after',
    }
  );

  return result?.value ?? 1;
}

export async function listEmployees(): Promise<Employee[]> {
  await ensureSeedData();
  const employeesCollection = await getEmployeesCollection();
  const docs = await employeesCollection.find({}).sort({ id: 1 }).toArray();
  return docs.map(normalizeEmployee);
}

export async function createEmployee(
  input: Omit<Employee, 'id' | 'profile_image'>
): Promise<Employee> {
  await ensureSeedData();

  const employeesCollection = await getEmployeesCollection();
  const nextId = await getNextEmployeeId();
  const now = new Date();

  const employee: EmployeeDoc = {
    id: nextId,
    employee_name: input.employee_name.trim(),
    employee_salary: String(input.employee_salary),
    employee_age: String(input.employee_age),
    profile_image: '',
    status: input.status ?? 'Active',
    employee_email: input.employee_email?.trim() || '',
    employee_phone: input.employee_phone?.trim() || '',
    employee_role: input.employee_role?.trim() || '',
    employee_department: input.employee_department?.trim() || '',
    employee_start_date: input.employee_start_date || '',
    createdAt: now,
    updatedAt: now,
  };

  await employeesCollection.insertOne(employee);
  return normalizeEmployee(employee);
}

export async function updateEmployee(
  id: number,
  patch: Partial<Employee>
): Promise<Employee | null> {
  const employeesCollection = await getEmployeesCollection();

  const updates: Partial<EmployeeDoc> = {
    updatedAt: new Date(),
  };

  if (typeof patch.employee_name === 'string') {
    updates.employee_name = patch.employee_name.trim();
  }
  if (typeof patch.employee_salary === 'string') {
    updates.employee_salary = patch.employee_salary;
  }
  if (typeof patch.employee_age === 'string') {
    updates.employee_age = patch.employee_age;
  }
  if (typeof patch.status === 'string') {
    updates.status = patch.status;
  }
  if (typeof patch.employee_email === 'string') {
    updates.employee_email = patch.employee_email.trim();
  }
  if (typeof patch.employee_phone === 'string') {
    updates.employee_phone = patch.employee_phone.trim();
  }
  if (typeof patch.employee_role === 'string') {
    updates.employee_role = patch.employee_role.trim();
  }
  if (typeof patch.employee_department === 'string') {
    updates.employee_department = patch.employee_department.trim();
  }
  if (typeof patch.employee_start_date === 'string') {
    updates.employee_start_date = patch.employee_start_date;
  }

  const result = await employeesCollection.findOneAndUpdate(
    { id },
    { $set: updates },
    { returnDocument: 'after' }
  );

  return result ? normalizeEmployee(result) : null;
}

export async function deleteEmployee(id: number): Promise<boolean> {
  const employeesCollection = await getEmployeesCollection();
  const result = await employeesCollection.deleteOne({ id });
  return result.deletedCount > 0;
}
