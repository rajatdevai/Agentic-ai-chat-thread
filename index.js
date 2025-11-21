import 'dotenv/config.js';
import {Agent, tool, run } from '@openai/agents';
import { z } from 'zod';

let sharedChatHistory = [];
let inactivityTimeout = null;
const INACTIVITY_TIME = 1 * 60 * 1000; // 10 minutes in milliseconds

function resetInactivityTimer() {
  // Clear existing timeout
  if (inactivityTimeout) {
    clearTimeout(inactivityTimeout);
  }
  
  // Set new timeout
  inactivityTimeout = setTimeout(() => {
    console.log(' Inactivity timeout reached! Resetting chat thread...');
    sharedChatHistory = [];
    console.log(' Chat thread has been reset.');
  }, INACTIVITY_TIME);
}

const executeSQLTool = tool({
  name: 'execute_sql',
  description: 'Executes the provided SQL query and returns the results.',
  parameters: z.object({
    query: z.string().describe('The SQL query to execute.'),
  }),   
  execute: async function ({ query }) {
    // Simulate SQL execution
    console.log(`Executed SQL Query: ${query}`);
    return 'done';
  },
});

const sqlAgent = new Agent({
  name: 'SQL Expert Agent',
  tools: [executeSQLTool],
  instructions: `
          You are an expert SQL Agent that is specialized in generating SQL queries as per user request.
  
          Postgres Schema:
      -- users table
      CREATE TABLE users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
  
      -- comments table
      CREATE TABLE comments (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        comment_text TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
      `,
});

async function runAgent(query = '') {
    resetInactivityTimer(); // Reset timer on each user interaction
    sharedChatHistory.push({ role: 'user', content: query });
const result = await run(sqlAgent,sharedChatHistory);
  sharedChatHistory = result.history;
  console.log(result.finalOutput);
}

runAgent('Hi My name is Rajat singh').then(() => {
  // TURN 2
  runAgent('Get me all the users with my name');
});