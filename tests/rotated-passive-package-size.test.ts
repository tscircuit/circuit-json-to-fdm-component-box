import { expect, test } from "bun:test"
import type { CircuitJson } from "circuit-json"
import { extractComponentGroups } from "../lib/extract-component-groups"

test("groups rotated and float-drifted same-package passives while keeping unmeasured 0x0 parts separate", () => {
  const circuitJson: CircuitJson = [
    {
      type: "source_component",
      source_component_id: "src_r1",
      name: "R1",
      ftype: "simple_resistor",
      resistance: 10000,
    },
    {
      type: "source_component",
      source_component_id: "src_r2",
      name: "R2",
      ftype: "simple_resistor",
      resistance: 10000,
    },
    {
      type: "source_component",
      source_component_id: "src_r3",
      name: "R3",
      ftype: "simple_resistor",
      resistance: 10000,
    },
    {
      type: "source_component",
      source_component_id: "src_r4",
      name: "R4",
      ftype: "simple_resistor",
      resistance: 10000,
    },
    {
      type: "source_component",
      source_component_id: "src_r5",
      name: "R5",
      ftype: "simple_resistor",
      resistance: 10000,
    },
    {
      type: "pcb_component",
      pcb_component_id: "pcb_r1",
      source_component_id: "src_r1",
      center: { x: 0, y: 0 },
      layer: "top",
      rotation: 0,
      width: 1.5600000000000023,
      height: 0.64,
      obstructs_within_bounds: true,
    },
    {
      type: "pcb_component",
      pcb_component_id: "pcb_r2",
      source_component_id: "src_r2",
      center: { x: 5, y: 0 },
      layer: "top",
      rotation: 90,
      width: 0.64,
      height: 1.5599999999999987,
      obstructs_within_bounds: true,
    },
    {
      type: "pcb_component",
      pcb_component_id: "pcb_r3",
      source_component_id: "src_r3",
      center: { x: 10, y: 0 },
      layer: "top",
      rotation: 0,
      width: 1.56,
      height: 0.64,
      obstructs_within_bounds: true,
    },
    {
      type: "pcb_component",
      pcb_component_id: "pcb_r4",
      source_component_id: "src_r4",
      center: { x: 15, y: 0 },
      layer: "top",
      rotation: 0,
      width: 0,
      height: 0,
      obstructs_within_bounds: true,
    },
    {
      type: "pcb_component",
      pcb_component_id: "pcb_r5",
      source_component_id: "src_r5",
      center: { x: 20, y: 0 },
      layer: "top",
      rotation: 0,
      width: 0,
      height: 0,
      obstructs_within_bounds: true,
    },
  ]

  const groups = extractComponentGroups(circuitJson)
  expect(groups.map((g) => g.referenceDesignators)).toEqual([
    ["R1", "R2", "R3"],
    ["R4"],
    ["R5"],
  ])
})
