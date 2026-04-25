import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { Person, ApiResponse } from '@shared/types';
import { JsonStorage } from '../utils/jsonStorage';
import { Logger } from '../utils/logger';
import { configManager } from '../utils/config';

export class PersonModel {
  private storage: JsonStorage<Person>;
  private logger: Logger;

  constructor(logger: Logger) {
    this.logger = logger;
    const dataPath = configManager.getConfig().dataPath;
    const personsPath = path.join(dataPath, 'persons.json');
    this.storage = new JsonStorage<Person>(personsPath, logger);
  }

  public getAll(): ApiResponse<Person[]> {
    try {
      const persons = this.storage.read();
      return { success: true, data: persons };
    } catch (error) {
      this.logger.error('Failed to get all persons', error);
      return { success: false, error: 'Failed to get all persons' };
    }
  }

  public getById(id: string): ApiResponse<Person> {
    try {
      const person = this.storage.find(p => p.id === id);
      if (!person) {
        return { success: false, error: 'Person not found' };
      }
      return { success: true, data: person };
    } catch (error) {
      this.logger.error(`Failed to get person by id: ${id}`, error);
      return { success: false, error: 'Failed to get person' };
    }
  }

  public create(personData: Omit<Person, 'id' | 'createdAt' | 'updatedAt'>): ApiResponse<Person> {
    try {
      const now = new Date().toISOString();
      const newPerson: Person = {
        ...personData,
        id: uuidv4(),
        createdAt: now,
        updatedAt: now
      };
      
      this.storage.append(newPerson);
      this.logger.info(`Created new person: ${newPerson.name}`);
      return { success: true, data: newPerson };
    } catch (error) {
      this.logger.error('Failed to create person', error);
      return { success: false, error: 'Failed to create person' };
    }
  }

  public update(id: string, personData: Partial<Person>): ApiResponse<Person> {
    try {
      const now = new Date().toISOString();
      const updated = this.storage.update(
        p => p.id === id,
        p => ({ ...p, ...personData, updatedAt: now })
      );
      
      if (!updated) {
        return { success: false, error: 'Person not found' };
      }
      
      const updatedPerson = this.storage.find(p => p.id === id);
      if (updatedPerson) {
        this.logger.info(`Updated person: ${updatedPerson.name}`);
        return { success: true, data: updatedPerson };
      }
      
      return { success: false, error: 'Failed to update person' };
    } catch (error) {
      this.logger.error(`Failed to update person: ${id}`, error);
      return { success: false, error: 'Failed to update person' };
    }
  }

  public delete(id: string): ApiResponse<void> {
    try {
      const deleted = this.storage.delete(p => p.id === id);
      
      if (!deleted) {
        return { success: false, error: 'Person not found' };
      }
      
      this.logger.info(`Deleted person with id: ${id}`);
      return { success: true };
    } catch (error) {
      this.logger.error(`Failed to delete person: ${id}`, error);
      return { success: false, error: 'Failed to delete person' };
    }
  }

  public search(query: string): ApiResponse<Person[]> {
    try {
      const lowerQuery = query.toLowerCase();
      const persons = this.storage.filter(
        p => 
          p.name.toLowerCase().includes(lowerQuery) ||
          p.department.toLowerCase().includes(lowerQuery) ||
          p.phone.includes(query) ||
          p.email.toLowerCase().includes(lowerQuery)
      );
      return { success: true, data: persons };
    } catch (error) {
      this.logger.error(`Failed to search persons with query: ${query}`, error);
      return { success: false, error: 'Failed to search persons' };
    }
  }

  public getByTeam(team: '安宁班' | '急诊'): ApiResponse<Person[]> {
    try {
      const persons = this.storage.filter(p => p.team === team);
      return { success: true, data: persons };
    } catch (error) {
      this.logger.error(`Failed to get persons by team: ${team}`, error);
      return { success: false, error: 'Failed to get persons by team' };
    }
  }
}
