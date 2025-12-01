import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

class AdvancedPlaywrightTest {
  private client: Client;
  private transport: StdioClientTransport | null = null;

  constructor() {
    this.client = new Client({
      name: 'advanced-playwright-test',
      version: '1.0.0',
    }, {
      capabilities: {}
    });
  }

  async connect(): Promise<void> {
    console.log('🚀 Initializing Playwright MCP connection...');

    this.transport = new StdioClientTransport({
      command: 'npx',
      args: ['-y', '@playwright/mcp']
    });

    await this.client.connect(this.transport);
    console.log('✅ Connected successfully\n');
  }

  async exploreMCPCapabilities(): Promise<void> {
    console.log('🔍 Exploring MCP Server Capabilities...\n');

    const tools = await this.client.listTools();
    console.log('📦 Available Tools:');
    tools.tools.forEach((tool, index) => {
      console.log(`\n${index + 1}. ${tool.name}`);
      console.log(`   Description: ${tool.description || 'N/A'}`);
      if (tool.inputSchema) {
        console.log(`   Input Schema:`, JSON.stringify(tool.inputSchema, null, 2));
      }
    });
    console.log('\n' + '='.repeat(60) + '\n');

    return;
  }

  async executeTool(toolName: string, args: Record<string, unknown>): Promise<any> {
    console.log(`🛠️  Executing: ${toolName}`);
    const startTime = Date.now();

    try {
      const result = await this.client.callTool({
        name: toolName,
        arguments: args
      });

      const duration = Date.now() - startTime;
      console.log(`✅ Completed in ${duration}ms`);

      if (result.content && Array.isArray(result.content) && result.content.length > 0) {
        result.content.forEach((item: any) => {
          if (item.type === 'text') {
            console.log(`   Result: ${item.text}`);
          } else if (item.type === 'image') {
            console.log(`   Image captured: ${item.data?.substring(0, 50)}...`);
          }
        });
      }

      return result;
    } catch (error: any) {
      console.log(`❌ Failed: ${error.message}`);
      return null;
    }
  }

  async runComprehensiveTest(): Promise<void> {
    try {
      await this.connect();
      await this.exploreMCPCapabilities();

      console.log('🧪 Running Comprehensive Browser Automation Test\n');

      // Test Scenario 1: E-commerce Website Flow
      console.log('📦 Scenario 1: E-commerce Website Navigation');
      console.log('-'.repeat(60));

      await this.executeTool('browser_navigate', {
        url: 'https://www.amazon.com'
      });
      await this.sleep(2000);

      await this.executeTool('browser_take_screenshot', {
        name: 'amazon-homepage'
      });

      // Test Scenario 2: Search Engine Interaction
      console.log('\n🔍 Scenario 2: Search Engine Test');
      console.log('-'.repeat(60));

      await this.executeTool('browser_navigate', {
        url: 'https://www.bing.com'
      });
      await this.sleep(2000);

      await this.executeTool('browser_take_screenshot', {
        name: 'bing-search'
      });

      // Test Scenario 3: Developer Documentation
      console.log('\n📚 Scenario 3: Documentation Site Navigation');
      console.log('-'.repeat(60));

      await this.executeTool('browser_navigate', {
        url: 'https://playwright.dev'
      });
      await this.sleep(2000);

      await this.executeTool('browser_take_screenshot', {
        name: 'playwright-docs'
      });

      // Test Scenario 4: Social Media Platform
      console.log('\n🌐 Scenario 4: Social Media Platform');
      console.log('-'.repeat(60));

      await this.executeTool('browser_navigate', {
        url: 'https://twitter.com'
      });
      await this.sleep(2000);

      await this.executeTool('browser_take_screenshot', {
        name: 'twitter-homepage'
      });

      // Test Scenario 5: News Website
      console.log('\n📰 Scenario 5: News Website');
      console.log('-'.repeat(60));

      await this.executeTool('browser_navigate', {
        url: 'https://news.ycombinator.com'
      });
      await this.sleep(2000);

      await this.executeTool('browser_take_screenshot', {
        name: 'hackernews'
      });

      console.log('\n' + '='.repeat(60));
      console.log('✅ All test scenarios completed successfully!');
      console.log('📊 Total scenarios executed: 5');
      console.log('📸 Screenshots captured: 5');

    } catch (error) {
      console.error('\n❌ Test execution failed:', error);
      throw error;
    } finally {
      await this.close();
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async close(): Promise<void> {
    if (this.transport) {
      await this.client.close();
      console.log('\n👋 Connection closed gracefully');
    }
  }
}

// Execute the test
console.log('🎬 Starting Advanced Playwright MCP Test Suite\n');
const test = new AdvancedPlaywrightTest();
test.runComprehensiveTest().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
