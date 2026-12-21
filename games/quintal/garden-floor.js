import * as T from 'three';

// Paint a single atlas in garden coordinates. Tracks, petals, grass and
// occlusion are baked once, avoiding layers of transparent geometry.
export function gardenFloor(scene, rand, pick) {
  const sheet = document.createElement('canvas');
  sheet.width = 1536;
  sheet.height = 1024;
  const g = sheet.getContext('2d');
  g.scale(64, 64);
  g.translate(12, 10);
  const ellipse = (x, z, w, d, color, angle = 0) => {
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, z, w, d, angle, 0, Math.PI * 2);
    g.fill();
  };
  function stain(x, z, w, d, color) {
    g.save();
    g.translate(x, z);
    g.scale(w, d);
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color.slice(0, 7) + '00');
    ellipse(0, 0, 1, 1, grad);
    g.restore();
  }
  g.fillStyle = '#3f9a61';
  g.fillRect(-12, -10, 24, 16);
  stain(0, 0, 11, 10, '#aae352ff');
  for (let i = 0; i < 150; i++)
    stain(rand() * 22 - 11, rand() * 16 - 10, 2, 1.5, pick(['#c2e43b62', '#94c94075', '#50ad5d46']));
  for (let i = 0; i < 4600; i++) {
    const x = rand() * 24 - 12,
      z = rand() * 16 - 10,
      s = 0.012 + rand() ** 3 * 0.099;
    ellipse(x, z, s, s * 0.52, pick(['#ebff7337', '#feffae45', '#186a4926']), rand() - 0.5);
  }
  function trail(path, width) {
    g.lineCap = 'round';
    for (const [margin, color] of [
      [0.17, '#64943473'],
      [0.09, '#99643e8a'],
      [0, '#d5985c'],
      [-0.1, '#eabc76'],
      [-0.41, '#edc27a'],
    ]) {
      g.lineWidth = width + margin;
      g.strokeStyle = color;
      g.stroke(path);
    }
    for (let i = 0; i < 2200; i++) {
      const x = rand() * 18 - 8.8,
        z = rand() * 10 - 8;
      const s = rand() ** 3 * 0.075 + 0.014;
      if (g.isPointInStroke(path, 64 * (x + 12), 64 * (z + 10)))
        ellipse(x, z, s, s * 0.66, pick(['#ffebaa87', '#d8945478']));
    }
  }
  trail(
    new Path2D(
      'M -7,-8 C -7,-2 -6.3,1.5 -2.7,0.32 C -1,0.1 -.24,.29 .3,-.9 C 1.48,-4.4 7.78,-2.45 8.21,-6.04 L 8.44,-7',
    ),
    2.31,
  );
  // Flattened flagstones lead to the door.
  for (let i = 0; i < 10; i++) {
    const t = i * 0.1;
    const x = -7 + 3.86 * t ** 4 + 0.115 * Math.sin(i * 4);
    const z = -6.56 + 7.66 * t;
    for (const [offset, c] of [
      [0.056, '#ac6e48'],
      [0, '#ffe3ac'],
      [-0.065, pick(['#ebc290', '#f6d599', '#f7ce87'])],
    ]) {
      ellipse(x, z + offset, 0.66, 0.306, c, -0.68 * t * t);
    }
  }
  stain(0, 0.12, 2.6, 2.2, '#badf5952');
  stain(-7, -7, 5.1, 2.2, '#633549ae');
  function shade(x, z, w, d, strength = 0.36) {
    stain(
      x,
      z,
      w,
      d,
      '#103936' +
        Math.round(255 * strength)
          .toString(16)
          .padStart(2, '0'),
    );
  }
  function bake() {
    const map = new T.CanvasTexture(sheet);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    const floor = new T.Mesh(new T.PlaneGeometry(24, 16), new T.MeshLambertMaterial({ map }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = -2;
    scene.add(floor);
  }
  return { shade, bake };
}
