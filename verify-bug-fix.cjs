const { chromium } = require('./node_modules/playwright');
const path = require('path');

(async () => {
  const screenshotDir = path.join(__dirname, 'playwright-screenshots');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 }
  });
  const page = await context.newPage();

  // Collect console messages and errors
  const consoleMessages = [];
  const consoleErrors = [];
  page.on('console', msg => {
    const text = `[${msg.type()}] ${msg.text()}`;
    consoleMessages.push(text);
    if (msg.type() === 'error') consoleErrors.push(text);
  });
  page.on('pageerror', err => {
    consoleErrors.push(`[pageerror] ${err.message}`);
  });

  console.log('Step 1: Navigating to http://localhost:5173 ...');
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle', timeout: 30000 });

  // Step 2: Take initial screenshot - button should show "▶ 播放"
  console.log('Step 2: Taking initial screenshot...');
  await page.screenshot({ path: path.join(screenshotDir, '1-initial.png'), fullPage: true });

  // Check the button text
  let playButtonText = '';
  try {
    // Try to find the play button
    const playButton = await page.locator('button').filter({ hasText: /播放|加载中/ }).first();
    playButtonText = await playButton.textContent({ timeout: 5000 });
    console.log(`  Play button text: "${playButtonText.trim()}"`);
    if (playButtonText.includes('▶') && playButtonText.includes('播放') && !playButtonText.includes('加载中')) {
      console.log('  PASS: Button shows "▶ 播放" (bug fix confirmed - not "加载中...")');
    } else if (playButtonText.includes('加载中')) {
      console.log('  FAIL: Button shows "加载中..." - bug fix NOT confirmed');
    } else {
      console.log('  INFO: Button text is: ' + playButtonText.trim());
    }
  } catch (e) {
    console.log('  WARNING: Could not find play button:', e.message);
    // Try to get all button texts
    const allButtons = await page.locator('button').allTextContents();
    console.log('  All buttons found:', allButtons);
  }

  // Step 3: Click the play button
  console.log('Step 3: Clicking the blue Play button...');
  try {
    const playButton = await page.locator('button').filter({ hasText: /播放|加载中/ }).first();
    await playButton.click();
    console.log('  Clicked play button');
  } catch (e) {
    console.log('  ERROR clicking play button:', e.message);
    // Try clicking by finding blue button
    try {
      await page.locator('button').first().click();
      console.log('  Clicked first button as fallback');
    } catch (e2) {
      console.log('  ERROR:', e2.message);
    }
  }

  // Step 4: Take screenshot immediately after clicking - should show "加载中..."
  await page.waitForTimeout(500);
  console.log('Step 4: Taking screenshot immediately after click...');
  await page.screenshot({ path: path.join(screenshotDir, '2-after-click.png'), fullPage: true });

  let afterClickText = '';
  try {
    const allButtonTexts = await page.locator('button').allTextContents();
    console.log('  All button texts after click:', allButtonTexts);
    const loadingButtons = allButtonTexts.filter(t => t.includes('加载中'));
    if (loadingButtons.length > 0) {
      console.log('  PASS: Button shows "加载中..." while loading audio');
    } else {
      console.log('  INFO: Loading state not captured (may have been too fast or too slow)');
    }
  } catch (e) {
    console.log('  WARNING:', e.message);
  }

  // Step 5: Wait 10-15 seconds for audio to load from CDN
  console.log('Step 5: Waiting 15 seconds for audio to load from CDN...');
  await page.waitForTimeout(15000);

  // Step 6: Take screenshot - button should change back to "▶ 播放" and answer grid should be enabled
  console.log('Step 6: Taking screenshot after audio load...');
  await page.screenshot({ path: path.join(screenshotDir, '3-after-load.png'), fullPage: true });

  let afterLoadButtonTexts = [];
  try {
    afterLoadButtonTexts = await page.locator('button').allTextContents();
    console.log('  All button texts after load:', afterLoadButtonTexts);

    const playingButton = afterLoadButtonTexts.find(t => t.includes('播放中'));
    const readyButton = afterLoadButtonTexts.find(t => t.includes('▶') && t.includes('播放'));
    if (playingButton) {
      console.log('  INFO: Button shows "播放中..." (currently playing)');
    } else if (readyButton) {
      console.log('  INFO: Button shows "▶ 播放" (returned to ready state)');
    }

    // Check if answer grid is enabled
    const chordButtons = ['大七', '小七', '属七', '减七'];
    for (const chord of chordButtons) {
      try {
        const btn = page.locator('button').filter({ hasText: chord }).first();
        const isDisabled = await btn.isDisabled({ timeout: 2000 });
        const isVisible = await btn.isVisible({ timeout: 2000 });
        console.log(`  Chord button "${chord}": visible=${isVisible}, disabled=${isDisabled}`);
      } catch (e) {
        console.log(`  Chord button "${chord}": not found`);
      }
    }
  } catch (e) {
    console.log('  WARNING:', e.message);
  }

  // Step 7: Click one of the chord type buttons if enabled
  console.log('Step 7: Attempting to click "大七" chord button...');
  try {
    const daQiBtn = page.locator('button').filter({ hasText: '大七' }).first();
    const isDisabled = await daQiBtn.isDisabled({ timeout: 3000 });
    if (!isDisabled) {
      await daQiBtn.click();
      console.log('  Clicked "大七" button');
      await page.waitForTimeout(1000);
    } else {
      console.log('  "大七" button is disabled, skipping click');
      // Try anyway
      await daQiBtn.click({ force: true });
      console.log('  Force-clicked "大七" button');
      await page.waitForTimeout(1000);
    }
  } catch (e) {
    console.log('  WARNING clicking 大七:', e.message);
    // Try any chord button
    const chordButtons = ['大七', '小七', '属七', '减七'];
    for (const chord of chordButtons) {
      try {
        const btn = page.locator('button').filter({ hasText: chord }).first();
        const visible = await btn.isVisible({ timeout: 1000 });
        if (visible) {
          await btn.click();
          console.log(`  Clicked "${chord}" as fallback`);
          await page.waitForTimeout(1000);
          break;
        }
      } catch (e2) {
        // continue
      }
    }
  }

  // Step 8: Take final screenshot showing feedback
  console.log('Step 8: Taking final screenshot showing feedback...');
  await page.screenshot({ path: path.join(screenshotDir, '4-final-feedback.png'), fullPage: true });

  // Get final button states
  try {
    const finalButtonTexts = await page.locator('button').allTextContents();
    console.log('  Final button texts:', finalButtonTexts);
  } catch (e) {
    console.log('  WARNING:', e.message);
  }

  // Summary of console errors
  console.log('\n=== CONSOLE ERRORS ===');
  if (consoleErrors.length === 0) {
    console.log('No console errors detected.');
  } else {
    consoleErrors.forEach(e => console.log(' ', e));
  }

  console.log('\n=== ALL CONSOLE MESSAGES (last 20) ===');
  const last20 = consoleMessages.slice(-20);
  last20.forEach(m => console.log(' ', m));

  console.log('\n=== SCREENSHOTS SAVED ===');
  console.log('  1-initial.png - Initial page state');
  console.log('  2-after-click.png - After clicking play button');
  console.log('  3-after-load.png - After 15s wait for audio load');
  console.log('  4-final-feedback.png - After clicking chord button');

  await browser.close();
})();
