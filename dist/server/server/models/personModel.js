"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.PersonModel = void 0;
const path = __importStar(require("path"));
const uuid_1 = require("uuid");
const jsonStorage_1 = require("../utils/jsonStorage");
const config_1 = require("../utils/config");
class PersonModel {
    constructor(logger) {
        this.logger = logger;
        const dataPath = config_1.configManager.getConfig().dataPath;
        const personsPath = path.join(dataPath, 'persons.json');
        this.storage = new jsonStorage_1.JsonStorage(personsPath, logger);
    }
    getAll() {
        try {
            const persons = this.storage.read();
            return { success: true, data: persons };
        }
        catch (error) {
            this.logger.error('Failed to get all persons', error);
            return { success: false, error: 'Failed to get all persons' };
        }
    }
    getById(id) {
        try {
            const person = this.storage.find(p => p.id === id);
            if (!person) {
                return { success: false, error: 'Person not found' };
            }
            return { success: true, data: person };
        }
        catch (error) {
            this.logger.error(`Failed to get person by id: ${id}`, error);
            return { success: false, error: 'Failed to get person' };
        }
    }
    create(personData) {
        try {
            const now = new Date().toISOString();
            const newPerson = {
                ...personData,
                id: (0, uuid_1.v4)(),
                createdAt: now,
                updatedAt: now
            };
            this.storage.append(newPerson);
            this.logger.info(`Created new person: ${newPerson.name}`);
            return { success: true, data: newPerson };
        }
        catch (error) {
            this.logger.error('Failed to create person', error);
            return { success: false, error: 'Failed to create person' };
        }
    }
    update(id, personData) {
        try {
            const now = new Date().toISOString();
            const updated = this.storage.update(p => p.id === id, p => ({ ...p, ...personData, updatedAt: now }));
            if (!updated) {
                return { success: false, error: 'Person not found' };
            }
            const updatedPerson = this.storage.find(p => p.id === id);
            if (updatedPerson) {
                this.logger.info(`Updated person: ${updatedPerson.name}`);
                return { success: true, data: updatedPerson };
            }
            return { success: false, error: 'Failed to update person' };
        }
        catch (error) {
            this.logger.error(`Failed to update person: ${id}`, error);
            return { success: false, error: 'Failed to update person' };
        }
    }
    delete(id) {
        try {
            const deleted = this.storage.delete(p => p.id === id);
            if (!deleted) {
                return { success: false, error: 'Person not found' };
            }
            this.logger.info(`Deleted person with id: ${id}`);
            return { success: true };
        }
        catch (error) {
            this.logger.error(`Failed to delete person: ${id}`, error);
            return { success: false, error: 'Failed to delete person' };
        }
    }
    search(query) {
        try {
            const lowerQuery = query.toLowerCase();
            const persons = this.storage.filter(p => p.name.toLowerCase().includes(lowerQuery) ||
                p.department.toLowerCase().includes(lowerQuery) ||
                p.phone.includes(query) ||
                p.email.toLowerCase().includes(lowerQuery));
            return { success: true, data: persons };
        }
        catch (error) {
            this.logger.error(`Failed to search persons with query: ${query}`, error);
            return { success: false, error: 'Failed to search persons' };
        }
    }
    getByTeam(team) {
        try {
            const persons = this.storage.filter(p => p.team === team);
            return { success: true, data: persons };
        }
        catch (error) {
            this.logger.error(`Failed to get persons by team: ${team}`, error);
            return { success: false, error: 'Failed to get persons by team' };
        }
    }
}
exports.PersonModel = PersonModel;
//# sourceMappingURL=personModel.js.map