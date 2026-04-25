import { Logger } from './logger';
export declare class JsonStorage<T> {
    private filePath;
    private logger;
    constructor(filePath: string, logger: Logger);
    private ensureFileExists;
    read(): T[];
    write(data: T[]): void;
    append(item: T): void;
    update(predicate: (item: T) => boolean, updateFn: (item: T) => T): boolean;
    delete(predicate: (item: T) => boolean): boolean;
    find(predicate: (item: T) => boolean): T | undefined;
    filter(predicate: (item: T) => boolean): T[];
}
//# sourceMappingURL=jsonStorage.d.ts.map