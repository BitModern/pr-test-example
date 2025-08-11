#!/usr/bin/env node
import { Command } from 'commander';
import fetch from 'node-fetch';
class TestQualityClient {
    baseUrl;
    apiKey;
    constructor(baseUrl = 'https://api.testquality.com', apiKey) {
        this.baseUrl = baseUrl;
        this.apiKey = apiKey;
    }
    async getProjects() {
        try {
            const headers = {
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
            const data = await response.json();
            if (data.error) {
                throw new Error(data.error);
            }
            return data.data || [];
        }
        catch (error) {
            if (error instanceof Error) {
                throw new Error(`Failed to fetch projects: ${error.message}`);
            }
            throw new Error('Failed to fetch projects: Unknown error');
        }
    }
    async getTests() {
        try {
            const headers = {
                'Content-Type': 'application/json',
            };
            if (this.apiKey) {
                headers['Authorization'] = `Bearer ${this.apiKey}`;
            }
            const response = await fetch(`${this.baseUrl}/api/test`, {
                method: 'GET',
                headers,
            });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            if (data.error) {
                throw new Error(data.error);
            }
            return data.data || [];
        }
        catch (error) {
            if (error instanceof Error) {
                throw new Error(`Failed to fetch tests: ${error.message}`);
            }
            throw new Error('Failed to fetch tests: Unknown error');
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
        }
        else {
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
    }
    catch (error) {
        console.error('Error:', error instanceof Error ? error.message : 'Unknown error');
        process.exit(1);
    }
});
program
    .command('tests')
    .description('List all tests from TestQuality')
    .option('-k, --api-key <key>', 'API key for authentication')
    .option('-u, --url <url>', 'Base URL for TestQuality API', 'https://api.testquality.com')
    .option('-j, --json', 'Output as JSON')
    .action(async (options) => {
    try {
        const client = new TestQualityClient(options.url, options.apiKey);
        const tests = await client.getTests();
        if (tests.length === 0) {
            console.log('No tests found.');
            return;
        }
        if (options.json) {
            console.log(JSON.stringify(tests, null, 2));
        }
        else {
            console.log('\nTestQuality Tests:');
            console.log('==================');
            tests.forEach((test, index) => {
                console.log(`\n${index + 1}. ${test.name}`);
                console.log(`   ID: ${test.id}`);
                if (test.folder_name) {
                    console.log(`   Folder: ${test.folder_name}`);
                }
                if (test.steps && test.steps.length > 0) {
                    console.log(`   Steps: ${test.steps.length}`);
                    test.steps.forEach((step, stepIndex) => {
                        console.log(`     ${stepIndex + 1}. ${step.description}`);
                        if (step.expected_result) {
                            console.log(`        Expected: ${step.expected_result}`);
                        }
                    });
                }
            });
        }
    }
    catch (error) {
        console.error('Error:', error instanceof Error ? error.message : 'Unknown error');
        process.exit(1);
    }
});
program.parse(process.argv);
if (!process.argv.slice(2).length) {
    program.outputHelp();
}
//# sourceMappingURL=index.js.map