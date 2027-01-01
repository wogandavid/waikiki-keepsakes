// A slow hula, shared by her and the dancers: s runs from -1 (arms flowing to the right) to 1 (to the left), w is a little wave in the hands.
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
export function hula(s, w = 0) {
  const k = (s + 1) / 2, a = Math.abs(s), lift = .07 * (1 - a), out = [.60, 1.18 + .05 * w, .20], fold = [.10, 1.15 - .03 * w, .30], m = q => [-q[0], q[1], q[2]];
  return { hip: [.065 * s, -.055 - .02 * a, 0], hipR: [0, .06 * s, .13 * s], spine: [.02, .04 * s, -.10 * s], chest: [-.02, .08 * s, -.03 * s], neck: [0, .14 * s, 0], head: [.06 - .10 * a, .42 * s, .06 * s],
    armL: { to: mix(m(fold), out, k).map((v, i) => i === 1 ? v - lift : v), pole: [.9, -.8, -.2] }, armR: { to: mix(m(out), fold, k).map((v, i) => i === 1 ? v - lift : v), pole: [-.9, -.8, -.2] }, handL: [-.2 + .35 * w, 0, .2 * w], handR: [-.2 - .35 * w, 0, .2 * w],
    legL: { to: [.095, .082 + .035 * Math.max(0, -s), .02], pole: [.25, .1, 1] }, legR: { to: [-.095, .082 + .035 * Math.max(0, s), .02], pole: [-.25, .1, 1] }, footL: [.3 * Math.max(0, -s), .12, 0], footR: [.3 * Math.max(0, s), -.12, 0] };
}
export const NH = 9; // steps of the sway in the crowd's pose table
const band = (x, y) => ({ hip: [.01, -.006, 0], hipR: [0, 0, .03], chest: [.02, .05, 0], head: [.12, .12, 0], armL: { to: [.33, 1.14, .24], pole: [.8, -.9, -.2] }, armR: { to: [-.07 + x, 1.03 + y, .25], pole: [-.9, -.7, -.3] }, legL: [.03, .06, .05], legR: [.05, .10, .10] });
export const hulaPoses = () => ({ ...Object.fromEntries(Array.from({ length: NH }, (_, i) => ['hula' + i, hula(i / (NH - 1) * 2 - 1, i % 2 ? .6 : -.6)])), uke1: band(0, .05), uke2: band(.03, -.06), sing1: { chest: [-.05, 0, 0], head: [-.10, 0, .05], armL: [.55, .5, .9], armR: { to: [-.03, 1.20, .20], pole: [-.9, -.8, 0] }, legL: [.02, .07, .04], legR: [.03, .07, .05] }, sing2: { hip: [.03, -.01, 0], chest: [-.03, .08, .03], head: [-.06, .1, -.05], armL: [.75, .75, .7], armR: { to: [-.03, 1.18, .21], pole: [-.9, -.8, 0] }, legL: [.02, .07, .04], legR: [.06, .09, .12] } });
