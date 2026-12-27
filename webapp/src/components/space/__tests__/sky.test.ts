import {describe,expect,it} from "vitest";
import {projection, stars} from "../sky";

describe("Equatorial star chart",()=>{
  it("uses unique HIP identifiers and finite catalogue measurements",()=>{
    expect(new Set(stars.map(s=>s[0])).size).toBe(5044);
    expect(stars.every(s=>s.slice(0,5).every(Number.isFinite))).toBe(true);
    expect(stars.every(s=>Math.abs(s[2])<=90&&Math.abs(s[1])<=180)).toBe(true);
  });
  it("projects the target to center even across the RA seam",()=>{
    const project=projection({ra:359,dec:30,zoom:2},800,400);
    expect(project(-1,30)?.[0]).toBeCloseTo(400);
    expect(project(-1,30)?.[1]).toBeCloseTo(200);
    expect(project(179,-30)).toBeNull();
  });
  it("puts increasing RA to the left and north at the top",()=>{
    const project=projection({ra:0,dec:0,zoom:1},400,400);
    expect(project(1,0)![0]).toBeLessThan(200);
    expect(project(0,1)![1]).toBeLessThan(200);
  });
});
