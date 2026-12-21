// The porch is a shallow stage set. A dark vestibule backs the opening until
// the camera cuts to the separate interior, without exposing sky through it.
export function porch(scene, { box, rod, dot, egg, tip, bake }, flowers) {
  const cream = 0xffefcf,
    aqua = 0x128b97,
    dark = 0x20506a,
    wood = 0x974832;
  const left = -7,
    z = -7;
  const plank = (color, x, y, d, w, h, thickness, ...angles) =>
    box(color, left + x, y, z + d, w, h, thickness, ...angles);
  plank(0x623345, 0, 2, -2.48, 8.8, 4.2, 0.24);
  plank(0xb85a36, 0, 0.05, -1.04, 8.8, 0.1, 2.95);
  plank(0xffba56, 0, 0.115, -0.53, 2.2, 0.03, 1.6);
  plank(0x412636, 0, 3.88, -1.2, 2.6, 0.98, 2.4);
  // Inner window, chair rail, potted leaves and a striped runner visible inside.
  plank(wood, 0, 2, -2.34, 1.37, 1.62, 0.094);
  plank(cream, 0, 2, -2.235, 0.065, 1.4, 0.045);
  plank(cream, 0, 2, -2.235, 1.19, 0.065, 0.045);
  plank(wood, 0, 1.233, -2.191, 1.55, 0.12, 0.27);
  plank(0xb45939, 0, 0.59, -2.313, 2.63, 1.17, 0.08);
  plank(0xffba64, 0, 0.87, -2.224, 2.56, 0.084, 0.09);
  for (const s of [-1, 1]) {
    plank(0xef6240, s * 0.916, 0.136, -0.53, 0.14, 0.015, 1.6);
    const x = left + 0.954 * s;
    rod(aqua, x, 0.346, z - 1.84, 0.194, 0.52, 0.194);
    rod(dark, x, 0.556, z - 1.84, 0.222, 0.114, 0.222);
    for (const j of [-1, 0, 1])
      egg(j === 0 ? 0x9aba39 : 0x4db476, x + j * 0.128, 0.83, z - 1.84, 0.12, 0.37, 0.146, -j * 0.53);
  }
  plank(0xf99348, 0, 3.82, 0, 8.8, 0.84, 0.21);
  for (const s of [-1, 1]) {
    plank(0xf7af61, s * 2.85, 2.1, -1.31, 3.1, 4.2, 2.62);
    for (let i = 0; i < 11; i++)
      plank(i % 2 ? 0xffc375 : 0xfab764, s * 2.85, 0.2 + i * 0.38, 0.012, 3.08, 0.36, 0.05);
    plank(0xbb5c39, s * 2.85, 0.23, 0.1, 3.1, 0.46, 0.18);
    plank(cream, s * 4.31, 2.1, 0.12, 0.22, 4.2, 0.24);
    plank(wood, s * 1.47, 1.75, 0.07, 0.35, 3.5, 0.15);
    plank(cream, s * 1.43, 1.75, 0.17, 0.26, 3.5, 0.19);
    plank(dark, s * 1.43, 0.24, 0.19, 0.33, 0.48, 0.23);
    // Window trim, hinged shutters, muntins and sill.
    const cx = s * 3.04;
    plank(wood, cx, 2.16, 0.13, 1.64, 2.24, 0.16);
    for (const dir of [-1, 1]) {
      const shutter = cx + dir * 0.978;
      plank(aqua, shutter, 2.16, 0.19, 0.32, 2.02, 0.14);
      for (let i = 0; i < 8; i++)
        plank(0x59d2bd, shutter, 1.31 + 0.245 * i, 0.278, 0.265, 0.13, 0.074, -0.025);
      plank(cream, cx + dir * 0.724, 2.16, 0.243, 0.138, 2.14, 0.2);
      plank(cream, cx, 2.16 + dir * 1.015, 0.25, 1.66, 0.154, 0.21);
    }
    plank(cream, cx, 2.16, 0.28, 0.096, 2, 0.12);
    plank(cream, cx, 2.28, 0.28, 1.4, 0.096, 0.12);
    plank(wood, cx, 0.98, 0.25, 1.98, 0.24, 0.54);
    flowers(left + cx, z + 0.31, 1.05);
    // Veranda sconces.
    plank(wood, s * 1.858, 2.94, 0.18, 0.36, 0.06, 0.4);
    tip(dark, left + s * 1.858, 2.88, z + 0.39, 0.266, 0.286, 0.266);
    rod(wood, left + s * 1.858, 2.38, z + 0.39, 0.18, 0.102, 0.18);
  }
  plank(cream, 0, 3.56, 0.17, 3.43, 0.28, 0.28);
  plank(wood, 0, 4.1, 0.23, 9.3, 0.26, 0.29);
  for (let i = -10; i <= 10; i++) plank(cream, i * 0.451, 3.936, 0.227, 0.207, 0.262, 0.33);
  // Stepped bands of shingles and a smaller peaked canopy above the door.
  for (let i = 0; i < 6; i++) {
    const d = -0.48 * i + 0.56,
      y = 4.18 + 0.37 * i;
    plank(i % 2 ? 0x2777a2 : 0x2c87ac, 0, y, d, 9.5, 0.18, 0.78, 0, 0, 0.63);
    for (let j = -9; j <= 9; j++)
      dot(
        j % 2 ? 0x3695b2 : 0x388bab,
        left + j * 0.5,
        y - 0.13,
        z + d + 0.232,
        0.262,
        0.121,
        0.256,
        0,
        0,
        0.63,
      );
  }
  plank(0xb95a3a, 2.86, 5.23, -1.13, 0.92, 2.58, 0.95);
  for (const y of [5.53, 6.2, 6.53]) plank(wood, 2.86, y, -1.13, 1.07, 0.15, 1.1);
  for (const s of [-1, 1]) {
    plank(0xdc6742, s * 0.912, 4.03, 0.72, 2.23, 0.21, 1.34, -s * 0.5);
    plank(cream, s * 0.912, 4.04, 1.409, 2.27, 0.147, 0.12, -s * 0.5);
  }
  plank(wood, 0, 3.59, 0.86, 3.61, 0.122, 1.04);
  for (let i = -8; i <= 8; i++) {
    const h = 0.96 - 0.116 * Math.abs(i);
    plank(i % 2 ? 0x319bb0 : 0x3187a1, 0.206 * i, 3.57 + h * 0.5, 1.322, 0.208, h, 0.1);
  }
  dot(cream, left, 3.89, z + 1.401, 0.156, 0.117, 0.057);
  for (const j of [-1, 0, 1])
    dot(cream, left + j * 0.166, 4.138 - 0.068 * Math.abs(j), z + 1.401, 0.063, 0.078, 0.051, -j * 0.48);
  bake(scene);
  for (const s of [-1, 1]) {
    plank(0xffd078, s * 3.04, 2.16, 0.224, 1.43, 2, 0.04);
    rod(0xffce74, left + s * 1.858, 2.59, z + 0.39, 0.157, 0.36, 0.157);
  }
  plank(0xe6974a, 0, 2, -2.31, 1.11, 1.42, 0.07);
  const lights = bake(scene);
  lights.material.emissive.set(0xff9546);
  return (night) => {
    lights.material.emissiveIntensity = 0.32 + night * 0.95;
  };
}
