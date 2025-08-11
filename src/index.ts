#!/usr/bin/env node

import { Command } from 'commander';
import fetch from 'node-fetch';

interface Project {
  id: number;
  name: string;
  [key: string]: any;
}

interface Folder {
  id: number;
  name: string;
  parent_id?: number;
  [key: string]: any;
}

interface ApiResponse<T = any> {
  data?: T;
  error?: string;
}

class TestQualityClient {
  private baseUrl: string;
  private apiKey?: string;

  constructor(baseUrl: string = 'https://api.testquality.com', apiKey?: string) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  async getProjects(): Promise<Project[]> {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      if (this.apiKey) {
        headers['Authorization'] = `Bearer ${this.apiKey}`;
      }

      const response = await fetch(`${this.baseUrl}/api/project`, {
        method: 'GET',
        headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json() as ApiResponse<Project[]>;
      
      if (data.error) {
        throw new Error(data.error);
      }

      return data.data || [];
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to fetch projects: ${error.message}`);
      }
      throw new Error('Failed to fetch projects: Unknown error');
    }
  }

  async getFolders(projectId?: number): Promise<Folder[]> {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      if (this.apiKey) {
        headers['Authorization'] = `Bearer ${this.apiKey}`;
      }

      const endpoint = projectId 
        ? `${this.baseUrl}/api/folder?project_id=${projectId}`
        : `${this.baseUrl}/api/folder`;

      const response = await fetch(endpoint, {
        method: 'GET',
        headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json() as ApiResponse<Folder[]>;
      
      if (data.error) {
        throw new Error(data.error);
      }

      return data.data || [];
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to fetch folders: ${error.message}`);
      }
      throw new Error('Failed to fetch folders: Unknown error');
    }
  }
}

const program = new Command();

program
  .name('tq-cli')
  .description('TestQuality CLI - Command line interface for TestQuality API')
  .version('1.0.0');

program
  .command('projects')
  .description('List all projects from TestQuality')
  .option('-k, --api-key <key>', 'API key for authentication')
  .option('-u, --url <url>', 'Base URL for TestQuality API', 'https://api.testquality.com')
  .option('-j, --json', 'Output as JSON')
  .action(async (options) => {
    try {
      const client = new TestQualityClient(options.url, options.apiKey);
      const projects = await client.getProjects();

      if (projects.length === 0) {
        console.log('No projects found.');
        return;
      }

      if (options.json) {
        console.log(JSON.stringify(projects, null, 2));
      } else {
        console.log('\nTestQuality Projects:');
        console.log('=====================');
        projects.forEach((project, index) => {
          console.log(`\n${index + 1}. ${project.name}`);
          console.log(`   ID: ${project.id}`);
          if (project.description) {
            console.log(`   Description: ${project.description}`);
          }
        });
      }
    } catch (error) {
      console.error('Error:', error instanceof Error ? error.message : 'Unknown error');
      process.exit(1);
    }
  });

program
  .command('folders')
  .description('List all folders from TestQuality')
  .option('-k, --api-key <key>', 'API key for authentication')
  .option('-u, --url <url>', 'Base URL for TestQuality API', 'https://api.testquality.com')
  .option('-p, --project-id <id>', 'Filter folders by project ID')
  .option('-j, --json', 'Output as JSON')
  .action(async (options) => {
    try {
      const client = new TestQualityClient(options.url, options.apiKey);
      const projectId = options.projectId ? parseInt(options.projectId, 10) : undefined;
      
      if (projectId && isNaN(projectId)) {
        throw new Error('Invalid project ID. Must be a number.');
      }

      const folders = await client.getFolders(projectId);

      if (folders.length === 0) {
        console.log('No folders found.');
        return;
      }

      if (options.json) {
        console.log(JSON.stringify(folders, null, 2));
      } else {
        console.log('\nTestQuality Folders:');
        console.log('====================');
        folders.forEach((folder, index) => {
          console.log(`\n${index + 1}. ${folder.name}`);
          console.log(`   ID: ${folder.id}`);
          if (folder.parent_id) {
            console.log(`   Parent ID: ${folder.parent_id}`);
          }
          if (folder.description) {
            console.log(`   Description: ${folder.description}`);
          }
        });
      }
    } catch (error) {
      console.error('Error:', error instanceof Error ? error.message : 'Unknown error');
      process.exit(1);
    }
  });

program.parse(process.argv);

if (!process.argv.slice(2).length) {
  program.outputHelp();
}