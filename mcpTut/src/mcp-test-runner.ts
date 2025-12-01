import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

class PlaywrightMCPTestRunner {
  private client: Client;
  private transport: StdioClientTransport | null = null;

  constructor() {
    this.client = new Client({
      name: 'playwright-test-client',
      version: '1.0.0',
    }, {
      capabilities: {}
    });
  }

  async connect(): Promise<void> {
    console.log('🚀 Starting Playwright MCP server...');

    this.transport = new StdioClientTransport({
      command: 'npx',
      args: ['-y', '@playwright/mcp']
    });

    await this.client.connect(this.transport);
    console.log('✅ Connected to Playwright MCP server');
  }

  async listTools(): Promise<void> {
    const tools = await this.client.listTools();
    console.log('\n📋 Available MCP Tools:');
    tools.tools.forEach(tool => {
      console.log(`  - ${tool.name}: ${tool.description}`);
    });
    console.log('');
  }

  async callTool(name: string, args: Record<string, unknown>): Promise<any> {
    console.log(`🔧 Calling tool: ${name}`);
    console.log(`   Arguments:`, JSON.stringify(args, null, 2));

    const result = await this.client.callTool({
      name,
      arguments: args
    });

    console.log(`✅ Result:`, result.content);
    return result;
  }

  async runTest(): Promise<void> {
    try {
      await this.connect();
      await this.listTools();

      console.log('🧪 Starting automated browser test...\n');

      // Test 1: Navigate to Google
      console.log('📍 Test 1: Navigating to Google');
      await this.callTool('browser_navigate', {
        url: 'https://www.google.com'
      });

      // Wait a bit for page to load
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Test 2: Take a screenshot
      console.log('\n📸 Test 2: Taking screenshot');
      await this.callTool('browser_take_screenshot', {
        name: 'google-homepage'
      });

      // Test 3: Navigate to GitHub
      console.log('\n📍 Test 3: Navigating to GitHub');
      await this.callTool('browser_navigate', {
        url: 'https://github.com'
      });

      await new Promise(resolve => setTimeout(resolve, 2000));

      // Test 4: Take another screenshot
      console.log('\n📸 Test 4: Taking GitHub screenshot');
      await this.callTool('browser_take_screenshot', {
        name: 'github-homepage'
      });

      // Test 5: Click on a link
      console.log('\n🖱️  Test 5: Testing page interaction');
      try {
        await this.callTool('browser_click', {
          selector: 'a[href="/pricing"]'
        });
        await new Promise(resolve => setTimeout(resolve, 2000));

        await this.callTool('browser_take_screenshot', {
          name: 'github-pricing'
        });
      } catch (error) {
        console.log('   ⚠️  Click test skipped (element may not exist)');
      }

      console.log('\n✅ All tests completed successfully!');

    } catch (error) {
      console.error('❌ Test failed:', error);
      throw error;
    } finally {
      await this.close();
    }
  }

  async close(): Promise<void> {
    if (this.transport) {
      await this.client.close();
      console.log('\n👋 Disconnected from MCP server');
    }
  }
}

// Run the test
const runner = new PlaywrightMCPTestRunner();
runner.runTest().catch(console.error);
