/**
 * Pause the specified number of milliseconds.
 * @param milliseconds - The number of milliseconds to wait.
 * @returns A promise that resolves when the pause is complete.
 *
 * @public
 */
export async function pause(milliseconds: number): Promise<void> {
    const valid = Number.isInteger(milliseconds) && milliseconds >= 0;
    if (!valid) {
        throw new Error(
            `InvalidArgument: milliseconds must be an integer >= 0, received: ${typeof milliseconds} ${milliseconds}`
        );
    }

    return new Promise<void>((resolve) => {
        setTimeout(resolve, milliseconds);
    });
}
