import { clamp, isOverdue, percent } from "../utils";

function assertEqual(actual: unknown, expected: unknown, name: string): void {
  if (actual === expected) {
    console.log(`PASS: ${name}`);
  } else {
    throw new Error(`FAIL: ${name}`);
  }
}

export function runUtilsTests(): void {
  assertEqual(clamp(15, 0, 10), 10, "clamp(15,0,10)===10");
  assertEqual(percent(3, 12), 25, "percent(3,12)===25");
  assertEqual(percent(0, 5), 0, "percent(0,5)===0");
  assertEqual(isOverdue("2000-01-01"), true, 'isOverdue("2000-01-01")===true');
  assertEqual(isOverdue(undefined), false, "isOverdue(undefined)===false");
}
