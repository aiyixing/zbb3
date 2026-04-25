import * as fs from 'fs';
import * as path from 'path';
import { Logger } from './logger';

export class JsonStorage<T> {
  private filePath: string;
  private logger: Logger;

  constructor(filePath: string, logger: Logger) {
    this.filePath = filePath;
    this.logger = logger;
    this.ensureFileExists();
  }

  private ensureFileExists(): void {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, '[]', 'utf-8');
      this.logger.info(`Created new JSON storage file: ${this.filePath}`);
    }
  }

  public read(): T[] {
    try {
      const content = fs.readFileSync(this.filePath, 'utf-8');
      return JSON.parse(content) as T[];
    } catch (error) {
      this.logger.error(`Failed to read JSON file: ${this.filePath}`, error);
      return [];
    }
  }

  public write(data: T[]): void {
    try {
      // Ensure file exists before writing
      this.ensureFileExists();
      const content = JSON.stringify(data, null, 2);
      fs.writeFileSync(this.filePath, content, 'utf-8');
      this.logger.info(`Successfully wrote to JSON file: ${this.filePath}`);
    } catch (error) {
      this.logger.error(`Failed to write to JSON file: ${this.filePath}`, error);
      throw error;
    }
  }

  public append(item: T): void {
    const data = this.read();
    data.push(item);
    this.write(data);
  }

  public update(predicate: (item: T) => boolean, updateFn: (item: T) => T): boolean {
    const data = this.read();
    let updated = false;

    const updatedData = data.map(item => {
      if (predicate(item)) {
        updated = true;
        return updateFn(item);
      }
      return item;
    });

    if (updated) {
      this.write(updatedData);
    }

    return updated;
  }

  public delete(predicate: (item: T) => boolean): boolean {
    const data = this.read();
    const originalLength = data.length;
    const filteredData = data.filter(item => !predicate(item));
    
    if (filteredData.length < originalLength) {
      this.write(filteredData);
      return true;
    }
    
    return false;
  }

  public find(predicate: (item: T) => boolean): T | undefined {
    const data = this.read();
    return data.find(predicate);
  }

  public filter(predicate: (item: T) => boolean): T[] {
    const data = this.read();
    return data.filter(predicate);
  }
}
