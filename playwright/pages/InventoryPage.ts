/**
 * INVENTORY PAGE OBJECT
 * ---------------------------------------------------------
 * Represents the product list page where multiple items
 * are displayed, and users can add items to the cart.
 *
 * Responsibilities:
 * - Validate product cards and details
 * - Add all products to the cart
 * - Navigate to the cart after adding items
 */

import { Page, expect } from '@playwright/test'
import { InventorySelectors } from '../selectors/inventory'

export class InventoryPage {
    constructor(private page: Page) {}

    /**
     * Returns all inventory item elements.
     */
    async getItems() {
        return this.page.getByTestId(InventorySelectors.item)
    }

    /**
     * Validates that the inventory list loads correctly
     * and that each item contains required UI elements.
     */
    async verifyProductList() {
        const items = this.page.getByTestId(InventorySelectors.item)

        // count() does not wait. Straight after the login click the list is not
        // rendered yet, so it returned 0 and the assertion below failed. Wait
        // for the first card with a web-first assertion before counting.
        await expect(items.first()).toBeVisible()
        const count = await items.count()

        expect(count).toBeGreaterThan(0)

        for (let i = 0; i < count; i++) {
            const item = items.nth(i)

            await expect(item.locator('img.inventory_item_img')).toBeVisible()
            await expect(item.getByTestId(InventorySelectors.itemDesc)).toBeVisible()
            await expect(item.getByTestId(InventorySelectors.itemPrice)).toContainText('$')
            // The image and title links carry role="button" too, so the role has
            // to be narrowed by name or the locator matches three elements.
            await expect(item.getByRole('button', { name: 'Add to cart' })).toBeVisible()
        }
    }

    /**
     * Adds all inventory items to the cart.
     *
     * @returns number of added items
     */
    async addAllItems() {
        const items = this.page.getByTestId(InventorySelectors.item)
        await expect(items.first()).toBeVisible()
        const count = await items.count()

        for (let i = 0; i < count; i++) {
            const item = items.nth(i)
            const addButton = item.getByRole('button', { name: 'Add to cart' })
            await addButton.click()
            await expect(item.getByRole('button', { name: 'Remove' })).toBeVisible()
        }

        return count
    }

    /**
     * Opens the cart and validates item count indicator.
     *
     * @param expectedCount - number of items expected in the cart
     */
    async goToCart(expectedCount: number) {
        const badge = this.page.getByTestId(InventorySelectors.cartBadge)
        await expect(badge).toHaveText(String(expectedCount))

        await this.page.getByTestId(InventorySelectors.cartLink).click()
        await expect(this.page).toHaveURL(/cart/)
    }
}
