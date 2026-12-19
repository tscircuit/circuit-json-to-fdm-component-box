import { describe, expect, test } from "bun:test"
import { spawnSync } from "node:child_process"
import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { formatComponentGroupLabel } from "lib/format-component-group-label"
import { resolveFdmComponentBoxOptions } from "lib/resolve-options"
import { sampleCircuitJson } from "tests/fixtures/sample-circuit"

const cliPath = resolve(import.meta.dir, "../lib/cli.ts")

describe("formatComponentGroupLabel", () => {
  test("preserves leading zeros in compacted numeric ranges", () => {
    const label = formatComponentGroupLabel(
      ["R01", "R02", "R03", "R04", "R05"],
      {
        availableWidth: 16,
        availableHeight: 5,
        minimumStrokeWidth: 0.3,
      },
    )

    expect(label).toBe("R01-05")
  })

  test("does not strip leading zeros from a single refdes or collapse mixed zero-padded designators", () => {
    // Narrow enough that "R01" fails minimumStrokeWidth while "R1" would fit.
    expect(() =>
      formatComponentGroupLabel(["R01"], {
        availableWidth: 5.5,
        availableHeight: 5,
        minimumStrokeWidth: 0.35,
      }),
    ).toThrow("below minimumLabelStrokeWidth")

    // Mixed zero-padded and unpadded designators ("R01" and "R1") must not collapse to "R1".
    expect(() =>
      formatComponentGroupLabel(["R01", "R1"], {
        availableWidth: 10,
        availableHeight: 5,
        minimumStrokeWidth: 0.35,
      }),
    ).toThrow("below minimumLabelStrokeWidth")
    const mixedLabel = formatComponentGroupLabel(["R01", "R1"], {
      availableWidth: 15,
      availableHeight: 5,
      minimumStrokeWidth: 0.35,
    })
    expect(mixedLabel).toBe("R01+1")

    // Distinct groups ["R01".."R05"] and ["R1".."R5"] must not collide on the same compacted label.
    const resolved = resolveFdmComponentBoxOptions(
      [
        {
          componentKey: "zero-padded",
          referenceDesignators: ["R01", "R02", "R03", "R04", "R05"],
          quantity: 5,
        },
        {
          componentKey: "unpadded",
          referenceDesignators: ["R1", "R2", "R3", "R4", "R5"],
          quantity: 5,
        },
      ],
      {
        compartmentWidth: 20,
        labelBandDepth: 6.5,
        labelPadding: 1.5,
        minimumLabelStrokeWidth: 0.3,
      },
    )
    expect(resolved.compartments.map((c) => c.label)).toEqual([
      "R01-05",
      "R1-5",
    ])
  })
})

describe("CLI option parsing", () => {
  const runCli = (...args: string[]) =>
    spawnSync(process.execPath, [cliPath, ...args], { encoding: "utf8" })

  test("reports unknown trailing flags, prototype keys, and whitespace numeric values cleanly", () => {
    const dir = mkdtempSync(join(tmpdir(), "fdm-box-cli-"))
    try {
      const inputPath = join(dir, "in.json")
      const outputPath = join(dir, "out.3mf")
      writeFileSync(inputPath, JSON.stringify(sampleCircuitJson))

      const unknownTrailing = runCli(inputPath, outputPath, "--bogus")
      expect(unknownTrailing.status).toBe(1)
      expect(unknownTrailing.stderr).toContain("Unknown option: --bogus")

      const protoKey = runCli(inputPath, outputPath, "toString", "2")
      expect(protoKey.status).toBe(1)
      expect(protoKey.stderr).toContain("Unknown option: toString")

      const blankNumber = runCli(inputPath, outputPath, "--columns", "   ")
      expect(blankNumber.status).toBe(1)
      expect(blankNumber.stderr).toContain("Invalid number for --columns")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
