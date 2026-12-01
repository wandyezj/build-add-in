import { test, expect, Page } from "@playwright/test";
import { navigateToPage } from "./navigateToPage";
import {
    getId,
    idEditButtonCopyToClipboard,
    idEditButtonOpen,
    idEditButtonOpenSnip,
    idEditOpenSnipButtonNewSnip,
} from "../src/components/id";
import { Snip } from "../src/core/snip/Snip";

const editPageUrl = "edit.html";
const editPageTitle = "Edit";

test("edit page basic", async ({ browser }) => {
    // Use id attribute for test selectors

    const page = await navigateToPage(browser, editPageUrl, editPageTitle, {
        settings: JSON.stringify({
            snipExportFormat: "json",
        }),
    });
    await expect(page).toHaveTitle(editPageTitle);

    // Navigate to the Local Snips Drawer and create a new snip
    await page.getByTestId(getId(idEditButtonOpen)).click();
    await page.getByTestId(getId(idEditButtonOpenSnip)).click();
    await page.getByTestId(getId(idEditOpenSnipButtonNewSnip)).click();

    // Open the new snip
    await page.getByText("New Snip").first().click();
    const currentSnip = await getCurrentSnipToRun(page);
    expect(currentSnip.name).toBe("New Snip");

    // Copy to clipboard
    await page.getByTestId(getId(idEditButtonCopyToClipboard)).click();
    const clipboardText = await page.evaluate(() => {
        return navigator.clipboard.readText();
    });
    const clipboardSnip = JSON.parse(clipboardText) as Snip;
    expect(clipboardSnip.name).toBe(currentSnip.name);
    expect(currentSnip.files.libraries.content).not.toContain("build.js");
});

test("edit page default snip includes build library when enabled", async ({ browser }) => {
    const page = await navigateToPage(browser, editPageUrl, editPageTitle, {
        settings: JSON.stringify({
            enableDefaultSnipBuildLibrary: true,
        }),
    });
    await expect(page).toHaveTitle(editPageTitle);

    await page.getByTestId(getId(idEditButtonOpen)).click();
    await page.getByTestId(getId(idEditButtonOpenSnip)).click();
    await page.getByTestId(getId(idEditOpenSnipButtonNewSnip)).click();

    await page.getByText("New Snip").first().click();
    const currentSnip = await getCurrentSnipToRun(page);
    expect(currentSnip.files.libraries.content).toContain("https://wandyezj.github.io/build-add-in/library/build.js");
    expect(currentSnip.files.libraries.content).toContain("https://wandyezj.github.io/build-add-in/library/build.d.ts");
});

async function getCurrentSnipToRun(page: Page) {
    // way to view local storage.
    const snipJson = await page.evaluate(() => {
        return window.localStorage.getItem("currentSnipToRun");
    });

    if (snipJson === null) {
        throw new Error("currentSnipToRun is null");
    }

    const snip = JSON.parse(snipJson) as Snip;
    return snip;
}
