import { test, expect } from "@playwright/test";
import { mock } from "node:test";
import { pause } from "../../lib/pause";

test("pause resolves only after the specified delay", async () => {
    mock.timers.enable({ apis: ["setTimeout"] });
    try {
        let resolved = false;
        const promise = pause(100).then((value) => {
            resolved = true;
            return value;
        });

        mock.timers.tick(99);
        await new Promise<void>((resolve) => setImmediate(resolve));
        expect(resolved).toBe(false);

        mock.timers.tick(1);
        expect(await promise).toBeUndefined();
        expect(resolved).toBe(true);
    } finally {
        mock.timers.reset();
    }
});

test("pause with zero milliseconds still waits for a timer", async () => {
    mock.timers.enable({ apis: ["setTimeout"] });
    try {
        let resolved = false;
        const promise = pause(0).then(() => {
            resolved = true;
        });

        await new Promise<void>((resolve) => setImmediate(resolve));
        expect(resolved).toBe(false);

        mock.timers.tick(0);
        await promise;
        expect(resolved).toBe(true);
    } finally {
        mock.timers.reset();
    }
});

test("pause rejects when milliseconds is not an integer >= 0", async () => {
    await expect(pause(-1)).rejects.toThrow(
        "InvalidArgument: milliseconds must be an integer >= 0, received: number -1"
    );
    await expect(pause(1.5)).rejects.toThrow(
        "InvalidArgument: milliseconds must be an integer >= 0, received: number 1.5"
    );
    await expect(pause(Number.NaN)).rejects.toThrow(
        "InvalidArgument: milliseconds must be an integer >= 0, received: number NaN"
    );
    await expect(pause(Number.POSITIVE_INFINITY)).rejects.toThrow(
        "InvalidArgument: milliseconds must be an integer >= 0, received: number Infinity"
    );
});
