"use strict";

// Development-only browser check. Requires playwright-core and an installed browser.
// BROWSER_PATH can select a browser; NODE_PATH can point to existing test dependencies.
const assert = require("node:assert/strict");
const {chromium} = require("playwright-core");
const base = process.env.READING_ROOM_URL || "http://127.0.0.1:8000";
const key = "n2-reading-room.flashcards.v1";

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    headless: true
  });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const count = async () => Number(await page.locator("#flashcard-count").textContent());
    const clickWord = async (text, options = {}) => page.locator(".reading .word").filter({hasText: new RegExp("^" + text + "$")}).first().click(options);
    const openDeck = async () => {
      await page.locator("#flashcards-link").click();
      await page.locator("#flashcards").waitFor({state:"visible"});
      assert.equal(await page.locator(".workspace").isVisible(), false);
    };
    await page.goto(base);
    await clickWord("検討");
    assert.equal(await count(), 0, "Normal click should only open vocabulary help");
    await clickWord("検討", {modifiers:["Alt"]});
    assert.equal(await count(), 1);
    assert.ok(await page.locator(".reading .word.saved-word").count());
    await clickWord("検討", {modifiers:["Alt"]});
    assert.equal(await count(), 1, "Duplicate capture should not duplicate cards");
    await page.getByRole("button", {name:"Vocabulary hints"}).click();
    await clickWord("方法", {modifiers:["Alt"]});
    assert.equal(await count(), 2, "Capture should work with hints hidden");
    await openDeck();
    assert.equal(await page.locator(".study-prompt").textContent(), "検討");
    assert.equal(await page.locator("#study-answer").isVisible(), false);
    await page.keyboard.press("Space");
    assert.equal(await page.locator(".study-translation").textContent(), "consideration or examination");
    assert.equal(await page.locator("#study-answer").isVisible(), true);
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.locator(".study-prompt").textContent(), "方法");
    assert.equal(await page.locator("#study-answer").isVisible(), false);
    await page.getByRole("button", {name:"English → JP", exact:true}).click();
    assert.equal(await page.locator(".study-prompt").textContent(), "consideration or examination");
    await page.getByRole("button", {name:"Show answer", exact:true}).click();
    assert.equal(await page.locator(".study-translation").textContent(), "検討");
    await page.getByRole("button", {name:"JP ↔ JP · Simple Japanese", exact:true}).click();
    await page.getByRole("button", {name:"Show answer", exact:true}).click();
    assert.equal(await page.locator(".study-translation").textContent(), "よく調べて考えること");
    await page.getByRole("button", {name:/Direction:/}).click();
    assert.equal(await page.locator(".study-prompt").textContent(), "よく調べて考えること");
    await page.getByRole("button", {name:"Show answer", exact:true}).click();
    assert.equal(await page.locator(".study-translation").textContent(), "検討");
    const entry = page.locator(".saved-entry").filter({has:page.locator("summary strong", {hasText:"検討"})});
    await entry.locator("summary").click();
    await entry.getByLabel("Simple Japanese meaning / easier synonym").fill("よく考えること");
    await entry.getByRole("button", {name:"Save meanings"}).click();
    await page.reload();
    await page.locator("#flashcards").waitFor({state:"visible"});
    assert.equal(await count(), 2, "Cards survive a reload directly on the deck route");
    await page.getByLabel("Find a saved word").fill("検討");
    assert.equal(await page.locator(".saved-entry").count(), 1);
    await page.getByLabel("Find a saved word").fill("no-such-word");
    assert.equal(await page.locator(".saved-entry").count(), 0);
    await page.getByLabel("Find a saved word").fill("");
    const stored = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
    assert.equal(stored.find(card => card.word === "検討").japanese, "よく考えること");
    await page.locator("#reading-link").click();
    await page.locator(".reading").waitFor({state:"visible"});
    assert.equal(await page.locator("#flashcards").isVisible(), false);
    const plainWord = page.locator(".reading .capture-word").first();
    const plainText = await plainWord.textContent();
    await plainWord.click({modifiers:["Alt"]});
    assert.equal(await count(), 3, "Unannotated Japanese can also be captured");
    await openDeck();
    const plainEntry = page.locator(".saved-entry").filter({has:page.locator("summary strong", {hasText:plainText})}).first();
    await plainEntry.locator("summary").click();
    await plainEntry.getByLabel("English meaning", {exact:true}).fill("test meaning");
    await plainEntry.getByLabel("Simple Japanese meaning / easier synonym").fill("やさしい説明");
    await plainEntry.getByRole("button", {name:"Save meanings"}).click();
    await plainEntry.locator("summary").click();
    await plainEntry.getByRole("button", {name:"Remove", exact:true}).click();
    assert.equal(await count(), 2);
    await page.reload();
    assert.equal(await count(), 2, "Removal survives reload");
    await page.getByRole("button", {name:"Show answer", exact:true}).click();
    await page.getByRole("link", {name:"Read in context ↗"}).click();
    await page.locator(".reading").waitFor({state:"visible"});
    await page.getByRole("button", {name:"Vocabulary hints"}).click();
    const keyboardWord = page.locator(".reading .word").filter({hasText:/^集団$/}).first();
    await keyboardWord.focus();
    await keyboardWord.press("Alt+Enter");
    assert.equal(await count(), 3, "Focused vocabulary supports Alt+Enter");
    for (const width of [375, 320]) {
      await page.setViewportSize({width, height:812});
      await openDeck();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, "Deck should fit a " + width + "px viewport");
      if (await page.locator("#study-answer").isHidden()) await page.locator(".flip-answer").click();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    }
    const blocked = await browser.newContext();
    await blocked.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error("storage unavailable"); }; });
    const blockedPage = await blocked.newPage();
    await blockedPage.goto(base);
    await blockedPage.locator(".reading .word").first().click({modifiers:["Alt"]});
    assert.match(await blockedPage.locator("#save-notice").textContent(), /this tab only/);
    await blockedPage.locator("#flashcards-link").click();
    await blockedPage.locator(".storage-warning").waitFor({state:"visible"});
    const empty = await browser.newContext();
    const emptyPage = await empty.newPage();
    await emptyPage.goto(base + "/#flashcards");
    await emptyPage.locator(".deck-empty").waitFor({state:"visible"});
    await emptyPage.evaluate(key => localStorage.setItem(key, "invalid-json"), key);
    await emptyPage.reload();
    await emptyPage.locator(".storage-warning").waitFor({state:"visible"});

    // Every annotated English word must upgrade without changing any personal fields.
    const upgraded = await browser.newContext();
    const upgradedPage = await upgraded.newPage();
    upgradedPage.on("pageerror", error => errors.push(error.message));
    await upgradedPage.goto(base);
    const legacy = await upgradedPage.evaluate(() => {
      const words = new Map();
      for (const passage of Object.values(readingCollections).flatMap(collection => collection.items)) {
        for (const [kind, segments] of passage.blocks) for (const segment of kind === "table" ? segments.flat() : segments) {
          if (!Array.isArray(segment) || !segment[2]?.trim() || words.has(segment[0])) continue;
          words.set(segment[0], {word:segment[0], kana:segment[1], english:segment[2], japanese:"",
            context:"保存した文脈", sourceId:passage.id, sourceTitle:passage.en});
        }
      }
      const cards = [...words.values()];
      cards.find(card => card.word === "検討").japanese = "自分で編集した説明";
      cards.find(card => card.word === "朝日").japanese = "  ";
      cards.push({word:"自作の語", kana:"じさくのご", english:"my custom word", japanese:"",
        context:"自分の文脈", sourceId:cards[0].sourceId, sourceTitle:"My source"});
      return cards;
    });
    await upgradedPage.evaluate(({key, cards}) => localStorage.setItem(key, JSON.stringify(cards)), {key, cards:legacy});
    await upgradedPage.reload();
    const migrated = await upgradedPage.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
    assert.equal(migrated.length, legacy.length);
    for (let i = 0; i < migrated.length; i++) {
      const {japanese, ...fields} = migrated[i];
      const {japanese:oldJapanese, ...oldFields} = legacy[i];
      assert.deepEqual(fields, oldFields, "Upgrade preserves personal fields: " + fields.word);
      if (fields.word === "自作の語") assert.equal(japanese, "", "Unknown custom words remain editable");
      else assert.ok(japanese.trim(), "Premade meaning for " + fields.word);
      if (oldJapanese.trim()) assert.equal(japanese, oldJapanese, "Preserve custom Japanese explanations");
    }
    await upgradedPage.reload();
    assert.deepEqual(await upgradedPage.evaluate(key => JSON.parse(localStorage.getItem(key)), key), migrated, "Upgrades persist across reloads");

    const sampleWords = ["朝日", "行い", "熱中症対策", "香道", "神経信号", "思い込ま", "検討", "自作の語"];
    const sample = sampleWords.map(word => migrated.find(card => card.word === word));
    assert.ok(sample.every(Boolean));
    await upgradedPage.evaluate(({key, cards}) => localStorage.setItem(key, JSON.stringify(cards)), {key, cards:sample});
    await upgradedPage.reload();
    await upgradedPage.goto(base + "/#flashcards");
    assert.equal(await upgradedPage.locator(".study-progress").textContent(), "Card 1 of 8");
    await upgradedPage.getByRole("button", {name:"JP ↔ JP · Simple Japanese", exact:true}).click();
    assert.equal(await upgradedPage.locator(".study-progress").textContent(), "Card 1 of 7");
    for (const card of sample.slice(0, -1)) {
      assert.equal(await upgradedPage.locator(".study-prompt").textContent(), card.word);
      await upgradedPage.locator(".flip-answer").click();
      assert.equal(await upgradedPage.locator(".study-translation").textContent(), card.japanese);
      await upgradedPage.getByRole("button", {name:"Next →", exact:true}).click();
    }
    await upgradedPage.getByRole("button", {name:/Direction:/}).click();
    assert.equal(await upgradedPage.locator(".study-prompt").textContent(), sample[0].japanese);
    await upgradedPage.locator(".flip-answer").click();
    assert.equal(await upgradedPage.locator(".study-translation").textContent(), "朝日");

    // New captures outside the former small dictionary are ready immediately.
    const fresh = await browser.newContext();
    const freshPage = await fresh.newPage();
    await freshPage.goto(base);
    await freshPage.locator(".reading .word").filter({hasText:/^朝日$/}).first().click({modifiers:["Alt"]});
    const captured = await freshPage.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
    assert.equal(captured[0].japanese, sample[0].japanese);
    await freshPage.locator("#flashcards-link").click();
    await freshPage.getByRole("button", {name:"JP ↔ JP · Simple Japanese", exact:true}).click();
    assert.equal(await freshPage.locator(".study-progress").textContent(), "Card 1 of 1");
    assert.equal(await freshPage.locator(".deck-empty").count(), 0);

    const migrationBlocked = await browser.newContext();
    await migrationBlocked.addInitScript(({key, card}) => {
      localStorage.setItem(key, JSON.stringify([{...card, japanese:""}]));
      Storage.prototype.setItem = () => { throw new Error("storage unavailable"); };
    }, {key, card:sample[0]});
    const migrationBlockedPage = await migrationBlocked.newPage();
    await migrationBlockedPage.goto(base + "/#flashcards");
    await migrationBlockedPage.locator(".storage-warning").waitFor({state:"visible"});
    await migrationBlockedPage.getByRole("button", {name:"JP ↔ JP · Simple Japanese", exact:true}).click();
    await migrationBlockedPage.locator(".flip-answer").click();
    assert.equal(await migrationBlockedPage.locator(".study-translation").textContent(), sample[0].japanese, "Upgrade works in memory even when storage fails");
    assert.deepEqual(errors, [], "No uncaught browser errors");
    console.log("Passed: capture, duplicate protection, hidden hints, plain text, all study modes, reverse, keyboard, editing, search, removal, persistence, context navigation, mobile layouts, empty deck, storage failures, full vocabulary migration, custom explanation preservation, and premade Japanese captures.");
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
