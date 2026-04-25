import { Person, ApiResponse } from '@shared/types';
import { Logger } from '../utils/logger';
export declare class PersonModel {
    private storage;
    private logger;
    constructor(logger: Logger);
    getAll(): ApiResponse<Person[]>;
    getById(id: string): ApiResponse<Person>;
    create(personData: Omit<Person, 'id' | 'createdAt' | 'updatedAt'>): ApiResponse<Person>;
    update(id: string, personData: Partial<Person>): ApiResponse<Person>;
    delete(id: string): ApiResponse<void>;
    search(query: string): ApiResponse<Person[]>;
    getByTeam(team: '安宁班' | '急诊'): ApiResponse<Person[]>;
}
//# sourceMappingURL=personModel.d.ts.map