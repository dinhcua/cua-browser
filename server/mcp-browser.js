const { chromium } = require('playwright');

class BrowserController {
  constructor() {
    this.browser = null;
    this.page = null;
    this.elementMap = new Map(); // Maps numeric IDs to element locators
  }

  async launch() {
    this.browser = await chromium.launch({ headless: true });
    const context = await this.browser.newContext({
      viewport: { width: 1280, height: 800 },
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    });
    this.page = await context.newPage();
  }

  async navigate(url) {
    if (url === 'about:blank') {
      await this.page.goto(url);
      return { url: this.page.url() };
    }
    if (!url.startsWith('http')) url = 'https://' + url;
    await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await this.page.waitForTimeout(1000);
    return { url: this.page.url() };
  }

  async screenshot() {
    const buffer = await this.page.screenshot({ type: 'jpeg', quality: 70 });
    return buffer.toString('base64');
  }

  async getAccessibilityTree() {
    // Build a simplified accessibility tree with numbered interactive elements
    this.elementMap.clear();
    let idCounter = 0;

    const tree = await this.page.evaluate(() => {
      const elements = [];
      const interactiveSelectors =
        'a, button, input, textarea, select, [role="button"], [role="link"], [role="textbox"], [role="searchbox"], [role="tab"], [role="menuitem"], [contenteditable="true"]';

      document.querySelectorAll(interactiveSelectors).forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        if (window.getComputedStyle(el).display === 'none') return;
        if (window.getComputedStyle(el).visibility === 'hidden') return;

        const tagName = el.tagName.toLowerCase();
        const role = el.getAttribute('role') || tagName;
        const name =
          el.getAttribute('aria-label') ||
          el.getAttribute('title') ||
          el.getAttribute('placeholder') ||
          el.textContent?.trim().substring(0, 100) ||
          '';
        const type = el.getAttribute('type') || '';
        const value = el.value || '';
        const href = el.getAttribute('href') || '';

        elements.push({
          tagName,
          role,
          name,
          type,
          value,
          href,
          rect: {
            x: Math.round(rect.x),
            y: Math.round(rect.y),
            width: Math.round(rect.width),
            height: Math.round(rect.height),
          },
        });
      });

      return elements;
    });

    // Assign IDs and store element info for later clicking
    const numberedTree = tree.map((el) => {
      const id = idCounter++;
      this.elementMap.set(id, {
        selector: null, // We'll use coordinates
        rect: el.rect,
      });
      return { id, ...el };
    });

    // Format as readable text
    const treeText = numberedTree
      .map((el) => {
        let desc = `[${el.id}] <${el.tagName}`;
        if (el.role !== el.tagName) desc += ` role="${el.role}"`;
        if (el.type) desc += ` type="${el.type}"`;
        desc += '>';
        if (el.name) desc += ` "${el.name}"`;
        if (el.value) desc += ` value="${el.value}"`;
        if (el.href) desc += ` href="${el.href}"`;
        return desc;
      })
      .join('\n');

    return { tree: treeText, elements: numberedTree };
  }

  async click(elementId) {
    const el = this.elementMap.get(elementId);
    if (!el) throw new Error(`Element ${elementId} not found`);
    const { rect } = el;
    const x = rect.x + rect.width / 2;
    const y = rect.y + rect.height / 2;
    await this.page.mouse.click(x, y);
    await this.page.waitForTimeout(1500);
    return { clicked: elementId };
  }

  async type(elementId, text) {
    const el = this.elementMap.get(elementId);
    if (!el) throw new Error(`Element ${elementId} not found`);
    const { rect } = el;
    const x = rect.x + rect.width / 2;
    const y = rect.y + rect.height / 2;
    await this.page.mouse.click(x, y);
    await this.page.waitForTimeout(300);
    // Clear existing text
    await this.page.keyboard.press('Meta+a');
    await this.page.keyboard.press('Backspace');
    await this.page.keyboard.type(text, { delay: 50 });
    return { typed: text, elementId };
  }

  async pressEnter() {
    await this.page.keyboard.press('Enter');
    await this.page.waitForTimeout(2000);
    return { pressed: 'Enter' };
  }

  async scroll(direction) {
    const delta = direction === 'down' ? 500 : -500;
    await this.page.mouse.wheel(0, delta);
    await this.page.waitForTimeout(500);
    return { scrolled: direction };
  }

  async getUrl() {
    return { url: this.page.url() };
  }

  async extractText() {
    const text = await this.page.evaluate(() => {
      // Get main content text
      const main = document.querySelector(
        'main, article, [role="main"], #content, .content, #mw-content-text'
      );
      if (main) return main.innerText.substring(0, 5000);
      return document.body.innerText.substring(0, 5000);
    });
    return { text };
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.page = null;
    }
  }
}

module.exports = BrowserController;
