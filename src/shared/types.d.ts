export interface Person {
    id: string;
    name: string;
    department: string;
    team: '安宁班' | '急诊';
    phone: string;
    email: string;
    position: string;
    status: 'active' | 'inactive';
    createdAt: string;
    updatedAt: string;
}
export interface DutyAssignment {
    date: string;
    team: '安宁班' | '急诊';
    personIds: string[];
}
export interface MonthlyDutyTable {
    id: string;
    year: number;
    month: number;
    assignments: DutyAssignment[];
    createdAt: string;
    updatedAt: string;
}
export interface AppConfig {
    language: 'zh-CN' | 'en-US';
    theme: 'light' | 'dark';
    dataPath: string;
    logPath: string;
}
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}
//# sourceMappingURL=types.d.ts.map