// ============================================================
// SPRITE & BACKDROP LIBRARY (ala Scratch)
// ============================================================

function getArtImage(svg) {
  window.__artCache = window.__artCache || new Map();
  let img = window.__artCache.get(svg);
  if (!img) {
    img = new Image();
    img.onload = () => { try { renderStage(); } catch (e) {} };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    window.__artCache.set(svg, img);
  }
  return img;
}

function svgDataUri(svg) {
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

const ASSET_LIBRARY = {"sprites":[{"id":"bear","name":"Beruang","tags":["Hewan"],"costumes":[{"name":"beruang","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><ellipse cx=\"36\" cy=\"93\" rx=\"11\" ry=\"6\" fill=\"#8a5a30\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"64\" cy=\"93\" rx=\"11\" ry=\"6\" fill=\"#8a5a30\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"50\" cy=\"72\" rx=\"25\" ry=\"23\" fill=\"#9c6b3f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"50\" cy=\"76\" rx=\"14\" ry=\"15\" fill=\"#e6c79c\"/><ellipse cx=\"24\" cy=\"70\" rx=\"7\" ry=\"13\" fill=\"#9c6b3f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\" transform=\"rotate(20 24 70)\"/><ellipse cx=\"76\" cy=\"70\" rx=\"7\" ry=\"13\" fill=\"#9c6b3f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\" transform=\"rotate(-20 76 70)\"/><circle cx=\"28\" cy=\"27\" r=\"10\" fill=\"#9c6b3f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"72\" cy=\"27\" r=\"10\" fill=\"#9c6b3f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"28\" cy=\"27\" r=\"4.5\" fill=\"#e0a678\"/><circle cx=\"72\" cy=\"27\" r=\"4.5\" fill=\"#e0a678\"/><circle cx=\"50\" cy=\"40\" r=\"26\" fill=\"#b07a48\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"50\" cy=\"49\" rx=\"13\" ry=\"10\" fill=\"#ecd2aa\"/><circle cx=\"40\" cy=\"34\" r=\"3.2\" fill=\"#2b1a10\"/><circle cx=\"60\" cy=\"34\" r=\"3.2\" fill=\"#2b1a10\"/><circle cx=\"41\" cy=\"33\" r=\"1\" fill=\"#fff\"/><circle cx=\"61\" cy=\"33\" r=\"1\" fill=\"#fff\"/><ellipse cx=\"50\" cy=\"45\" rx=\"5\" ry=\"3.5\" fill=\"#2b1a10\"/><path d=\"M50 48.5v3.5M43.5 53q6.5 4.5 13 0\" stroke=\"#2b1a10\" stroke-width=\"1.7\" fill=\"none\" stroke-linecap=\"round\"/></svg>"}]},{"id":"bat","name":"Kelelawar","tags":["Hewan"],"costumes":[{"name":"sayap-atas","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M41 52Q22 16 3 24Q10 36 11 46Q18 40 21 52Q27 46 31 58Q37 56 41 64Z\" fill=\"#8a8a98\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M41 52Q22 16 3 24Q10 36 11 46Q18 40 21 52Q27 46 31 58Q37 56 41 64Z\" fill=\"#8a8a98\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\" transform=\"translate(100 0) scale(-1 1)\"/><ellipse cx=\"50\" cy=\"58\" rx=\"11\" ry=\"17\" fill=\"#5b5b68\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><polygon points=\"40,34 37,15 48,27\" fill=\"#5b5b68\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><polygon points=\"60,34 63,15 52,27\" fill=\"#5b5b68\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"40\" r=\"12\" fill=\"#5b5b68\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"45\" cy=\"38\" r=\"3.4\" fill=\"#fff\"/><circle cx=\"55\" cy=\"38\" r=\"3.4\" fill=\"#fff\"/><circle cx=\"45.5\" cy=\"38.5\" r=\"1.6\" fill=\"#111\"/><circle cx=\"54.5\" cy=\"38.5\" r=\"1.6\" fill=\"#111\"/><ellipse cx=\"50\" cy=\"45\" rx=\"3\" ry=\"2.2\" fill=\"#ff7b9c\"/><path d=\"M46 48l1.5 3 2-2 2 2 1.5-3\" stroke=\"#fff\" stroke-width=\"1.2\" fill=\"#fff\"/></svg>"},{"name":"sayap-bawah","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M41 52Q26 66 5 82Q16 78 19 71Q25 78 29 71Q35 75 38 67Q41 64 41 60Z\" fill=\"#8a8a98\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M41 52Q26 66 5 82Q16 78 19 71Q25 78 29 71Q35 75 38 67Q41 64 41 60Z\" fill=\"#8a8a98\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\" transform=\"translate(100 0) scale(-1 1)\"/><ellipse cx=\"50\" cy=\"58\" rx=\"11\" ry=\"17\" fill=\"#5b5b68\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><polygon points=\"40,34 37,15 48,27\" fill=\"#5b5b68\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><polygon points=\"60,34 63,15 52,27\" fill=\"#5b5b68\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"40\" r=\"12\" fill=\"#5b5b68\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"45\" cy=\"38\" r=\"3.4\" fill=\"#fff\"/><circle cx=\"55\" cy=\"38\" r=\"3.4\" fill=\"#fff\"/><circle cx=\"45.5\" cy=\"38.5\" r=\"1.6\" fill=\"#111\"/><circle cx=\"54.5\" cy=\"38.5\" r=\"1.6\" fill=\"#111\"/><ellipse cx=\"50\" cy=\"45\" rx=\"3\" ry=\"2.2\" fill=\"#ff7b9c\"/><path d=\"M46 48l1.5 3 2-2 2 2 1.5-3\" stroke=\"#fff\" stroke-width=\"1.2\" fill=\"#fff\"/></svg>"}]},{"id":"beetle","name":"Kumbang","tags":["Hewan"],"costumes":[{"name":"kumbang-1","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M30 44L17 50M70 44L83 50\" stroke=\"#2b2230\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M30 58L11 64M70 58L89 64\" stroke=\"#2b2230\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M30 72L17 82M70 72L83 82\" stroke=\"#2b2230\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M42 22L34 8M58 22L66 8\" stroke=\"#2b2230\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"26\" r=\"11\" fill=\"#f2842a\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"45\" cy=\"24\" r=\"2.5\" fill=\"#fff\"/><circle cx=\"55\" cy=\"24\" r=\"2.5\" fill=\"#fff\"/><circle cx=\"45\" cy=\"24.5\" r=\"1.2\" fill=\"#111\"/><circle cx=\"55\" cy=\"24.5\" r=\"1.2\" fill=\"#111\"/><ellipse cx=\"50\" cy=\"60\" rx=\"24\" ry=\"30\" fill=\"#7b4fb3\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 32V90\" stroke=\"#2b2230\" stroke-width=\"1.6\"/><circle cx=\"38\" cy=\"54\" r=\"4.5\" fill=\"#f2c94c\"/><circle cx=\"62\" cy=\"54\" r=\"4.5\" fill=\"#f2c94c\"/><circle cx=\"39\" cy=\"72\" r=\"4\" fill=\"#f2c94c\"/><circle cx=\"61\" cy=\"72\" r=\"4\" fill=\"#f2c94c\"/></svg>"},{"name":"kumbang-2","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M30 44L11 50M70 44L89 50\" stroke=\"#2b2230\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M30 58L17 64M70 58L83 64\" stroke=\"#2b2230\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M30 72L11 82M70 72L89 82\" stroke=\"#2b2230\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M42 22L34 8M58 22L66 8\" stroke=\"#2b2230\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"26\" r=\"11\" fill=\"#f2842a\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"45\" cy=\"24\" r=\"2.5\" fill=\"#fff\"/><circle cx=\"55\" cy=\"24\" r=\"2.5\" fill=\"#fff\"/><circle cx=\"45\" cy=\"24.5\" r=\"1.2\" fill=\"#111\"/><circle cx=\"55\" cy=\"24.5\" r=\"1.2\" fill=\"#111\"/><ellipse cx=\"50\" cy=\"60\" rx=\"24\" ry=\"30\" fill=\"#7b4fb3\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 32V90\" stroke=\"#2b2230\" stroke-width=\"1.6\"/><circle cx=\"38\" cy=\"54\" r=\"4.5\" fill=\"#f2c94c\"/><circle cx=\"62\" cy=\"54\" r=\"4.5\" fill=\"#f2c94c\"/><circle cx=\"39\" cy=\"72\" r=\"4\" fill=\"#f2c94c\"/><circle cx=\"61\" cy=\"72\" r=\"4\" fill=\"#f2c94c\"/></svg>"}]},{"id":"fish","name":"Ikan","tags":["Hewan"],"costumes":[{"name":"ikan-1","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M22 50L4 30Q10 50 4 70Z\" fill=\"#ff8a3d\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M40 30Q52 12 62 30Z\" fill=\"#ff8a3d\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"55\" cy=\"50\" rx=\"34\" ry=\"22\" fill=\"#ffa64d\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M40 34Q34 50 40 66M52 30Q46 50 52 70\" stroke=\"#ff7a1a\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M58 60Q68 72 76 62Q70 58 58 60Z\" fill=\"#ff8a3d\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"74\" cy=\"44\" r=\"5.5\" fill=\"#fff\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"75.5\" cy=\"44\" r=\"2.6\" fill=\"#111\"/><path d=\"M86 55q-4 3-8 0\" stroke=\"#2b2230\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\"/></svg>"},{"name":"ikan-2","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M22 50L4 38Q10 50 4 62Z\" fill=\"#ff8a3d\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M40 30Q52 12 62 30Z\" fill=\"#ff8a3d\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"55\" cy=\"50\" rx=\"34\" ry=\"22\" fill=\"#ffa64d\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M40 34Q34 50 40 66M52 30Q46 50 52 70\" stroke=\"#ff7a1a\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M58 60Q68 72 76 62Q70 58 58 60Z\" fill=\"#ff8a3d\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"74\" cy=\"44\" r=\"5.5\" fill=\"#fff\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"75.5\" cy=\"44\" r=\"2.6\" fill=\"#111\"/><path d=\"M86 55q-4 3-8 0\" stroke=\"#2b2230\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\"/></svg>"}]},{"id":"frog","name":"Katak","tags":["Hewan"],"costumes":[{"name":"katak","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><ellipse cx=\"22\" cy=\"86\" rx=\"14\" ry=\"7\" fill=\"#4caf50\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"78\" cy=\"86\" rx=\"14\" ry=\"7\" fill=\"#4caf50\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"50\" cy=\"66\" rx=\"30\" ry=\"25\" fill=\"#66c05a\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"50\" cy=\"72\" rx=\"18\" ry=\"16\" fill=\"#c9f0a8\"/><circle cx=\"32\" cy=\"34\" r=\"12\" fill=\"#66c05a\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"68\" cy=\"34\" r=\"12\" fill=\"#66c05a\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"32\" cy=\"33\" r=\"7.5\" fill=\"#fff\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"68\" cy=\"33\" r=\"7.5\" fill=\"#fff\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"33\" cy=\"34\" r=\"3.6\" fill=\"#111\"/><circle cx=\"67\" cy=\"34\" r=\"3.6\" fill=\"#111\"/><path d=\"M34 58Q50 72 66 58\" stroke=\"#2b2230\" stroke-width=\"2.2\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"46\" cy=\"49\" r=\"1.3\" fill=\"#2b2230\"/><circle cx=\"54\" cy=\"49\" r=\"1.3\" fill=\"#2b2230\"/></svg>"}]},{"id":"bird","name":"Burung","tags":["Hewan"],"costumes":[{"name":"burung","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M20 50L2 38L6 56L0 68L22 62Z\" fill=\"#2f7fd6\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M44 84v8M56 84v8M40 93h10M52 93h10\" stroke=\"#f0a020\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\"/><ellipse cx=\"46\" cy=\"58\" rx=\"30\" ry=\"26\" fill=\"#4aa3ff\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"50\" cy=\"66\" rx=\"18\" ry=\"14\" fill=\"#d9eeff\"/><path d=\"M30 52Q42 40 56 56Q46 72 30 62Z\" fill=\"#2f7fd6\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"70\" cy=\"34\" r=\"18\" fill=\"#4aa3ff\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><polygon points=\"86,30 100,36 86,42\" fill=\"#ffb02e\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"74\" cy=\"30\" r=\"4.4\" fill=\"#fff\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"75.2\" cy=\"30.4\" r=\"2\" fill=\"#111\"/></svg>"}]},{"id":"apple","name":"Apel","tags":["Makanan"],"costumes":[{"name":"apel","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M50 30Q34 18 20 34Q8 52 24 78Q36 96 50 88Q64 96 76 78Q92 52 80 34Q66 18 50 30Z\" fill=\"#e53935\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 30Q48 20 54 12\" stroke=\"#6b4423\" stroke-width=\"3.5\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M54 22Q66 8 80 16Q72 30 54 22Z\" fill=\"#4caf50\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M26 42Q28 34 36 32\" stroke=\"#fff\" stroke-opacity=\".7\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/></svg>"}]},{"id":"banana","name":"Pisang","tags":["Makanan"],"costumes":[{"name":"pisang","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M20 22Q16 62 46 82Q66 92 86 78Q88 74 82 72Q52 72 38 40Q34 26 30 20Q24 14 20 22Z\" fill=\"#ffe14d\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M30 22Q34 52 56 70\" stroke=\"#e0b800\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M20 22Q22 12 30 12Q34 14 30 20Z\" fill=\"#7a5a2a\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M86 78Q90 76 88 72L82 72Z\" fill=\"#7a5a2a\"/></svg>"}]},{"id":"icecream","name":"Es Krim","tags":["Makanan"],"costumes":[{"name":"es-krim","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><polygon points=\"30,50 70,50 50,96\" fill=\"#e3b26b\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M38 60L58 60M42 70L56 70M36 52L58 82M64 52L42 82M46 52L58 74\" stroke=\"#b9843c\" stroke-width=\"1.4\" fill=\"none\"/><circle cx=\"50\" cy=\"42\" r=\"20\" fill=\"#ff9ec4\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M30 46Q50 62 70 46Q70 36 50 30Q30 36 30 46Z\" fill=\"#fff2d8\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"20\" r=\"6\" fill=\"#e53935\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 14Q52 6 58 4\" stroke=\"#4a7a2a\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/></svg>"}]},{"id":"cupcake","name":"Cupcake","tags":["Makanan"],"costumes":[{"name":"cupcake","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M22 56L30 92H70L78 56Z\" fill=\"#ffd166\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M34 56L38 92M46 56L47 92M58 56L57 92M68 56L64 92\" stroke=\"#e0a53a\" stroke-width=\"2\" fill=\"none\"/><ellipse cx=\"50\" cy=\"54\" rx=\"32\" ry=\"12\" fill=\"#ff9ec4\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"50\" cy=\"40\" rx=\"24\" ry=\"11\" fill=\"#ffb3d1\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"50\" cy=\"28\" rx=\"15\" ry=\"9\" fill=\"#ff9ec4\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"15\" r=\"6\" fill=\"#e53935\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"34\" y=\"34\" width=\"4\" height=\"2.4\" rx=\"1\" fill=\"#fff\" transform=\"rotate(20 36 35)\"/><rect x=\"58\" y=\"44\" width=\"4\" height=\"2.4\" rx=\"1\" fill=\"#4aa3ff\"/><rect x=\"42\" y=\"49\" width=\"4\" height=\"2.4\" rx=\"1\" fill=\"#ffd166\" transform=\"rotate(-20 44 50)\"/></svg>"}]},{"id":"ball","name":"Bola","tags":["Olahraga"],"costumes":[{"name":"bola","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><defs><radialGradient id=\"g\" cx=\"35%\" cy=\"30%\" r=\"75%\"><stop offset=\"0\" stop-color=\"#fff3a0\"/><stop offset=\".55\" stop-color=\"#ffc21a\"/><stop offset=\"1\" stop-color=\"#f29a00\"/></radialGradient></defs><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"url(#g)\" stroke=\"#d98200\" stroke-width=\"1.6\"/></svg>"}]},{"id":"basketball","name":"Bola Basket","tags":["Olahraga"],"costumes":[{"name":"bola-basket","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"#f28a1e\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M10 50H90M50 10V90M19 22Q40 50 19 78M81 22Q60 50 81 78\" stroke=\"#2b2230\" stroke-width=\"2\" fill=\"none\"/></svg>"}]},{"id":"baseball","name":"Bola Baseball","tags":["Olahraga"],"costumes":[{"name":"baseball","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"#fbf6ea\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M26 18Q40 50 26 82M74 18Q60 50 74 82\" stroke=\"#e53935\" stroke-width=\"2\" fill=\"none\"/><path d=\"M30 28l6 -2M33 38l7 -1M34 50h7M33 62l7 1M30 72l6 2M70 28l-6 -2M67 38l-7 -1M66 50h-7M67 62l-7 1M70 72l-6 2\" stroke=\"#e53935\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/></svg>"}]},{"id":"beachball","name":"Bola Pantai","tags":["Olahraga"],"costumes":[{"name":"bola-pantai","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><clipPath id=\"c\"><circle cx=\"50\" cy=\"50\" r=\"40\"/></clipPath><g clip-path=\"url(#c)\"><path d=\"M50 50L50.0 6.0A44 44 0 0 1 88.1 28.0Z\" fill=\"#e53935\"/><path d=\"M50 50L88.1 28.0A44 44 0 0 1 88.1 72.0Z\" fill=\"#ffd23f\"/><path d=\"M50 50L88.1 72.0A44 44 0 0 1 50.0 94.0Z\" fill=\"#4aa3ff\"/><path d=\"M50 50L50.0 94.0A44 44 0 0 1 11.9 72.0Z\" fill=\"#4caf50\"/><path d=\"M50 50L11.9 72.0A44 44 0 0 1 11.9 28.0Z\" fill=\"#ff8a3d\"/><path d=\"M50 50L11.9 28.0A44 44 0 0 1 50.0 6.0Z\" fill=\"#c060e0\"/></g><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"none\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"50\" r=\"6\" fill=\"#fff\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></svg>"}]},{"id":"soccer","name":"Sepak Bola","tags":["Olahraga"],"costumes":[{"name":"sepak-bola","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"#fff\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50.0 37.0L50.0 10.0M62.4 46.0L88.0 37.6M57.6 60.5L73.5 82.4M42.4 60.5L26.5 82.4M37.6 46.0L12.0 37.6\" stroke=\"#2b2230\" stroke-width=\"2\" fill=\"none\"/><polygon points=\"50.0,37.0 62.4,46.0 57.6,60.5 42.4,60.5 37.6,46.0\" fill=\"#2b2230\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></svg>"}]},{"id":"rocket","name":"Roket","tags":["Fantasi"],"costumes":[{"name":"roket-1","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M40 76Q50 96 60 76Z\" fill=\"#ff9a1a\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M44 76Q50 88 56 76Z\" fill=\"#ffe14d\"/><path d=\"M34 62L18 80L18 58L32 44Z\" fill=\"#e53935\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M66 62L82 80L82 58L68 44Z\" fill=\"#e53935\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 6Q72 24 68 74H32Q28 24 50 6Z\" fill=\"#f4f4fb\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 6Q64 18 67 40H33Q36 18 50 6Z\" fill=\"#e53935\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"52\" r=\"9\" fill=\"#7fd0ff\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"47\" cy=\"49\" r=\"2.6\" fill=\"#fff\" fill-opacity=\".8\"/></svg>"},{"name":"roket-2","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M40 76Q50 102 60 76Z\" fill=\"#ff9a1a\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M44 76Q50 94 56 76Z\" fill=\"#ffe14d\"/><path d=\"M34 62L18 80L18 58L32 44Z\" fill=\"#e53935\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M66 62L82 80L82 58L68 44Z\" fill=\"#e53935\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 6Q72 24 68 74H32Q28 24 50 6Z\" fill=\"#f4f4fb\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 6Q64 18 67 40H33Q36 18 50 6Z\" fill=\"#e53935\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"52\" r=\"9\" fill=\"#7fd0ff\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"47\" cy=\"49\" r=\"2.6\" fill=\"#fff\" fill-opacity=\".8\"/></svg>"}]},{"id":"ghost","name":"Hantu","tags":["Fantasi"],"costumes":[{"name":"hantu","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M20 90V46Q20 12 50 12Q80 12 80 46V90L70 80L60 90L50 80L40 90L30 80Z\" fill=\"#f6f6ff\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"40\" cy=\"44\" rx=\"5\" ry=\"7\" fill=\"#2b2230\"/><ellipse cx=\"60\" cy=\"44\" rx=\"5\" ry=\"7\" fill=\"#2b2230\"/><circle cx=\"41.5\" cy=\"41.5\" r=\"1.6\" fill=\"#fff\"/><circle cx=\"61.5\" cy=\"41.5\" r=\"1.6\" fill=\"#fff\"/><ellipse cx=\"50\" cy=\"60\" rx=\"6\" ry=\"8\" fill=\"#2b2230\"/><ellipse cx=\"31\" cy=\"55\" rx=\"5\" ry=\"3\" fill=\"#ffb3c6\"/><ellipse cx=\"69\" cy=\"55\" rx=\"5\" ry=\"3\" fill=\"#ffb3c6\"/></svg>"}]},{"id":"robot","name":"Robot","tags":["Fantasi"],"costumes":[{"name":"robot","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M50 14V4\" stroke=\"#2b2230\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"4\" r=\"3.6\" fill=\"#e53935\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"20\" y=\"52\" width=\"60\" height=\"34\" rx=\"6\" fill=\"#b8c2d6\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"6\" y=\"54\" width=\"12\" height=\"26\" rx=\"5\" fill=\"#97a3bb\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"82\" y=\"54\" width=\"12\" height=\"26\" rx=\"5\" fill=\"#97a3bb\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"68\" r=\"6\" fill=\"#ffd23f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"30\" y=\"86\" width=\"12\" height=\"9\" rx=\"2\" fill=\"#97a3bb\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"58\" y=\"86\" width=\"12\" height=\"9\" rx=\"2\" fill=\"#97a3bb\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"24\" y=\"14\" width=\"52\" height=\"38\" rx=\"9\" fill=\"#d5dcec\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"38\" cy=\"32\" r=\"7\" fill=\"#4aa3ff\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"62\" cy=\"32\" r=\"7\" fill=\"#4aa3ff\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"39.5\" cy=\"30.5\" r=\"2\" fill=\"#fff\"/><circle cx=\"63.5\" cy=\"30.5\" r=\"2\" fill=\"#fff\"/><path d=\"M38 44H62\" stroke=\"#2b2230\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></svg>"}]},{"id":"star","name":"Bintang","tags":["Fantasi"],"costumes":[{"name":"bintang","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><polygon points=\"50.0,10.0 61.2,38.6 91.8,40.4 68.1,59.9 75.9,89.6 50.0,73.0 24.1,89.6 31.9,59.9 8.2,40.4 38.8,38.6\" fill=\"#ffd23f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><polygon points=\"50.0,28.0 56.5,45.1 74.7,46.0 60.5,57.4 65.3,75.0 50.0,65.0 34.7,75.0 39.5,57.4 25.3,46.0 43.5,45.1\" fill=\"#ffe98a\"/></svg>"}]},{"id":"heart","name":"Hati","tags":["Fantasi"],"costumes":[{"name":"hati","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M50 88Q8 58 10 34Q12 14 30 14Q44 14 50 28Q56 14 70 14Q88 14 90 34Q92 58 50 88Z\" fill=\"#ef476f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M22 32Q24 24 32 22\" stroke=\"#fff\" stroke-opacity=\".75\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/></svg>"}]},{"id":"balloon","name":"Balon","tags":["Benda"],"costumes":[{"name":"balon","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M50 88Q56 96 48 100\" stroke=\"#555\" stroke-width=\"1.6\" fill=\"none\"/><polygon points=\"50,80 43,90 57,90\" fill=\"#1f7fd0\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 82Q14 62 16 36Q18 6 50 6Q82 6 84 36Q86 62 50 82Z\" fill=\"#2fb2ff\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M28 32Q30 20 40 16\" stroke=\"#fff\" stroke-opacity=\".75\" stroke-width=\"4.5\" fill=\"none\" stroke-linecap=\"round\"/></svg>"}]},{"id":"bell","name":"Lonceng","tags":["Benda","Musik"],"costumes":[{"name":"lonceng","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"12\" r=\"5\" fill=\"#e6a800\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 14Q22 16 22 56Q22 70 12 80H88Q78 70 78 56Q78 16 50 14Z\" fill=\"#ffd23f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M34 34Q36 22 46 20\" stroke=\"#fff\" stroke-opacity=\".7\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"86\" r=\"8\" fill=\"#e6a800\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></svg>"}]},{"id":"arrow","name":"Panah","tags":["Benda"],"costumes":[{"name":"panah","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M8 40H60V20L94 50L60 80V60H8Z\" fill=\"#ef476f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></svg>"}]},{"id":"crown","name":"Mahkota","tags":["Benda","Fantasi"],"costumes":[{"name":"mahkota","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M12 78L8 30L32 50L50 20L68 50L92 30L88 78Z\" fill=\"#ffd23f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"12\" y=\"74\" width=\"76\" height=\"12\" rx=\"3\" fill=\"#e6a800\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"8\" cy=\"28\" r=\"5\" fill=\"#ef476f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"18\" r=\"5\" fill=\"#4aa3ff\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"92\" cy=\"28\" r=\"5\" fill=\"#ef476f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"30\" cy=\"80\" r=\"3\" fill=\"#fff\"/><circle cx=\"50\" cy=\"80\" r=\"3\" fill=\"#fff\"/><circle cx=\"70\" cy=\"80\" r=\"3\" fill=\"#fff\"/></svg>"}]},{"id":"note","name":"Not Musik","tags":["Musik"],"costumes":[{"name":"not-musik","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M38 74V16L78 8V64\" stroke=\"#2b2230\" stroke-width=\"6\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M38 24L78 16\" stroke=\"#2b2230\" stroke-width=\"7\"/><ellipse cx=\"28\" cy=\"76\" rx=\"14\" ry=\"10\" fill=\"#8a5cf5\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\" transform=\"rotate(-18 28 76)\"/><ellipse cx=\"68\" cy=\"66\" rx=\"14\" ry=\"10\" fill=\"#8a5cf5\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\" transform=\"rotate(-18 68 66)\"/></svg>"}]},{"id":"sun","name":"Matahari","tags":["Alam"],"costumes":[{"name":"matahari","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M80.0 50.0L94.0 50.0\" stroke=\"#ffb400\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M76.0 65.0L88.1 72.0\" stroke=\"#ffb400\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M65.0 76.0L72.0 88.1\" stroke=\"#ffb400\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M50.0 80.0L50.0 94.0\" stroke=\"#ffb400\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M35.0 76.0L28.0 88.1\" stroke=\"#ffb400\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M24.0 65.0L11.9 72.0\" stroke=\"#ffb400\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M20.0 50.0L6.0 50.0\" stroke=\"#ffb400\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M24.0 35.0L11.9 28.0\" stroke=\"#ffb400\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M35.0 24.0L28.0 11.9\" stroke=\"#ffb400\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M50.0 20.0L50.0 6.0\" stroke=\"#ffb400\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M65.0 24.0L72.0 11.9\" stroke=\"#ffb400\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M76.0 35.0L88.1 28.0\" stroke=\"#ffb400\" stroke-width=\"5\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"50\" r=\"24\" fill=\"#ffd23f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"42\" cy=\"46\" r=\"2.6\" fill=\"#2b2230\"/><circle cx=\"58\" cy=\"46\" r=\"2.6\" fill=\"#2b2230\"/><path d=\"M40 56Q50 66 60 56\" stroke=\"#2b2230\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/></svg>"}]},{"id":"cloud","name":"Awan","tags":["Alam"],"costumes":[{"name":"awan","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M26 78Q6 78 8 60Q10 46 26 48Q28 28 48 28Q62 28 68 40Q90 36 92 58Q94 78 74 78Z\" fill=\"#f4faff\" stroke=\"#8fb8de\" stroke-width=\"2\" stroke-linejoin=\"round\"/></svg>"}]},{"id":"tree","name":"Pohon","tags":["Alam"],"costumes":[{"name":"pohon","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M44 96V58H56V96Z\" fill=\"#8a5a30\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"34\" r=\"26\" fill=\"#3fa34d\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"30\" cy=\"52\" r=\"18\" fill=\"#4caf50\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"70\" cy=\"52\" r=\"18\" fill=\"#4caf50\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"50\" r=\"18\" fill=\"#57b85f\"/><circle cx=\"38\" cy=\"30\" r=\"3.4\" fill=\"#e53935\"/><circle cx=\"60\" cy=\"42\" r=\"3.4\" fill=\"#e53935\"/><circle cx=\"46\" cy=\"52\" r=\"3.4\" fill=\"#e53935\"/></svg>"}]},{"id":"kid","name":"Anak","tags":["Orang"],"costumes":[{"name":"berdiri","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><rect x=\"38\" y=\"70\" width=\"10\" height=\"24\" rx=\"4\" fill=\"#ffcf9f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"52\" y=\"70\" width=\"10\" height=\"24\" rx=\"4\" fill=\"#ffcf9f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"41\" cy=\"95\" rx=\"9\" ry=\"4\" fill=\"#2f7fd6\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"59\" cy=\"95\" rx=\"9\" ry=\"4\" fill=\"#2f7fd6\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"30\" y=\"72\" width=\"40\" height=\"10\" rx=\"4\" fill=\"#3b4a8a\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M30 46Q30 42 36 42H64Q70 42 70 46V74H30Z\" fill=\"#ef476f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"16\" y=\"44\" width=\"12\" height=\"26\" rx=\"5\" fill=\"#ef476f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\" transform=\"rotate(10 22 44)\"/><rect x=\"72\" y=\"44\" width=\"12\" height=\"26\" rx=\"5\" fill=\"#ef476f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\" transform=\"rotate(-10 78 44)\"/><circle cx=\"50\" cy=\"26\" r=\"17\" fill=\"#ffcf9f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M33 24Q34 8 50 8Q66 8 67 24Q58 16 50 18Q42 16 33 24Z\" fill=\"#4a2c17\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"44\" cy=\"28\" r=\"2.4\" fill=\"#2b2230\"/><circle cx=\"56\" cy=\"28\" r=\"2.4\" fill=\"#2b2230\"/><path d=\"M44 34Q50 39 56 34\" stroke=\"#2b2230\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\"/></svg>"},{"name":"berjalan","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"200\" viewBox=\"0 0 100 100\"><path d=\"M42 70L28 92\" stroke=\"#2b2230\" stroke-width=\"12.4\" stroke-linecap=\"round\"/><path d=\"M42 70L28 92\" stroke=\"#ffcf9f\" stroke-width=\"9.6\" stroke-linecap=\"round\"/><path d=\"M58 70L72 92\" stroke=\"#2b2230\" stroke-width=\"12.4\" stroke-linecap=\"round\"/><path d=\"M58 70L72 92\" stroke=\"#ffcf9f\" stroke-width=\"9.6\" stroke-linecap=\"round\"/><ellipse cx=\"25\" cy=\"94\" rx=\"9\" ry=\"4\" fill=\"#2f7fd6\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"75\" cy=\"94\" rx=\"9\" ry=\"4\" fill=\"#2f7fd6\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"30\" y=\"72\" width=\"40\" height=\"10\" rx=\"4\" fill=\"#3b4a8a\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M30 46Q30 42 36 42H64Q70 42 70 46V74H30Z\" fill=\"#ef476f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"16\" y=\"44\" width=\"12\" height=\"26\" rx=\"5\" fill=\"#ef476f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\" transform=\"rotate(10 22 44)\"/><rect x=\"72\" y=\"44\" width=\"12\" height=\"26\" rx=\"5\" fill=\"#ef476f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\" transform=\"rotate(-10 78 44)\"/><circle cx=\"50\" cy=\"26\" r=\"17\" fill=\"#ffcf9f\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M33 24Q34 8 50 8Q66 8 67 24Q58 16 50 18Q42 16 33 24Z\" fill=\"#4a2c17\" stroke=\"#2b2230\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"44\" cy=\"28\" r=\"2.4\" fill=\"#2b2230\"/><circle cx=\"56\" cy=\"28\" r=\"2.4\" fill=\"#2b2230\"/><path d=\"M44 34Q50 39 56 34\" stroke=\"#2b2230\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\"/></svg>"}]}],"backdrops":[{"name":"Pantai","tags":["Luar Ruangan"],"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"960\" height=\"720\" viewBox=\"0 0 480 360\"><defs><linearGradient id=\"s\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7cc8ff\"/><stop offset=\"1\" stop-color=\"#e3f5ff\"/></linearGradient></defs><rect width=\"480\" height=\"360\" fill=\"url(#s)\"/><circle cx=\"405\" cy=\"70\" r=\"36\" fill=\"#ffd23f\"/><ellipse cx=\"110\" cy=\"70\" rx=\"46\" ry=\"16\" fill=\"#fff\" fill-opacity=\".9\"/><ellipse cx=\"140\" cy=\"60\" rx=\"30\" ry=\"14\" fill=\"#fff\" fill-opacity=\".9\"/><rect y=\"170\" width=\"480\" height=\"100\" fill=\"#2f9be0\"/><path d=\"M0 200Q30 190 60 200T120 200T180 200T240 200T300 200T360 200T420 200T480 200\" stroke=\"#8fd3ff\" stroke-width=\"4\" fill=\"none\"/><path d=\"M0 235Q30 225 60 235T120 235T180 235T240 235T300 235T360 235T420 235T480 235\" stroke=\"#8fd3ff\" stroke-width=\"4\" fill=\"none\"/><path d=\"M0 262Q120 240 240 262T480 250V360H0Z\" fill=\"#f3d9a0\"/><path d=\"M60 330l14-30 14 30Z\" fill=\"#ef476f\"/><path d=\"M60 330V344\" stroke=\"#7a5a2a\" stroke-width=\"3\"/><circle cx=\"380\" cy=\"318\" r=\"10\" fill=\"#ffb3c6\"/><circle cx=\"330\" cy=\"336\" r=\"6\" fill=\"#ffd166\"/></svg>"},{"name":"Hutan","tags":["Luar Ruangan"],"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"960\" height=\"720\" viewBox=\"0 0 480 360\"><rect width=\"480\" height=\"360\" fill=\"#cdeeb8\"/><rect y=\"250\" width=\"480\" height=\"110\" fill=\"#5aa84a\"/><rect x=\"53\" y=\"150\" width=\"14\" height=\"150\" fill=\"#7a5230\"/><circle cx=\"60\" cy=\"142\" r=\"50\" fill=\"#2e8b43\"/><circle cx=\"35\" cy=\"164\" r=\"35\" fill=\"#3aa055\"/><circle cx=\"85\" cy=\"164\" r=\"35\" fill=\"#3aa055\"/><rect x=\"163\" y=\"120\" width=\"14\" height=\"180\" fill=\"#7a5230\"/><circle cx=\"170\" cy=\"112\" r=\"58\" fill=\"#2e8b43\"/><circle cx=\"141\" cy=\"134\" r=\"40\" fill=\"#3aa055\"/><circle cx=\"199\" cy=\"134\" r=\"40\" fill=\"#3aa055\"/><rect x=\"293\" y=\"160\" width=\"14\" height=\"140\" fill=\"#7a5230\"/><circle cx=\"300\" cy=\"152\" r=\"48\" fill=\"#2e8b43\"/><circle cx=\"276\" cy=\"174\" r=\"33\" fill=\"#3aa055\"/><circle cx=\"324\" cy=\"174\" r=\"33\" fill=\"#3aa055\"/><rect x=\"403\" y=\"110\" width=\"14\" height=\"190\" fill=\"#7a5230\"/><circle cx=\"410\" cy=\"102\" r=\"60\" fill=\"#2e8b43\"/><circle cx=\"380\" cy=\"124\" r=\"42\" fill=\"#3aa055\"/><circle cx=\"440\" cy=\"124\" r=\"42\" fill=\"#3aa055\"/><ellipse cx=\"240\" cy=\"320\" rx=\"70\" ry=\"16\" fill=\"#4a9a3c\"/><circle cx=\"90\" cy=\"300\" r=\"7\" fill=\"#e53935\"/><circle cx=\"130\" cy=\"322\" r=\"6\" fill=\"#ffd23f\"/><circle cx=\"380\" cy=\"308\" r=\"7\" fill=\"#ef476f\"/></svg>"},{"name":"Kamar","tags":["Dalam Ruangan"],"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"960\" height=\"720\" viewBox=\"0 0 480 360\"><rect width=\"480\" height=\"360\" fill=\"#f8e3c2\"/><rect y=\"250\" width=\"480\" height=\"110\" fill=\"#b5835a\"/><path d=\"M0 250H480\" stroke=\"#8f6540\" stroke-width=\"4\"/><rect x=\"70\" y=\"50\" width=\"140\" height=\"120\" rx=\"6\" fill=\"#7fd0ff\" stroke=\"#fff\" stroke-width=\"8\"/><path d=\"M140 50V170M70 110H210\" stroke=\"#fff\" stroke-width=\"6\"/><circle cx=\"180\" cy=\"86\" r=\"14\" fill=\"#ffd23f\" fill-opacity=\".9\"/><rect x=\"300\" y=\"60\" width=\"90\" height=\"70\" fill=\"#fff\" stroke=\"#8a5a30\" stroke-width=\"7\"/><path d=\"M308 122l25-30 20 20 15-14 28 24Z\" fill=\"#5aa84a\"/><circle cx=\"360\" cy=\"84\" r=\"7\" fill=\"#ffd23f\"/><ellipse cx=\"240\" cy=\"305\" rx=\"130\" ry=\"26\" fill=\"#ef476f\"/><ellipse cx=\"240\" cy=\"305\" rx=\"98\" ry=\"18\" fill=\"#ff8fab\"/><rect x=\"410\" y=\"200\" width=\"34\" height=\"50\" rx=\"4\" fill=\"#c9773a\"/><circle cx=\"427\" cy=\"180\" r=\"24\" fill=\"#3aa055\"/><circle cx=\"410\" cy=\"196\" r=\"14\" fill=\"#4caf50\"/><circle cx=\"446\" cy=\"196\" r=\"14\" fill=\"#4caf50\"/></svg>"},{"name":"Luar Angkasa","tags":["Luar Angkasa"],"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"960\" height=\"720\" viewBox=\"0 0 480 360\"><defs><radialGradient id=\"a\" cx=\"50%\" cy=\"40%\" r=\"80%\"><stop offset=\"0\" stop-color=\"#1b1b4f\"/><stop offset=\"1\" stop-color=\"#05051a\"/></radialGradient></defs><rect width=\"480\" height=\"360\" fill=\"url(#a)\"/><circle cx=\"169\" cy=\"81\" r=\"2\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"28\" cy=\"41\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"302\" cy=\"33\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"48\" cy=\"226\" r=\"2\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"127\" cy=\"50\" r=\"2\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"427\" cy=\"293\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"326\" cy=\"325\" r=\"1\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"303\" cy=\"207\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"27\" cy=\"289\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"218\" cy=\"77\" r=\"1\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"161\" cy=\"290\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"301\" cy=\"296\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"53\" cy=\"284\" r=\"1\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"34\" cy=\"320\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"352\" cy=\"276\" r=\"2\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"242\" cy=\"303\" r=\"2\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"157\" cy=\"131\" r=\"1\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"403\" cy=\"128\" r=\"1\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"157\" cy=\"272\" r=\"2\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"377\" cy=\"233\" r=\"1.4\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"41\" cy=\"64\" r=\"2\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"391\" cy=\"179\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"219\" cy=\"24\" r=\"1\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"297\" cy=\"164\" r=\"1.4\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"183\" cy=\"308\" r=\"2\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"412\" cy=\"237\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"142\" cy=\"246\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"378\" cy=\"162\" r=\"2\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"370\" cy=\"201\" r=\"1.4\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"240\" cy=\"185\" r=\"1\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"63\" cy=\"256\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"397\" cy=\"151\" r=\"1\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"130\" cy=\"207\" r=\"2\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"45\" cy=\"89\" r=\"2\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"285\" cy=\"146\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"446\" cy=\"285\" r=\"1.4\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"216\" cy=\"187\" r=\"2\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"81\" cy=\"46\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"122\" cy=\"341\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"252\" cy=\"305\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"148\" cy=\"6\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"277\" cy=\"193\" r=\"1.4\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"357\" cy=\"267\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"464\" cy=\"352\" r=\"2\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"208\" cy=\"205\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"328\" cy=\"209\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"38\" cy=\"110\" r=\"2\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"60\" cy=\"178\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"4\" cy=\"294\" r=\"1\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"55\" cy=\"190\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"451\" cy=\"110\" r=\"2\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"328\" cy=\"133\" r=\"1.4\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"190\" cy=\"246\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"438\" cy=\"253\" r=\"2\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"251\" cy=\"163\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"56\" cy=\"179\" r=\"1.4\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"428\" cy=\"86\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"274\" cy=\"189\" r=\"1\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"282\" cy=\"17\" r=\"1.4\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"446\" cy=\"50\" r=\"1.4\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"191\" cy=\"89\" r=\"1.4\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"276\" cy=\"281\" r=\"1.4\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"118\" cy=\"317\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"422\" cy=\"209\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"269\" cy=\"256\" r=\"1.4\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"18\" cy=\"18\" r=\"1.4\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"136\" cy=\"103\" r=\"1.4\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"417\" cy=\"182\" r=\"1.4\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"116\" cy=\"56\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"104\" cy=\"176\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"323\" cy=\"316\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"469\" cy=\"338\" r=\"1.4\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"47\" cy=\"342\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"404\" cy=\"106\" r=\"2\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"226\" cy=\"329\" r=\"1.4\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"414\" cy=\"206\" r=\"2\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"384\" cy=\"47\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"69\" cy=\"18\" r=\"1\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"467\" cy=\"242\" r=\"1\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"427\" cy=\"309\" r=\"2\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"183\" cy=\"83\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"11\" cy=\"336\" r=\"1\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"387\" cy=\"75\" r=\"2\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"426\" cy=\"112\" r=\"1\" fill=\"#fff\" fill-opacity=\"0.8\"/><circle cx=\"112\" cy=\"153\" r=\"1\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"170\" cy=\"136\" r=\"2\" fill=\"#fff\" fill-opacity=\"0.6\"/><circle cx=\"35\" cy=\"185\" r=\"2\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"302\" cy=\"268\" r=\"2\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"70\" cy=\"276\" r=\"1\" fill=\"#fff\" fill-opacity=\"1\"/><circle cx=\"265\" cy=\"13\" r=\"2\" fill=\"#fff\" fill-opacity=\"0.6\"/><ellipse cx=\"340\" cy=\"130\" rx=\"74\" ry=\"14\" fill=\"none\" stroke=\"#f4c27a\" stroke-width=\"7\" transform=\"rotate(-18 340 130)\" stroke-opacity=\".7\"/><circle cx=\"340\" cy=\"130\" r=\"42\" fill=\"#e9944f\"/><path d=\"M304 118Q340 104 376 122M300 140Q340 156 380 138\" stroke=\"#c96f34\" stroke-width=\"6\" fill=\"none\"/><ellipse cx=\"340\" cy=\"130\" rx=\"74\" ry=\"14\" fill=\"none\" stroke=\"#f4c27a\" stroke-width=\"7\" stroke-dasharray=\"90 400\" transform=\"rotate(-18 340 130)\"/><circle cx=\"90\" cy=\"270\" r=\"50\" fill=\"#8fb8de\"/><circle cx=\"72\" cy=\"254\" r=\"10\" fill=\"#7ea6cc\"/><circle cx=\"108\" cy=\"288\" r=\"14\" fill=\"#7ea6cc\"/><circle cx=\"110\" cy=\"250\" r=\"6\" fill=\"#7ea6cc\"/></svg>"},{"name":"Bawah Laut","tags":["Bawah Air"],"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"960\" height=\"720\" viewBox=\"0 0 480 360\"><defs><linearGradient id=\"w\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#5cc8ff\"/><stop offset=\"1\" stop-color=\"#0b4f9c\"/></linearGradient></defs><rect width=\"480\" height=\"360\" fill=\"url(#w)\"/><path d=\"M120 0L60 360H140L200 0Z M300 0L260 360H340L380 0Z\" fill=\"#fff\" fill-opacity=\".08\"/><path d=\"M0 330Q120 300 240 330T480 320V360H0Z\" fill=\"#e9d29a\"/><path d=\"M60 340Q40 300 66 270Q88 240 60 210\" stroke=\"#2fa35a\" stroke-width=\"10\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M420 340Q446 300 420 270Q396 240 424 210\" stroke=\"#2fa35a\" stroke-width=\"10\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M110 340Q96 310 116 290\" stroke=\"#3fc46a\" stroke-width=\"8\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"210\" cy=\"250\" r=\"10\" fill=\"#fff\" fill-opacity=\".35\" stroke=\"#fff\" stroke-opacity=\".7\"/><circle cx=\"226\" cy=\"210\" r=\"7\" fill=\"#fff\" fill-opacity=\".35\" stroke=\"#fff\" stroke-opacity=\".7\"/><circle cx=\"214\" cy=\"170\" r=\"5\" fill=\"#fff\" fill-opacity=\".35\" stroke=\"#fff\" stroke-opacity=\".7\"/><circle cx=\"300\" cy=\"280\" r=\"9\" fill=\"#fff\" fill-opacity=\".35\" stroke=\"#fff\" stroke-opacity=\".7\"/><circle cx=\"312\" cy=\"238\" r=\"6\" fill=\"#fff\" fill-opacity=\".35\" stroke=\"#fff\" stroke-opacity=\".7\"/><circle cx=\"150\" cy=\"120\" r=\"6\" fill=\"#fff\" fill-opacity=\".35\" stroke=\"#fff\" stroke-opacity=\".7\"/><circle cx=\"360\" cy=\"320\" r=\"10\" fill=\"#ef476f\"/><path d=\"M240 340l14-24 14 24Z\" fill=\"#ff8a3d\"/></svg>"},{"name":"Lapangan","tags":["Olahraga","Luar Ruangan"],"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"960\" height=\"720\" viewBox=\"0 0 480 360\"><rect width=\"480\" height=\"360\" fill=\"#3f9d4a\"/><rect x=\"0\" width=\"60\" height=\"360\" fill=\"#46a852\"/><rect x=\"120\" width=\"60\" height=\"360\" fill=\"#46a852\"/><rect x=\"240\" width=\"60\" height=\"360\" fill=\"#46a852\"/><rect x=\"360\" width=\"60\" height=\"360\" fill=\"#46a852\"/><g stroke=\"#fff\" stroke-width=\"4\" fill=\"none\"><rect x=\"20\" y=\"20\" width=\"440\" height=\"320\"/><path d=\"M240 20V340\"/><circle cx=\"240\" cy=\"180\" r=\"50\"/><rect x=\"20\" y=\"110\" width=\"70\" height=\"140\"/><rect x=\"390\" y=\"110\" width=\"70\" height=\"140\"/></g><circle cx=\"240\" cy=\"180\" r=\"4\" fill=\"#fff\"/></svg>"},{"name":"Panggung","tags":["Dalam Ruangan","Musik"],"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"960\" height=\"720\" viewBox=\"0 0 480 360\"><rect width=\"480\" height=\"360\" fill=\"#1d1230\"/><polygon points=\"240,0 130,300 350,300\" fill=\"#ffe98a\" fill-opacity=\".22\"/><ellipse cx=\"240\" cy=\"300\" rx=\"110\" ry=\"20\" fill=\"#ffe98a\" fill-opacity=\".3\"/><rect y=\"290\" width=\"480\" height=\"70\" fill=\"#8a5a30\"/><path d=\"M0 310H480M0 335H480\" stroke=\"#6f4622\" stroke-width=\"3\"/><path d=\"M0 0H120Q90 120 100 290H0Z\" fill=\"#b3202f\"/><path d=\"M480 0H360Q390 120 380 290H480Z\" fill=\"#b3202f\"/><path d=\"M30 0Q20 140 30 290M62 0Q52 140 62 290M420 0Q430 140 420 290M450 0Q460 140 450 290\" stroke=\"#8c1723\" stroke-width=\"5\" fill=\"none\"/></svg>"},{"name":"Kastil","tags":["Fantasi","Luar Ruangan"],"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"960\" height=\"720\" viewBox=\"0 0 480 360\"><defs><linearGradient id=\"k\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#9fd8ff\"/><stop offset=\"1\" stop-color=\"#f7e9ff\"/></linearGradient></defs><rect width=\"480\" height=\"360\" fill=\"url(#k)\"/><ellipse cx=\"80\" cy=\"70\" rx=\"44\" ry=\"15\" fill=\"#fff\"/><ellipse cx=\"400\" cy=\"100\" rx=\"50\" ry=\"16\" fill=\"#fff\"/><path d=\"M0 300Q120 230 240 290T480 270V360H0Z\" fill=\"#6cc070\"/><rect x=\"180\" y=\"150\" width=\"120\" height=\"150\" fill=\"#b9b3d6\"/><rect x=\"140\" y=\"110\" width=\"50\" height=\"190\" fill=\"#a49dc6\"/><rect x=\"290\" y=\"110\" width=\"50\" height=\"190\" fill=\"#a49dc6\"/><path d=\"M140 110l25-40 25 40Z M290 110l25-40 25 40Z\" fill=\"#ef476f\"/><path d=\"M165 70V44M315 70V44\" stroke=\"#555\" stroke-width=\"3\"/><path d=\"M165 44l22 8-22 8Z M315 44l22 8-22 8Z\" fill=\"#ffd23f\"/><path d=\"M215 300V250Q240 220 265 250V300Z\" fill=\"#6b4a2a\"/><rect x=\"152\" y=\"150\" width=\"26\" height=\"30\" rx=\"13\" fill=\"#6f65a8\"/><rect x=\"302\" y=\"150\" width=\"26\" height=\"30\" rx=\"13\" fill=\"#6f65a8\"/><path d=\"M180 150h10v-10h14v10h16v-10h14v10h16v-10h14v10h16v-10h10v10H180Z\" fill=\"#b9b3d6\"/></svg>"},{"name":"Garis-garis","tags":["Pola"],"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"960\" height=\"720\" viewBox=\"0 0 480 360\"><rect width=\"480\" height=\"360\" fill=\"#ffe8f0\"/><rect x=\"0\" width=\"40\" height=\"360\" fill=\"#ffc2d6\"/><rect x=\"80\" width=\"40\" height=\"360\" fill=\"#ffc2d6\"/><rect x=\"160\" width=\"40\" height=\"360\" fill=\"#ffc2d6\"/><rect x=\"240\" width=\"40\" height=\"360\" fill=\"#ffc2d6\"/><rect x=\"320\" width=\"40\" height=\"360\" fill=\"#ffc2d6\"/><rect x=\"400\" width=\"40\" height=\"360\" fill=\"#ffc2d6\"/></svg>"},{"name":"Titik-titik","tags":["Pola"],"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"960\" height=\"720\" viewBox=\"0 0 480 360\"><rect width=\"480\" height=\"360\" fill=\"#fff8e6\"/><circle cx=\"20\" cy=\"20\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"20\" cy=\"60\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"20\" cy=\"100\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"20\" cy=\"140\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"20\" cy=\"180\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"20\" cy=\"220\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"20\" cy=\"260\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"20\" cy=\"300\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"20\" cy=\"340\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"60\" cy=\"20\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"60\" cy=\"60\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"60\" cy=\"100\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"60\" cy=\"140\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"60\" cy=\"180\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"60\" cy=\"220\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"60\" cy=\"260\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"60\" cy=\"300\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"60\" cy=\"340\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"100\" cy=\"20\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"100\" cy=\"60\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"100\" cy=\"100\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"100\" cy=\"140\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"100\" cy=\"180\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"100\" cy=\"220\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"100\" cy=\"260\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"100\" cy=\"300\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"100\" cy=\"340\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"140\" cy=\"20\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"140\" cy=\"60\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"140\" cy=\"100\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"140\" cy=\"140\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"140\" cy=\"180\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"140\" cy=\"220\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"140\" cy=\"260\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"140\" cy=\"300\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"140\" cy=\"340\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"180\" cy=\"20\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"180\" cy=\"60\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"180\" cy=\"100\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"180\" cy=\"140\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"180\" cy=\"180\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"180\" cy=\"220\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"180\" cy=\"260\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"180\" cy=\"300\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"180\" cy=\"340\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"220\" cy=\"20\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"220\" cy=\"60\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"220\" cy=\"100\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"220\" cy=\"140\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"220\" cy=\"180\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"220\" cy=\"220\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"220\" cy=\"260\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"220\" cy=\"300\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"220\" cy=\"340\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"260\" cy=\"20\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"260\" cy=\"60\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"260\" cy=\"100\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"260\" cy=\"140\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"260\" cy=\"180\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"260\" cy=\"220\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"260\" cy=\"260\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"260\" cy=\"300\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"260\" cy=\"340\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"300\" cy=\"20\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"300\" cy=\"60\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"300\" cy=\"100\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"300\" cy=\"140\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"300\" cy=\"180\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"300\" cy=\"220\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"300\" cy=\"260\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"300\" cy=\"300\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"300\" cy=\"340\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"340\" cy=\"20\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"340\" cy=\"60\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"340\" cy=\"100\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"340\" cy=\"140\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"340\" cy=\"180\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"340\" cy=\"220\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"340\" cy=\"260\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"340\" cy=\"300\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"340\" cy=\"340\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"380\" cy=\"20\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"380\" cy=\"60\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"380\" cy=\"100\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"380\" cy=\"140\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"380\" cy=\"180\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"380\" cy=\"220\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"380\" cy=\"260\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"380\" cy=\"300\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"380\" cy=\"340\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"420\" cy=\"20\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"420\" cy=\"60\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"420\" cy=\"100\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"420\" cy=\"140\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"420\" cy=\"180\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"420\" cy=\"220\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"420\" cy=\"260\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"420\" cy=\"300\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"420\" cy=\"340\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"460\" cy=\"20\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"460\" cy=\"60\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"460\" cy=\"100\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"460\" cy=\"140\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"460\" cy=\"180\" r=\"7\" fill=\"#95e08e\"/><circle cx=\"460\" cy=\"220\" r=\"7\" fill=\"#ff8fab\"/><circle cx=\"460\" cy=\"260\" r=\"7\" fill=\"#ffd166\"/><circle cx=\"460\" cy=\"300\" r=\"7\" fill=\"#7fd0ff\"/><circle cx=\"460\" cy=\"340\" r=\"7\" fill=\"#95e08e\"/></svg>"},{"name":"Pelangi","tags":["Fantasi","Luar Ruangan"],"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"960\" height=\"720\" viewBox=\"0 0 480 360\"><rect width=\"480\" height=\"360\" fill=\"#bfe6ff\"/><path d=\"M40 300A200 200 0 0 1 440 300\" stroke=\"#ef476f\" stroke-width=\"16\" fill=\"none\"/><path d=\"M54 300A186 186 0 0 1 426 300\" stroke=\"#ff8a3d\" stroke-width=\"16\" fill=\"none\"/><path d=\"M68 300A172 172 0 0 1 412 300\" stroke=\"#ffd23f\" stroke-width=\"16\" fill=\"none\"/><path d=\"M82 300A158 158 0 0 1 398 300\" stroke=\"#4caf50\" stroke-width=\"16\" fill=\"none\"/><path d=\"M96 300A144 144 0 0 1 384 300\" stroke=\"#4aa3ff\" stroke-width=\"16\" fill=\"none\"/><path d=\"M110 300A130 130 0 0 1 370 300\" stroke=\"#8a5cf5\" stroke-width=\"16\" fill=\"none\"/><ellipse cx=\"60\" cy=\"300\" rx=\"70\" ry=\"24\" fill=\"#fff\"/><ellipse cx=\"420\" cy=\"300\" rx=\"70\" ry=\"24\" fill=\"#fff\"/><path d=\"M0 310Q240 260 480 310V360H0Z\" fill=\"#6cc070\"/></svg>"}]};

(function initAssetsPanel() {

  const spriteListEl   = document.getElementById("sprite-list");
  const addSpriteBtn   = document.getElementById("add-sprite-btn");
  const addBackdropBtn = document.getElementById("add-backdrop-btn");
  const backdropPrev   = document.getElementById("backdrop-preview");
  const backdropNameEl = document.getElementById("backdrop-name");

  if (!spriteListEl || !addSpriteBtn) return;

  // ---------- DATA ----------
  const SPRITES = [
    {
      id: "cat", name: "Kucing", tags: ["Hewan"], isCat: true,
      costumes: [
        { name: "costume1", svg: typeof getScratchCatSvg === "function" ? getScratchCatSvg("costume1") : "" },
        { name: "costume2", svg: typeof getScratchCatSvg === "function" ? getScratchCatSvg("costume2") : "" }
      ]
    },
    ...ASSET_LIBRARY.sprites
  ];

  // Huruf A-Z dan angka 0-9 dibuat otomatis
  function letterSvg(ch) {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100">' +
      '<text x="50" y="77" text-anchor="middle" font-family="Arial Black, Impact, Arial, sans-serif" ' +
      'font-weight="900" font-size="84" fill="#ff9a00" stroke="#1b1b1b" stroke-width="5" ' +
      'paint-order="stroke" stroke-linejoin="round">' + ch + '</text></svg>';
  }
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".split("").forEach(ch => {
    const isNum = /[0-9]/.test(ch);
    SPRITES.push({
      id: "ch-" + ch,
      name: (isNum ? "Angka " : "Huruf ") + ch,
      tags: ["Huruf"],
      costumes: [{ name: "huruf-" + ch, svg: letterSvg(ch) }]
    });
  });

  const BUILTIN_BACKDROPS = [
    { name: "backdrop1", label: "Putih",  tags: ["Pola"],          css: "#ffffff" },
    { name: "backdrop2", label: "Alam",   tags: ["Luar Ruangan"],  css: "linear-gradient(#dff4ff 72%, #b8e986 72%)" },
    { name: "backdrop3", label: "Malam",  tags: ["Luar Ruangan"],  css: "linear-gradient(#0b1d4a, #26326e)" }
  ];
  const BACKDROPS = [
    ...BUILTIN_BACKDROPS,
    ...ASSET_LIBRARY.backdrops.map(b => ({ name: b.name, label: b.name, tags: b.tags, svg: b.svg }))
  ];

  const SPRITE_CATS   = ["Semua", "Hewan", "Orang", "Fantasi", "Musik", "Olahraga", "Makanan", "Alam", "Benda", "Huruf"];
  const BACKDROP_CATS = ["Semua", "Luar Ruangan", "Dalam Ruangan", "Luar Angkasa", "Bawah Air", "Fantasi", "Olahraga", "Musik", "Pola"];

  let currentSprite = SPRITES[0];

  // ---------- HELPER ----------
  function drawCatThumb(canvasEl, costume) {
    if (!canvasEl) return;
    const renderThumb = () => {
      const c = canvasEl.getContext("2d");
      const old = state.sprite.costume;
      state.sprite.costume = costume;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, canvasEl.width, canvasEl.height);
      c.translate(canvasEl.width / 2, canvasEl.height / 2 + 2);
      c.scale(canvasEl.width / 100 * 1.15, canvasEl.width / 100 * 1.15);
      try { drawCat(c, true); } catch (e) {}
      state.sprite.costume = old;
    };

    renderThumb();

    if (typeof getScratchCatSvg === "function" && typeof getArtImage === "function") {
      const costumeName = costume === "costume2" ? "costume2" : "costume1";
      const catSvg = getScratchCatSvg(costumeName);
      if (catSvg) {
        const img = getArtImage(catSvg);
        if (img && (!img.complete || !img.naturalWidth)) {
          img.addEventListener("load", renderThumb, { once: true });
        }
      }
    }
  }

  // Expose drawCatThumb secara global agar bisa dipakai di modul lain
  window.drawCatThumb = drawCatThumb;

  function thumbFor(entry, size) {
    if (entry.isCat) {
      const cv = document.createElement("canvas");
      cv.width = size * 2; cv.height = size * 2;
      cv.style.width = size + "px"; cv.style.height = size + "px";
      drawCatThumb(cv, entry.costumes[0].name);
      return cv;
    }
    const img = document.createElement("img");
    img.src = svgDataUri(entry.costumes[0].svg);
    img.alt = entry.name;
    img.style.width = size + "px"; img.style.height = size + "px";
    return img;
  }

  function refreshAssetBlockOptions() {
    if (typeof blockDefinitions === "undefined") return;
    blockDefinitions.forEach(d => {
      if (d.type === "switch_costume") {
        d.options = COSTUME_DEFINITIONS.map(c => ({ label: c.name, value: c.name }));
      }
      if (d.type === "switch_backdrop" || d.type === "when_backdrop_switches") {
        d.options = BACKDROP_DEFINITIONS.map(b => ({ label: b.name, value: b.name }));
      }
    });
  }

  function redraw() { if (typeof renderStage === "function") renderStage(); }

  const TRASH_SVG = '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M9 3h6l1 2h4v2H4V5h4l1-2Zm-2 6h10l-1 11a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2L7 9Z" fill="currentColor"/></svg>';

  function syncActiveCostumesFromSprite(sp) {
    if (!sp) return;
    const defs = Array.isArray(sp.costumes) && sp.costumes.length ? sp.costumes : [];
    COSTUME_DEFINITIONS.length = 0;
    defs.forEach(c => COSTUME_DEFINITIONS.push(c));
    sp.costumes = COSTUME_DEFINITIONS;
    costumeList.length = 0;
    COSTUME_DEFINITIONS.forEach(c => costumeList.push(c.name));
    if (!costumeList.includes(sp.costume) && costumeList.length) {
      sp.costume = costumeList[0];
    }
    refreshAssetBlockOptions();
  }

  function selectSprite(idx) {
    if (!Array.isArray(state.sprites) || !state.sprites.length) return;
    const safeIdx = Math.max(0, Math.min(idx, state.sprites.length - 1));
    if (state.sprite && state.sprite !== state.sprites[safeIdx]) {
      state.sprite.costumes = COSTUME_DEFINITIONS.map(c => ({ ...c }));
    }
    state.activeSpriteIndex = safeIdx;
    state.sprite = state.sprites[safeIdx];
    syncActiveCostumesFromSprite(state.sprite);
    lastCostume = state.sprite.costume;

    renderSpriteList();
    redraw();
    if (typeof window.renderCostumesList === "function") window.renderCostumesList();
    if (typeof window.loadCostumeToEditor === "function") window.loadCostumeToEditor();
  }
  window.selectSpriteByIndex = selectSprite;

  // ---------- PANEL SPRITE ----------
  function costumeDefForSprite(sp) {
    const defs = (sp === state.sprite) ? COSTUME_DEFINITIONS : (sp.costumes || []);
    return defs.find(c => c.name === sp.costume) || defs[0];
  }

  function renderSpriteList() {
    spriteListEl.innerHTML = "";
    const activeList = (Array.isArray(state.sprites) ? state.sprites : []).filter(s => s && !s.deleted);

    if (activeList.length) {
      state.sprites.forEach((sp, idx) => {
        if (!sp || sp.deleted) return;
        const isSel = idx === state.activeSpriteIndex;
        const item = document.createElement("div");
        item.className = "sprite-item" + (isSel ? " selected" : "");
        item.title = sp.name || "Sprite";
        item.addEventListener("click", () => selectSprite(idx));

        const def = costumeDefForSprite(sp);
        if (def && def.canvas && (def.isEdited || (!def.svg && !def.url && !def.dataUrl))) {
          const img = document.createElement("img");
          try { img.src = def.canvas.toDataURL(); } catch (e) {}
          item.appendChild(img);
        } else if (def && (def.dataUrl || def.url)) {
          const img = document.createElement("img");
          img.src = def.dataUrl || def.url;
          img.alt = sp.name || "Sprite";
          item.appendChild(img);
        } else if (sp.isCat || !def || !def.svg) {
          const cv = document.createElement("canvas");
          cv.width = 88; cv.height = 88;
          item.appendChild(cv);
          drawCatThumb(cv, sp.costume);
        } else {
          const img = document.createElement("img");
          img.src = svgDataUri(def.svg);
          img.alt = sp.name || "Sprite";
          item.appendChild(img);
        }

        const label = document.createElement("div");
        label.className = "sprite-label";
        label.textContent = sp.name || "Sprite";
        item.appendChild(label);

        const del = document.createElement("button");
        del.type = "button";
        del.className = "sprite-del";
        del.title = "Hapus sprite";
        del.setAttribute("aria-label", "Hapus " + (sp.name || "sprite"));
        del.innerHTML = TRASH_SVG;
        del.addEventListener("click", (e) => { e.stopPropagation(); deleteSprite(idx); });
        item.appendChild(del);

        spriteListEl.appendChild(item);
      });
    } else {
      const empty = document.createElement("div");
      empty.className = "sprite-empty";
      empty.textContent = "Belum ada sprite. Klik tombol + Sprite di kanan bawah untuk memilih.";
      spriteListEl.appendChild(empty);
    }

    if (typeof updateSpriteInfo === "function") updateSpriteInfo();
  }
  window.renderSpriteList = renderSpriteList;

  function renderBackdropPanel() {
    const cur = BACKDROPS.find(b => b.name === state.backdrop.current) || BACKDROPS[0];
    const hasImg = !!(cur.dataUrl || cur.url || cur.svg);
    backdropPrev.style.background = hasImg ? "" : (cur.css || "#ffffff");
    backdropPrev.innerHTML = "";
    if (cur.dataUrl || cur.url || cur.svg) {
      const img = document.createElement("img");
      img.src = cur.dataUrl || cur.url || svgDataUri(cur.svg);
      backdropPrev.appendChild(img);
    }
    backdropNameEl.textContent = cur.label || cur.name;
  }

  // ---------- AKSI ----------
  function deleteSprite(idx) {
    const targetIdx = typeof idx === "number" ? idx : state.activeSpriteIndex;
    if (!Array.isArray(state.sprites) || state.sprites.length <= 1) {
      state.sprites = [];
      state.activeSpriteIndex = 0;
      state.sprite.deleted = true;
      state.sprite.visible = false;
      state.sprite.sayText = "";
      renderSpriteList();
      redraw();
      return;
    }
    state.sprites.splice(targetIdx, 1);
    const nextIdx = Math.max(0, Math.min(targetIdx, state.sprites.length - 1));
    state.activeSpriteIndex = nextIdx;
    state.sprite = state.sprites[nextIdx];
    syncActiveCostumesFromSprite(state.sprite);
    lastCostume = state.sprite.costume;
    renderSpriteList();
    redraw();
    if (typeof window.renderCostumesList === "function") window.renderCostumesList();
    if (typeof window.loadCostumeToEditor === "function") window.loadCostumeToEditor();
  }

  function uniqueSpriteName(baseName) {
    const existing = new Set((state.sprites || []).filter(s => s && !s.deleted).map(s => s.name));
    if (!existing.has(baseName)) return baseName;
    let n = 2;
    while (existing.has(baseName + " " + n)) n++;
    return baseName + " " + n;
  }

  function addSprite(entry) {
    currentSprite = entry;

    // Simpan kostum sprite sebelumnya agar tidak tertimpa
    if (state.sprite && !state.sprite.deleted && Array.isArray(state.sprites) && state.sprites.length) {
      state.sprite.costumes = COSTUME_DEFINITIONS.map(c => ({ ...c }));
    }

    const activeCount = (state.sprites || []).filter(s => s && !s.deleted).length;
    const newCostumes = entry.costumes.map(c => {
      const item = { name: c.name, color: "#FFAB19", detail: "none" };
      if (c.svg) item.svg = c.svg;
      if (c.isBlank) item.isBlank = true;
      if (c.canvas) item.canvas = c.canvas;
      if (c.isEdited) item.isEdited = true;
      return item;
    });

    // Beri sedikit offset posisi jika sudah ada sprite di panggung agar tidak bertumpuk persis
    const offsetStep = activeCount;
    const startX = activeCount === 0 ? 0 : Math.max(-180, Math.min(180, ((offsetStep % 4) - 1) * 55 + 45));
    const startY = activeCount === 0 ? 0 : Math.max(-130, Math.min(130, ((offsetStep % 3) - 1) * 30 + 15));

    const newSprite = {
      id: "sprite-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      x: startX,
      y: startY,
      direction: 90,
      size: 100,
      visible: true,
      deleted: false,
      sayText: "",
      bubbleType: "say",
      costume: newCostumes[0] ? newCostumes[0].name : "costume1",
      costumes: newCostumes,
      isCat: !!entry.isCat,
      name: uniqueSpriteName(entry.name || "Sprite"),
      rotationStyle: "all-around",
      graphicEffects: {
        color: 0, fisheye: 0, whirl: 0, pixelate: 0, mosaic: 0, brightness: 0, ghost: 0
      },
      layer: activeCount
    };

    if (!Array.isArray(state.sprites)) state.sprites = [];
    if (state.sprites.length === 1 && state.sprites[0].deleted) {
      state.sprites = [newSprite];
    } else {
      state.sprites.push(newSprite);
    }

    selectSprite(state.sprites.length - 1);
  }

  function chooseBackdrop(entry) {
    if (!BACKDROPS.some(b => b.name === entry.name)) {
      BACKDROPS.push(entry);
    }
    if (!BACKDROP_DEFINITIONS.some(b => b.name === entry.name)) {
      BACKDROP_DEFINITIONS.push({
        name: entry.name,
        type: (entry.svg || entry.dataUrl || entry.url) ? "custom" : "plain",
        svg: entry.svg,
        dataUrl: entry.dataUrl,
        url: entry.url
      });
      backdropList.push(entry.name);
      refreshAssetBlockOptions();
    }
    state.backdrop.current = entry.name;
    lastBackdrop = entry.name;
    renderBackdropPanel();
    redraw();
  }

  // ---------- JENDELA PILIHAN (ala Scratch) ----------
  const picker = document.createElement("div");
  picker.className = "picker picker-hidden";
  picker.innerHTML =
    '<div class="picker-head">' +
      '<button type="button" class="picker-back">← Kembali</button>' +
      '<div class="picker-title"></div><div class="picker-spacer"></div>' +
    '</div>' +
    '<div class="picker-filter">' +
      '<div class="picker-search"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="color:#64748b;flex-shrink:0"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15.2 15.2L20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><input type="text" placeholder="Cari"></div>' +
      '<div class="picker-cats"></div>' +
    '</div>' +
    '<div class="picker-grid"></div>';
  document.body.appendChild(picker);

  const pickTitle  = picker.querySelector(".picker-title");
  const pickSearch = picker.querySelector(".picker-search input");
  const pickCats   = picker.querySelector(".picker-cats");
  const pickGrid   = picker.querySelector(".picker-grid");
  let pickKind = "sprite", pickCat = "Semua";

  function renderPicker() {
    const q = pickSearch.value.trim().toLowerCase();
    const items = (pickKind === "sprite" || pickKind === "costume") ? SPRITES : BACKDROPS;
    pickGrid.innerHTML = "";

    const shown = items.filter(it => {
      const label = (it.label || it.name).toLowerCase();
      const okCat = pickCat === "Semua" || (it.tags || []).includes(pickCat);
      return okCat && (!q || label.includes(q));
    });

    if (!shown.length) {
      pickGrid.innerHTML = '<div class="picker-none">Tidak ada hasil.</div>';
      return;
    }

    shown.forEach(it => {
      const card = document.createElement("div");
      card.className = "picker-card";

      const box = document.createElement("div");
      box.className = "picker-thumb";
      if (pickKind === "sprite" || pickKind === "costume") {
        box.appendChild(thumbFor(it, 100));
      } else if (it.svg) {
        const img = document.createElement("img");
        img.src = svgDataUri(it.svg);
        img.className = "bd";
        box.appendChild(img);
      } else {
        const d = document.createElement("div");
        d.className = "bd";
        d.style.background = it.css;
        box.appendChild(d);
      }
      card.appendChild(box);

      const name = document.createElement("div");
      name.className = "picker-name";
      name.textContent = it.label || it.name;
      card.appendChild(name);

      card.addEventListener("click", () => {
        if (pickKind === "sprite") addSprite(it);
        else if (pickKind === "costume") addCostumeToActiveSprite(it);
        else chooseBackdrop(it);
        closePicker();
      });
      pickGrid.appendChild(card);
    });
  }

  function renderCats() {
    const cats = (pickKind === "sprite" || pickKind === "costume") ? SPRITE_CATS : BACKDROP_CATS;
    pickCats.innerHTML = "";
    cats.forEach(c => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "picker-pill" + (c === pickCat ? " active" : "");
      b.textContent = c;
      b.addEventListener("click", () => { pickCat = c; renderCats(); renderPicker(); });
      pickCats.appendChild(b);
    });
  }

  function openPicker(kind) {
    pickKind = kind;
    pickCat = "Semua";
    pickSearch.value = "";
    pickTitle.textContent = kind === "sprite" ? "Pilih Sprite" : (kind === "costume" ? "Pilih Kostum" : "Pilih Backdrop");
    renderCats();
    renderPicker();
    picker.classList.remove("picker-hidden");
    pickGrid.scrollTop = 0;
    pickSearch.focus();
  }

  function closePicker() { picker.classList.add("picker-hidden"); }

  function addCostumeToActiveSprite(entry) {
    if (!entry || !Array.isArray(entry.costumes) || !entry.costumes.length) return;
    const pick = entry.costumes[0];
    let uniqueName = pick.name || entry.name || "kostum";
    let suffix = 2;
    while (COSTUME_DEFINITIONS.some(c => c.name === uniqueName)) {
      uniqueName = (pick.name || entry.name || "kostum") + suffix++;
    }
    const newCostume = {
      name: uniqueName,
      color: "#FFAB19",
      width: 95,
      height: 101,
      svg: pick.svg
    };
    COSTUME_DEFINITIONS.push(newCostume);
    if (typeof costumeList !== "undefined" && !costumeList.includes(uniqueName)) {
      costumeList.push(uniqueName);
    }
    state.sprite.costume = uniqueName;
    if (typeof refreshAssetBlockOptions === "function") refreshAssetBlockOptions();
    if (typeof renderStage === "function") renderStage();
    renderSpriteList();
    if (typeof window.onCostumeAddedFromPicker === "function") window.onCostumeAddedFromPicker();
  }

  picker.querySelector(".picker-back").addEventListener("click", closePicker);
  pickSearch.addEventListener("input", renderPicker);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !picker.classList.contains("picker-hidden")) closePicker();
  });

  window.openSpritePicker = () => openPicker("sprite");
  window.openCostumePicker = () => openPicker("costume");

  window.loadScratchStarter = async function (slug) {
    try {
      const res = await fetch("/tools/Scratch/starters/" + slug + "/starter.json");
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.backdrops) && data.backdrops.length) {
        data.backdrops.forEach((bd) => {
          if (!BACKDROPS.some(b => b.name === bd.name)) {
            BACKDROPS.push({ name: bd.name, label: bd.name, tags: ["Pola"], url: bd.url });
          }
          if (!BACKDROP_DEFINITIONS.some(b => b.name === bd.name)) {
            BACKDROP_DEFINITIONS.push({ name: bd.name, type: "custom", url: bd.url });
            if (typeof backdropList !== "undefined" && !backdropList.includes(bd.name)) {
              backdropList.push(bd.name);
            }
          }
        });
        state.backdrop.current = data.backdrops[0].name;
        lastBackdrop = data.backdrops[0].name;
      }
      if (Array.isArray(data.sprites) && data.sprites.length) {
        state.sprites = data.sprites.map((sp) => {
          const cIdx = Math.max(0, Math.min((sp.costumes || []).length - 1, sp.currentCostume || 0));
          const activeCostume = (sp.costumes && sp.costumes[cIdx]) ? sp.costumes[cIdx].name : "costume1";
          return {
            name: sp.name,
            isCat: false,
            deleted: false,
            x: sp.x || 0,
            y: sp.y || 0,
            size: sp.size || 100,
            direction: sp.direction || 90,
            visible: sp.visible !== false,
            costume: activeCostume,
            costumes: (sp.costumes || []).map(c => ({
              name: c.name,
              url: c.url,
              color: "#FFAB19",
              width: 95,
              height: 101
            })),
            blocks: [],
            scripts: [],
            rotationStyle: "all around",
            effects: { color: 0, fisheye: 0, whirl: 0, pixelate: 0, mosaic: 0, brightness: 0, ghost: 0 },
            layer: 1
          };
        });
        selectSprite(0);
      }
      refreshAssetBlockOptions();
      renderBackdropPanel();
      renderSpriteList();
      redraw();
    } catch (e) {
      console.warn("Gagal memuat starter project:", slug, e);
    }
  };

  const spriteFabWrap = document.getElementById("sprite-fab-wrap");
  const actChoose = document.getElementById("sprite-act-choose");
  const actSurprise = document.getElementById("sprite-act-surprise");
  const actPaint = document.getElementById("sprite-act-paint");
  const actUpload = document.getElementById("sprite-act-upload");
  const uploadInput = document.getElementById("sprite-upload-input");

  function closeFabMenu() {
    if (spriteFabWrap) spriteFabWrap.classList.remove("open");
    addSpriteBtn.setAttribute("aria-expanded", "false");
  }

  addSpriteBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!spriteFabWrap) { openPicker("sprite"); return; }
    const isOpen = spriteFabWrap.classList.toggle("open");
    addSpriteBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  document.addEventListener("click", (e) => {
    if (spriteFabWrap && !spriteFabWrap.contains(e.target)) closeFabMenu();
  });

  if (actChoose) {
    actChoose.addEventListener("click", (e) => {
      e.stopPropagation();
      closeFabMenu();
      openPicker("sprite");
    });
  }

  if (actSurprise) {
    actSurprise.addEventListener("click", (e) => {
      e.stopPropagation();
      closeFabMenu();
      const pool = SPRITES.filter(s => !String(s.id || "").startsWith("ch-"));
      const pick = pool[Math.floor(Math.random() * pool.length)] || SPRITES[0];
      if (pick) addSprite(pick);
    });
  }

  if (actPaint) {
    actPaint.addEventListener("click", (e) => {
      e.stopPropagation();
      closeFabMenu();
      const blankCanvas = document.createElement("canvas");
      blankCanvas.width = 480;
      blankCanvas.height = 360;
      addSprite({
        id: "paint-" + Date.now(),
        name: "Sprite",
        tags: ["Benda"],
        costumes: [{ name: "costume1", isBlank: true, canvas: blankCanvas }]
      });
      const tabCostumes = document.getElementById("tab-costumes") || document.querySelector('.editor-tab[data-tab="costumes"], [data-tab="costumes"]');
      if (tabCostumes) tabCostumes.click();
    });
  }

  if (actUpload && uploadInput) {
    actUpload.addEventListener("click", (e) => {
      e.stopPropagation();
      closeFabMenu();
      uploadInput.value = "";
      uploadInput.click();
    });
    uploadInput.addEventListener("change", () => {
      const file = uploadInput.files && uploadInput.files[0];
      if (!file) return;
      const baseName = file.name.replace(/\.[^.]+$/, "") || "Sprite Unggah";
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || "");
        if (!dataUrl) return;
        const wrappedSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100"><image href="' + dataUrl.replace(/"/g, "&quot;") + '" x="5" y="5" width="90" height="90" preserveAspectRatio="xMidYMid meet"/></svg>';
        addSprite({
          id: "upload-" + Date.now(),
          name: baseName,
          tags: ["Benda"],
          costumes: [{ name: "kostum1", svg: wrappedSvg }]
        });
      };
      reader.readAsDataURL(file);
    });
  }

  const backdropFabWrap = document.getElementById("backdrop-fab-wrap");
  const bdActChoose = document.getElementById("backdrop-act-choose");
  const bdActSurprise = document.getElementById("backdrop-act-surprise");
  const bdActPaint = document.getElementById("backdrop-act-paint");
  const bdActUpload = document.getElementById("backdrop-act-upload");
  const bdUploadInput = document.getElementById("backdrop-upload-input");

  function closeBackdropFabMenu() {
    if (backdropFabWrap) backdropFabWrap.classList.remove("open");
    if (addBackdropBtn) addBackdropBtn.setAttribute("aria-expanded", "false");
  }

  if (addBackdropBtn) {
    addBackdropBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!backdropFabWrap) { openPicker("backdrop"); return; }
      const isOpen = backdropFabWrap.classList.toggle("open");
      addBackdropBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }

  document.addEventListener("click", (e) => {
    if (backdropFabWrap && !backdropFabWrap.contains(e.target)) closeBackdropFabMenu();
  });

  if (bdActChoose) {
    bdActChoose.addEventListener("click", (e) => {
      e.stopPropagation();
      closeBackdropFabMenu();
      openPicker("backdrop");
    });
  }

  if (bdActSurprise) {
    bdActSurprise.addEventListener("click", (e) => {
      e.stopPropagation();
      closeBackdropFabMenu();
      const pool = BACKDROPS.filter(b => b.name !== state.backdrop.current);
      const pick = pool[Math.floor(Math.random() * pool.length)] || BACKDROPS[0];
      if (pick) chooseBackdrop(pick);
    });
  }

  if (bdActPaint) {
    bdActPaint.addEventListener("click", (e) => {
      e.stopPropagation();
      closeBackdropFabMenu();
      const bdNum = BACKDROPS.length + 1;
      const blankBdSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360"><rect width="480" height="360" fill="#ffffff"/></svg>';
      chooseBackdrop({
        name: "backdrop-" + Date.now(),
        label: "Lukisan " + bdNum,
        tags: ["Pola"],
        svg: blankBdSvg
      });
    });
  }

  if (bdActUpload && bdUploadInput) {
    bdActUpload.addEventListener("click", (e) => {
      e.stopPropagation();
      closeBackdropFabMenu();
      bdUploadInput.value = "";
      bdUploadInput.click();
    });
    bdUploadInput.addEventListener("change", () => {
      const file = bdUploadInput.files && bdUploadInput.files[0];
      if (!file) return;
      const baseName = file.name.replace(/\.[^.]+$/, "") || "Backdrop Unggah";
      const uniqueName = baseName + "-" + Date.now();
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || "");
        if (!dataUrl) return;
        chooseBackdrop({
          name: uniqueName,
          label: baseName,
          tags: ["Pola"],
          dataUrl
        });
      };
      reader.readAsDataURL(file);
    });
  }

  // ---------- SINKRON (blok switch costume/backdrop) ----------
  var lastCostume = state.sprite.costume;
  var lastBackdrop = state.backdrop.current;
  setInterval(() => {
    if (state.sprite.costume !== lastCostume) {
      lastCostume = state.sprite.costume;
      if (!state.sprite.deleted) renderSpriteList();
    }
    if (state.backdrop.current !== lastBackdrop) {
      lastBackdrop = state.backdrop.current;
      renderBackdropPanel();
    }
  }, 250);

  renderSpriteList();
  renderBackdropPanel();
})();


