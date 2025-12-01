import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

class GSIMapTest {
  private client: Client;
  private transport: StdioClientTransport | null = null;

  constructor() {
    this.client = new Client({
      name: 'gsi-map-test',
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
    console.log('✅ Connected to Playwright MCP server\n');
  }

  async callTool(name: string, args: Record<string, unknown>): Promise<any> {
    console.log(`🔧 Calling: ${name}`);

    const result = await this.client.callTool({
      name,
      arguments: args
    });

    if (result.content && Array.isArray(result.content)) {
      result.content.forEach((item: any) => {
        if (item.type === 'text') {
          console.log(`✅ ${item.text.split('\n')[0]}`);
        }
      });
    }

    return result;
  }

  async sleep(ms: number): Promise<void> {
    console.log(`⏱️  Waiting ${ms}ms...`);
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async runGSIMapTest(): Promise<void> {
    try {
      await this.connect();

      console.log('🗺️  国土地理院サイト操作テスト開始\n');
      console.log('='.repeat(60));

      // Step 1: 国土地理院のサイトにアクセス
      console.log('\n📍 Step 1: 国土地理院サイトにアクセス');
      await this.callTool('browser_navigate', {
        url: 'https://www.gsi.go.jp/'
      });
      await this.sleep(2000);

      // Step 2: 「地理院地図」ボタンをクリック
      console.log('\n🖱️  Step 2: 「地理院地図」ボタンをクリック');

      // 複数の可能性のあるセレクタを試す
      const possibleSelectors = [
        'a:has-text("地理院地図")',
        'a[href*="maps.gsi.go.jp"]',
        'text=地理院地図'
      ];

      let clicked = false;
      for (const selector of possibleSelectors) {
        try {
          await this.callTool('browser_click', {
            selector: selector
          });
          clicked = true;
          console.log(`✅ 「地理院地図」ボタンをクリックしました`);
          break;
        } catch (error) {
          console.log(`⚠️  セレクタ "${selector}" で見つかりませんでした`);
        }
      }

      if (!clicked) {
        // 直接地理院地図URLにアクセス
        console.log('📍 地理院地図に直接アクセスします');
        await this.callTool('browser_navigate', {
          url: 'https://maps.gsi.go.jp/'
        });
      }

      await this.sleep(3000);

      // Step 3: スクリーンショット（地理院地図トップ）
      console.log('\n📸 Step 3: 地理院地図トップのスクリーンショット');
      await this.callTool('browser_take_screenshot', {
        name: 'gsi-map-top'
      });

      // Step 4: 川口市上青木2-40付近に移動
      console.log('\n🔍 Step 4: 川口市上青木2-40付近に移動');

      // 地理院地図のURL形式: #zoom/lat/lon
      // 川口市上青木2-40の座標: 北緯35.8186, 東経139.7309 (概算)
      const targetUrl = 'https://maps.gsi.go.jp/#17/35.8186/139.7309/&base=std&ls=std&disp=1&vs=c1g1j0h0k0l0u0t0z0r0s0m0f1';

      await this.callTool('browser_navigate', {
        url: targetUrl
      });

      await this.sleep(3000);

      // Step 5: 縮尺を1/2000に変更
      console.log('\n🔎 Step 5: 縮尺を1/2000に変更');

      // ズームレベル19が約1/2000に相当
      const zoom2000Url = 'https://maps.gsi.go.jp/#19/35.8186/139.7309/&base=std&ls=std&disp=1&vs=c1g1j0h0k0l0u0t0z0r0s0m0f1';

      await this.callTool('browser_navigate', {
        url: zoom2000Url
      });

      await this.sleep(3000);

      // Step 6: スクリーンショット（川口市上青木）
      console.log('\n📸 Step 6: 川口市上青木2-40付近のスクリーンショット');
      await this.callTool('browser_take_screenshot', {
        name: 'kawaguchi-kamioki'
      });

      // Step 7: 5秒待機
      console.log('\n⏸️  Step 7: 5秒待機');
      await this.sleep(5000);

      // Step 8: 東に250pxドラッグ
      console.log('\n↔️  Step 8: 東に250pxドラッグ');

      // 地図の中心部分を取得してドラッグ
      try {
        await this.callTool('browser_drag', {
          sourceSelector: '#map',
          targetX: -250,  // 東方向に移動するには負の値（地図が西に動く = 視点が東に移動）
          targetY: 0
        });
        console.log('✅ 東に250pxドラッグしました');
      } catch (error) {
        console.log('⚠️  ドラッグ操作が利用できません。JavaScriptで代替実行します');

        // 代替方法: JavaScriptでマウスイベントをシミュレート
        await this.callTool('browser_evaluate', {
          expression: `
            const map = document.querySelector('#map');
            if (map) {
              const rect = map.getBoundingClientRect();
              const centerX = rect.left + rect.width / 2;
              const centerY = rect.top + rect.height / 2;

              // mousedown
              map.dispatchEvent(new MouseEvent('mousedown', {
                clientX: centerX,
                clientY: centerY,
                bubbles: true
              }));

              // mousemove (東に250px = 地図を西に動かす)
              map.dispatchEvent(new MouseEvent('mousemove', {
                clientX: centerX - 250,
                clientY: centerY,
                bubbles: true
              }));

              // mouseup
              map.dispatchEvent(new MouseEvent('mouseup', {
                clientX: centerX - 250,
                clientY: centerY,
                bubbles: true
              }));

              'Drag simulated successfully';
            } else {
              'Map element not found';
            }
          `
        });
      }

      await this.sleep(2000);

      // Step 9: 最終スクリーンショット
      console.log('\n📸 Step 9: ドラッグ後の最終スクリーンショット');
      await this.callTool('browser_take_screenshot', {
        name: 'after-drag'
      });

      console.log('\n' + '='.repeat(60));
      console.log('✅ 国土地理院地図操作テスト完了！');
      console.log('📊 実行ステップ数: 9');
      console.log('📸 スクリーンショット: 3枚');

    } catch (error) {
      console.error('\n❌ テスト実行エラー:', error);
      throw error;
    } finally {
      await this.close();
    }
  }

  async close(): Promise<void> {
    if (this.transport) {
      await this.client.close();
      console.log('\n👋 MCP接続を切断しました');
    }
  }
}

// テスト実行
console.log('🎬 国土地理院地図操作テスト開始\n');
const test = new GSIMapTest();
test.runGSIMapTest().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
