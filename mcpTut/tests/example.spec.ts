import { test, expect } from '@playwright/test';

test.describe('ブラウザ操作テスト', () => {
  test('Googleページを開いて検索する', async ({ page }) => {
    // Googleにアクセス
    await page.goto('https://www.google.com');

    // ページタイトルを確認
    await expect(page).toHaveTitle(/Google/);

    // 検索ボックスが表示されていることを確認
    const searchBox = page.locator('textarea[name="q"]');
    await expect(searchBox).toBeVisible();

    // 検索キーワードを入力
    await searchBox.fill('Playwright');

    // Enterキーを押して検索実行
    await searchBox.press('Enter');

    // 検索結果ページに遷移するのを待つ
    await page.waitForURL(/.*search.*/);

    // 検索結果が表示されることを確認
    await expect(page.locator('#search')).toBeVisible();
  });

  test('GitHubのトップページにアクセスする', async ({ page }) => {
    // GitHubにアクセス
    await page.goto('https://github.com');

    // ページタイトルを確認
    await expect(page).toHaveTitle(/GitHub/);

    // ヘッダーが表示されていることを確認
    const header = page.locator('header');
    await expect(header).toBeVisible();

    // スクリーンショットを取得
    await page.screenshot({ path: 'screenshots/github-homepage.png' });
  });

  test('フォーム操作のテスト', async ({ page }) => {
    // HTMLフォームのサンプルページ
    await page.goto('https://www.w3schools.com/html/html_forms.asp');

    // ページが読み込まれるまで待機
    await page.waitForLoadState('domcontentloaded');

    // テキスト入力
    const inputs = page.locator('input[type="text"]');
    const firstInput = inputs.first();

    if (await firstInput.isVisible()) {
      await firstInput.fill('テストユーザー');

      // 入力された値を確認
      await expect(firstInput).toHaveValue('テストユーザー');
    }
  });

  test('ナビゲーションとクリック操作', async ({ page }) => {
    // Playwright公式サイトにアクセス
    await page.goto('https://playwright.dev');

    // ページタイトルを確認
    await expect(page).toHaveTitle(/Playwright/);

    // ドキュメントリンクを探してクリック
    const docsLink = page.locator('a:has-text("Docs")').first();
    if (await docsLink.isVisible()) {
      await docsLink.click();

      // ページ遷移を待つ
      await page.waitForLoadState('networkidle');

      // URLが変わったことを確認
      expect(page.url()).toContain('docs');
    }
  });
});
