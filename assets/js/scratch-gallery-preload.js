(function () {
  "use strict";

  function blk(type, opts) {
    opts = opts || {};
    return {
      type: type,
      customName: null,
      customInputs: [],
      customParts: [],
      runWithoutRefresh: false,
      inputs: (opts.inputs || []).map((v) => (v && typeof v === "object" && v.isReporter) ? v : { isReporter: false, value: String(v) }),
      dropdowns: (opts.dropdowns || []).map((v) => typeof v === "string" ? { value: v, text: v } : v),
      branches: opts.branches || []
    };
  }

  const GALLERY_PRESETS = {
    "132142374": {
      title: "Speed Art ~ Bread and Cheese",
      spriteName: "Bread & Cheese",
      startX: 0,
      startY: -45,
      startSize: 230,
      stacks: [
        {
          x: 40, y: 36,
          blocks: [
            blk("when_flag_clicked"),
            blk("forever", {
              branches: [[
                blk("change_y", { inputs: [5] }),
                blk("wait_secs", { inputs: [0.2] }),
                blk("change_y", { inputs: [-5] }),
                blk("wait_secs", { inputs: [0.2] })
              ]]
            })
          ]
        },
        {
          x: 340, y: 36,
          blocks: [
            blk("when_key_pressed", { dropdowns: ["space"] }),
            blk("change_size", { inputs: [15] }),
            blk("wait_secs", { inputs: [0.08] }),
            blk("change_size", { inputs: [-15] }),
            blk("say_for_secs", { inputs: ["Kilau ✨", 1] })
          ]
        },
        {
          x: 340, y: 235,
          blocks: [
            blk("when_sprite_clicked"),
            blk("change_size", { inputs: [15] }),
            blk("wait_secs", { inputs: [0.08] }),
            blk("change_size", { inputs: [-15] }),
            blk("say_for_secs", { inputs: ["Kilau ✨", 1] })
          ]
        }
      ]
    },
    "144216877": {
      title: "Forest Fog Atmosphere",
      spriteName: "Kabut Dieng",
      startX: 0,
      startY: -10,
      startSize: 520,
      stacks: [
        {
          x: 40, y: 36,
          blocks: [
            blk("when_flag_clicked"),
            blk("set_graphic_effect", { dropdowns: ["ghost"], inputs: [35] }),
            blk("forever", {
              branches: [[
                blk("goto_xy", {
                  inputs: [
                    { isReporter: true, reporter: blk("op_multiply", { inputs: [{ isReporter: true, reporter: blk("mouse_x") }, 0.15] }) },
                    { isReporter: true, reporter: blk("op_multiply", { inputs: [{ isReporter: true, reporter: blk("mouse_y") }, 0.45] }) }
                  ]
                })
              ]]
            })
          ]
        }
      ]
    },
    "155632190": {
      title: "Dance Tour! Street Dance",
      spriteName: "Penari",
      stacks: [
        {
          x: 36, y: 36,
          blocks: [
            blk("when_flag_clicked"),
            blk("say_for_secs", { inputs: ["Tekan Panah Kanan / Kiri!", 2] }),
            blk("forever", {
              branches: [[
                blk("change_y", { inputs: [10] }),
                blk("wait_secs", { inputs: [0.24] }),
                blk("change_y", { inputs: [-10] }),
                blk("wait_secs", { inputs: [0.24] })
              ]]
            })
          ]
        },
        {
          x: 340, y: 36,
          blocks: [
            blk("when_key_pressed", { dropdowns: [{ value: "ArrowRight", text: "right arrow" }] }),
            blk("next_costume"),
            blk("turn_right", { inputs: [15] }),
            blk("change_graphic_effect", { dropdowns: ["color"], inputs: [25] })
          ]
        },
        {
          x: 340, y: 205,
          blocks: [
            blk("when_key_pressed", { dropdowns: [{ value: "ArrowLeft", text: "left arrow" }] }),
            blk("next_costume"),
            blk("turn_left", { inputs: [15] }),
            blk("change_graphic_effect", { dropdowns: ["color"], inputs: [-25] })
          ]
        }
      ]
    },
    "166723841": {
      title: "Two Players Mini Battle",
      spriteName: "Pemain Merah",
      startX: -110,
      startY: 0,
      startSize: 95,
      variables: { "Skor Merah": 0, "Skor Biru": 0 },
      extraSprites: [
        {
          name: "Pemain Biru",
          x: 110,
          y: 0,
          size: 95,
          costumeName: "blue_player",
          svg: svgWrap(`<defs><radialGradient id="bGrad" cx="35%" cy="35%" r="65%"><stop offset="0%" stop-color="#93c5fd"/><stop offset="60%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#1d4ed8"/></radialGradient></defs><circle cx="50" cy="50" r="36" fill="url(#bGrad)"/>`)
        },
        {
          name: "Bola Energi",
          x: 0,
          y: 0,
          size: 70,
          costumeName: "energy_orb",
          svg: svgWrap(`<circle cx="50" cy="50" r="32" fill="#facc15"/><text x="50" y="61" text-anchor="middle" font-size="34">⚡</text>`)
        }
      ],
      stacks: [
        {
          x: 32, y: 32,
          blocks: [
            blk("when_flag_clicked"),
            blk("goto_xy", { inputs: [-110, 0] }),
            blk("set_var", { dropdowns: ["Skor Merah"], inputs: [0] }),
            blk("set_var", { dropdowns: ["Skor Biru"], inputs: [0] }),
            blk("say_for_secs", { inputs: ["Merah: WASD | Biru: Panah! ⚡", 2] })
          ]
        },
        {
          x: 350, y: 32,
          blocks: [
            blk("when_key_pressed", { dropdowns: ["w"] }),
            blk("change_y", { inputs: [12] })
          ]
        },
        {
          x: 350, y: 135,
          blocks: [
            blk("when_key_pressed", { dropdowns: ["s"] }),
            blk("change_y", { inputs: [-12] })
          ]
        },
        {
          x: 350, y: 238,
          blocks: [
            blk("when_key_pressed", { dropdowns: ["a"] }),
            blk("change_x", { inputs: [-12] })
          ]
        },
        {
          x: 350, y: 340,
          blocks: [
            blk("when_key_pressed", { dropdowns: ["d"] }),
            blk("change_x", { inputs: [12] })
          ]
        }
      ]
    },
    "177834952": {
      title: "Kamakura, Japanese Night Sky",
      spriteName: "Bintang Jatuh",
      startX: -220,
      startY: 130,
      startSize: 48,
      stacks: [
        {
          x: 40, y: 36,
          blocks: [
            blk("when_flag_clicked"),
            blk("forever", {
              branches: [[
                blk("goto_xy", { inputs: [-220, 130] }),
                blk("glide_xy", { inputs: [1.6, 220, 35] }),
                blk("wait_secs", { inputs: [0.6] })
              ]]
            })
          ]
        }
      ]
    },
    "188945063": {
      title: "Hair Dye Simulator Arcade",
      spriteName: "Karakter Salon",
      startX: 0,
      startY: 26,
      startSize: 210,
      stacks: [
        {
          x: 40, y: 36,
          blocks: [
            blk("when_sprite_clicked"),
            blk("next_costume")
          ]
        },
        {
          x: 340, y: 36,
          blocks: [
            blk("when_key_pressed", { dropdowns: ["space"] }),
            blk("switch_costume", { dropdowns: ["default_hair"] }),
            blk("say_for_secs", { inputs: ["🧼 Rambut bersih lagi!", 2] })
          ]
        }
      ]
    },
    "199056174": {
      title: "Kalkulator Cerdas Siswa",
      spriteName: "Kucing Pintar",
      startX: -148,
      startY: -55,
      startSize: 130,
      stacks: [
        {
          x: 40, y: 36,
          blocks: [
            blk("when_flag_clicked"),
            blk("say_for_secs", { inputs: ["Klik tombol kalkulator di kanan! 🧮", 2] })
          ]
        },
        {
          x: 40, y: 185,
          blocks: [
            blk("when_sprite_clicked"),
            blk("ask_wait", { inputs: ["Ketik angka atau klik tombol:"] })
          ]
        }
      ]
    },
    "200167285": {
      title: "Candle Effect Glow Particle",
      spriteName: "Api Lilin",
      startX: 0,
      startY: -12,
      startSize: 135,
      stacks: [
        {
          x: 40, y: 36,
          blocks: [
            blk("when_flag_clicked"),
            blk("forever", {
              branches: [[
                blk("point_direction", {
                  inputs: [{
                    isReporter: true,
                    reporter: blk("op_add", {
                      inputs: [
                        90,
                        { isReporter: true, reporter: blk("op_multiply", { inputs: [{ isReporter: true, reporter: blk("mouse_x") }, 0.14] }) }
                      ]
                    })
                  }]
                }),
                blk("change_graphic_effect", { dropdowns: ["brightness"], inputs: [10] }),
                blk("wait_secs", { inputs: [0.08] }),
                blk("change_graphic_effect", { dropdowns: ["brightness"], inputs: [-10] })
              ]]
            })
          ]
        }
      ]
    },
    "101740869": {
      title: "What It's Like to Wear Glasses",
      spriteName: "Kacamata",
      startX: 0,
      startY: -18,
      startSize: 185,
      stacks: [
        {
          x: 40, y: 36,
          blocks: [
            blk("when_flag_clicked"),
            blk("say_for_secs", { inputs: ["Klik layar / Spasi / Panah untuk ganti adegan!", 2] })
          ]
        },
        {
          x: 40, y: 175,
          blocks: [
            blk("when_key_pressed", { dropdowns: ["space"] }),
            blk("next_costume")
          ]
        },
        {
          x: 340, y: 36,
          blocks: [
            blk("when_key_pressed", { dropdowns: [{ value: "ArrowRight", text: "right arrow" }] }),
            blk("next_costume")
          ]
        },
        {
          x: 340, y: 175,
          blocks: [
            blk("when_key_pressed", { dropdowns: [{ value: "ArrowLeft", text: "left arrow" }] }),
            blk("next_costume")
          ]
        }
      ]
    },
    "118483976": {
      title: "Cookie Maker!!!",
      spriteName: "Kue Cokelat",
      startX: 0,
      startY: -22,
      startSize: 220,
      variables: { "Cookies": 0 },
      stacks: [
        {
          x: 40, y: 36,
          blocks: [
            blk("when_flag_clicked"),
            blk("set_var", { dropdowns: ["Cookies"], inputs: [0] })
          ]
        },
        {
          x: 40, y: 155,
          blocks: [
            blk("when_sprite_clicked"),
            blk("change_var", { dropdowns: ["Cookies"], inputs: [1] }),
            blk("change_size", { inputs: [15] }),
            blk("wait_secs", { inputs: [0.08] }),
            blk("change_size", { inputs: [-15] })
          ]
        }
      ]
    },
    "385049415": {
      title: "Banana - A Platformer v.03",
      spriteName: "Pisang Hero",
      startX: -180,
      startY: -92,
      startSize: 64,
      stacks: [
        {
          x: 40, y: 36,
          blocks: [
            blk("when_flag_clicked"),
            blk("goto_xy", { inputs: [-180, -92] }),
            blk("say_for_secs", { inputs: ["Panah Kiri/Kanan + Spasi!", 2] })
          ]
        },
        {
          x: 40, y: 185,
          blocks: [
            blk("when_key_pressed", { dropdowns: [{ value: "ArrowRight", text: "right arrow" }] }),
            blk("change_x", { inputs: [12] })
          ]
        },
        {
          x: 340, y: 36,
          blocks: [
            blk("when_key_pressed", { dropdowns: [{ value: "ArrowLeft", text: "left arrow" }] }),
            blk("change_x", { inputs: [-12] })
          ]
        },
        {
          x: 340, y: 160,
          blocks: [
            blk("when_key_pressed", { dropdowns: ["space"] }),
            blk("set_y", { inputs: [-22] }),
            blk("wait_secs", { inputs: [0.22] }),
            blk("set_y", { inputs: [-92] })
          ]
        }
      ]
    },
    "552713906": {
      title: "Soccer Labirynth",
      spriteName: "Bola Sepak",
      startX: -180,
      startY: 120,
      variables: { "Skor Gol": 0 },
      stacks: [
        {
          x: 32, y: 32,
          blocks: [
            blk("when_flag_clicked"),
            blk("goto_xy", { inputs: [-180, 120] }),
            blk("set_var", { dropdowns: ["Skor Gol"], inputs: [0] }),
            blk("forever", {
              branches: [[
                blk("if", {
                  inputs: [{ isReporter: true, reporter: blk("touching_color", { inputs: ["#15803d"] }) }],
                  branches: [[
                    blk("goto_xy", { inputs: [-180, 120] })
                  ]]
                }),
                blk("if", {
                  inputs: [{
                    isReporter: true,
                    reporter: blk("op_and", {
                      inputs: [
                        { isReporter: true, reporter: blk("op_gt", { inputs: [{ isReporter: true, reporter: blk("reporter_x") }, 155] }) },
                        { isReporter: true, reporter: blk("op_lt", { inputs: [{ isReporter: true, reporter: blk("reporter_y") }, -80] }) }
                      ]
                    })
                  }],
                  branches: [[
                    blk("change_var", { dropdowns: ["Skor Gol"], inputs: [1] }),
                    blk("say_for_secs", { inputs: ["GOOOL! ⚽", 1] }),
                    blk("goto_xy", { inputs: [-180, 120] })
                  ]]
                })
              ]]
            })
          ]
        },
        {
          x: 520, y: 32,
          blocks: [
            blk("when_key_pressed", { dropdowns: [{ value: "ArrowRight", text: "right arrow" }] }),
            blk("change_x", { inputs: [10] })
          ]
        },
        {
          x: 520, y: 135,
          blocks: [
            blk("when_key_pressed", { dropdowns: [{ value: "ArrowLeft", text: "left arrow" }] }),
            blk("change_x", { inputs: [-10] })
          ]
        },
        {
          x: 520, y: 238,
          blocks: [
            blk("when_key_pressed", { dropdowns: [{ value: "ArrowUp", text: "up arrow" }] }),
            blk("change_y", { inputs: [10] })
          ]
        },
        {
          x: 520, y: 340,
          blocks: [
            blk("when_key_pressed", { dropdowns: [{ value: "ArrowDown", text: "down arrow" }] }),
            blk("change_y", { inputs: [-10] })
          ]
        }
      ]
    },
    "579232847": {
      title: "DIY Flower Garden",
      spriteName: "Bunga",
      startX: -145,
      startY: -78,
      startSize: 72,
      stacks: [
        {
          x: 40, y: 36,
          blocks: [
            blk("when_flag_clicked"),
            blk("say_for_secs", { inputs: ["Klik rumput untuk menanam bunga! 🌸", 2] })
          ]
        },
        {
          x: 340, y: 36,
          blocks: [
            blk("when_sprite_clicked"),
            blk("create_clone", { dropdowns: ["myself"] }),
            blk("change_graphic_effect", { dropdowns: ["color"], inputs: [25] })
          ]
        }
      ]
    },
    "611446433": {
      title: "Snowflakes - Original Song + Cover",
      spriteName: "Keping Salju",
      startX: -190,
      startY: 120,
      startSize: 32,
      stacks: [
        {
          x: 40, y: 36,
          blocks: [
            blk("when_flag_clicked"),
            blk("forever", {
              branches: [[
                blk("play_sound_until_done", { dropdowns: ["Snowflakes Song"] })
              ]]
            })
          ]
        },
        {
          x: 380, y: 36,
          blocks: [
            blk("when_flag_clicked"),
            blk("forever", {
              branches: [[
                blk("wait_secs", { inputs: [0.05] }),
                blk("change_y", { inputs: [-10] }),
                blk("if_edge")
              ]]
            })
          ]
        }
      ]
    },
    "901234501": {
      title: "Petualangan Kucing di Luar Angkasa",
      spriteName: "Kucing Astronot",
      startX: -95,
      startY: -40,
      startSize: 110,
      stacks: [
        {
          x: 40, y: 36,
          blocks: [
            blk("when_flag_clicked"),
            blk("say_for_secs", { inputs: ["Halo Robot! Siap menjelajah Mars?", 2] }),
            blk("broadcast", { inputs: ["adegan2"] })
          ]
        },
        {
          x: 340, y: 36,
          blocks: [
            blk("when_receive", { inputs: ["adegan2"] }),
            blk("say_for_secs", { inputs: ["Lihat! Ada kristal bercahaya!", 2] })
          ]
        },
        {
          x: 40, y: 190,
          blocks: [
            blk("when_key_pressed", { dropdowns: ["space"] }),
            blk("say_for_secs", { inputs: ["Lanjut dialog berikutnya! 🚀", 1.5] })
          ]
        }
      ]
    },
    "901234502": {
      title: "Demo Fisika Pong Pantul",
      spriteName: "Bola Pong",
      startX: 0,
      startY: 40,
      startSize: 56,
      variables: { "Skor Pantul": 0 },
      stacks: [
        {
          x: 40, y: 36,
          blocks: [
            blk("when_flag_clicked"),
            blk("set_var", { dropdowns: ["Skor Pantul"], inputs: [0] }),
            blk("goto_xy", { inputs: [0, 40] }),
            blk("point_direction", { inputs: [45] }),
            blk("say_for_secs", { inputs: ["Geser mouse / Panah Kiri-Kanan! 🏓", 1.5] })
          ]
        }
      ]
    }
  };

  function svgWrap(inner, w, h) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w || 100}" height="${h || 100}" viewBox="0 0 ${w || 100} ${h || 100}">${inner}</svg>`;
  }

  const ASSETS = {
    "132142374": {
      costumes: [{
        name: "bread_cheese",
        svg: svgWrap(`<g transform="translate(28,54) rotate(-8)"><ellipse cx="0" cy="0" rx="24" ry="12" fill="#b36b22"/><ellipse cx="-1" cy="-2" rx="21" ry="9.5" fill="#d98b38"/><path d="M-13,-3 Q-9,2 -5,-3 Q-1,2 3,-3 Q7,2 11,-3" fill="none" stroke="#8c4e10" stroke-width="2" stroke-linecap="round"/></g><g transform="translate(74,56)"><polygon points="-4,-14 22,12 -16,14" fill="#f59e0b"/><circle cx="-4" cy="5" r="2.2" fill="#d97706"/><circle cx="7" cy="4" r="2.6" fill="#d97706"/><circle cx="3" cy="-3" r="1.8" fill="#d97706"/><circle cx="12" cy="8" r="2.2" fill="#d97706"/></g>`)
      }],
      backdrop: svgWrap(`<rect width="480" height="360" fill="#fef3c7"/><text x="240" y="55" text-anchor="middle" font-size="24" font-weight="bold" fill="#065f46" font-family="sans-serif">Bread &amp; Cheese Animation</text><text x="240" y="78" text-anchor="middle" font-size="14" fill="#059669" font-family="sans-serif">Karya Desain Vektor Siswa Ruang KKA</text>`, 480, 360)
    },
    "144216877": {
      costumes: [{
        name: "fog_band",
        svg: svgWrap(`<rect x="0" y="34" width="100" height="24" fill="#ffffff" opacity="0.65"/><rect x="0" y="54" width="100" height="18" fill="#ffffff" opacity="0.38"/>`)
      }],
      backdrop: svgWrap(`<rect width="480" height="360" fill="#1e293b"/><text x="240" y="50" text-anchor="middle" font-size="22" font-weight="bold" fill="#ffffff" font-family="sans-serif">FOREST FOG - DIENG</text>${Array.from({length: 14}, (_, i) => { const x = 15 + i * 35; return `<polygon points="${x},360 ${x+15},200 ${x+30},360" fill="#0f172a"/>`; }).join("")}`, 480, 360)
    },
    "155632190": {
      costumes: [
        {
          name: "dance1",
          svg: svgWrap(`<text x="50" y="72" text-anchor="middle" font-size="68">🕺</text>`)
        },
        {
          name: "dance2",
          svg: svgWrap(`<text x="50" y="72" text-anchor="middle" font-size="68">💃</text>`)
        },
        {
          name: "dance3",
          svg: svgWrap(`<text x="50" y="72" text-anchor="middle" font-size="68">🤸</text>`)
        },
        {
          name: "dance4",
          svg: svgWrap(`<text x="50" y="72" text-anchor="middle" font-size="68">🙌</text>`)
        }
      ],
      backdrop: svgWrap(`<rect width="480" height="360" fill="#0f172a"/><rect x="0" y="260" width="80" height="100" fill="#ec4899" opacity="0.35"/><rect x="80" y="260" width="80" height="100" fill="#8b5cf6" opacity="0.35"/><rect x="160" y="260" width="80" height="100" fill="#06b6d4" opacity="0.35"/><rect x="240" y="260" width="80" height="100" fill="#10b981" opacity="0.35"/><rect x="320" y="260" width="80" height="100" fill="#f59e0b" opacity="0.35"/><rect x="400" y="260" width="80" height="100" fill="#ec4899" opacity="0.35"/>`, 480, 360)
    },
    "166723841": {
      costumes: [{
        name: "red_player",
        svg: svgWrap(`<defs><radialGradient id="rGrad" cx="35%" cy="35%" r="65%"><stop offset="0%" stop-color="#fca5a5"/><stop offset="60%" stop-color="#ef4444"/><stop offset="100%" stop-color="#b91c1c"/></radialGradient></defs><circle cx="50" cy="50" r="36" fill="url(#rGrad)"/>`)
      }],
      backdrop: svgWrap(`<rect width="480" height="360" fill="#0f172a"/><text x="240" y="342" text-anchor="middle" font-size="12" fill="#94a3b8" font-family="sans-serif">Merah: WASD  |  Biru: Tombol Panah</text>`, 480, 360)
    },
    "177834952": {
      costumes: [{
        name: "shooting_star",
        svg: svgWrap(`<line x1="12" y1="36" x2="72" y2="54" stroke="#fef08a" stroke-width="7" stroke-linecap="round"/><circle cx="74" cy="54" r="10" fill="#ffffff"/>`)
      }],
      backdrop: svgWrap(`<defs><linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#312e81"/></linearGradient></defs><rect width="480" height="360" fill="url(#nightSky)"/>${Array.from({length: 22}, (_, i) => `<circle cx="${(i * 53) % 480}" cy="${(i * 29) % 210}" r="${1.5 + (i % 3) * 0.7}" fill="#ffffff"/>`).join("")}<circle cx="380" cy="78" r="34" fill="#fef08a"/><polygon points="40,360 180,175 320,360" fill="#1e1b4b"/><rect x="320" y="240" width="14" height="120" fill="#dc2626"/><rect x="400" y="240" width="14" height="120" fill="#dc2626"/><rect x="304" y="240" width="126" height="14" fill="#dc2626"/><rect x="312" y="260" width="110" height="9" fill="#dc2626"/>`, 480, 360)
    },
    "188945063": {
      costumes: [
        {
          name: "pink_hair",
          svg: svgWrap(`<circle cx="50" cy="48" r="34" fill="#ec4899"/><circle cx="50" cy="54" r="24" fill="#fde68a"/><circle cx="41" cy="52" r="3" fill="#0f172a"/><circle cx="59" cy="52" r="3" fill="#0f172a"/><path d="M43 63 Q50 69 57 63" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>`)
        },
        {
          name: "purple_hair",
          svg: svgWrap(`<circle cx="50" cy="48" r="34" fill="#8b5cf6"/><circle cx="50" cy="54" r="24" fill="#fde68a"/><circle cx="41" cy="52" r="3" fill="#0f172a"/><circle cx="59" cy="52" r="3" fill="#0f172a"/><path d="M43 63 Q50 69 57 63" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>`)
        },
        {
          name: "cyan_hair",
          svg: svgWrap(`<circle cx="50" cy="48" r="34" fill="#06b6d4"/><circle cx="50" cy="54" r="24" fill="#fde68a"/><circle cx="41" cy="52" r="3" fill="#0f172a"/><circle cx="59" cy="52" r="3" fill="#0f172a"/><path d="M43 63 Q50 69 57 63" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>`)
        },
        {
          name: "amber_hair",
          svg: svgWrap(`<circle cx="50" cy="48" r="34" fill="#f59e0b"/><circle cx="50" cy="54" r="24" fill="#fde68a"/><circle cx="41" cy="52" r="3" fill="#0f172a"/><circle cx="59" cy="52" r="3" fill="#0f172a"/><path d="M43 63 Q50 69 57 63" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>`)
        },
        {
          name: "default_hair",
          svg: svgWrap(`<circle cx="50" cy="48" r="34" fill="#1e293b"/><circle cx="50" cy="54" r="24" fill="#fde68a"/><circle cx="41" cy="52" r="3" fill="#0f172a"/><circle cx="59" cy="52" r="3" fill="#0f172a"/><path d="M43 63 Q50 69 57 63" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>`)
        }
      ],
      backdrop: svgWrap(`<rect width="480" height="360" fill="#fdf2f8"/>`, 480, 360)
    },
    "199056174": {
      costumes: [{
        name: "mascot",
        svg: svgWrap(`<circle cx="50" cy="50" r="36" fill="#ffab19" stroke="#1e293b" stroke-width="3"/><circle cx="38" cy="43" r="4" fill="#0f172a"/><circle cx="62" cy="43" r="4" fill="#0f172a"/><path d="M40 56 Q50 65 60 56" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>`)
      }],
      backdrop: svgWrap(`<rect width="480" height="360" fill="#ecfdf5"/>`, 480, 360)
    },
    "200167285": {
      costumes: [{
        name: "candle_flame",
        svg: svgWrap(`<defs><radialGradient id="cGlow" cx="50%" cy="55%" r="50%"><stop offset="0%" stop-color="#fb923c" stop-opacity="0.65"/><stop offset="100%" stop-color="#fb923c" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="52" r="44" fill="url(#cGlow)"/><path d="M50 18 C64 40 66 64 50 74 C34 64 36 40 50 18 Z" fill="#f97316"/><path d="M50 34 C58 48 58 63 50 69 C42 63 42 48 50 34 Z" fill="#fef08a"/>`)
      }],
      backdrop: svgWrap(`<rect width="480" height="360" fill="#0f172a"/><rect x="238" y="196" width="4" height="16" fill="#64748b"/><rect x="214" y="210" width="52" height="106" rx="10" fill="#f1f5f9"/><rect x="214" y="210" width="14" height="106" rx="6" fill="#cbd5e1" opacity="0.45"/>`, 480, 360)
    },
    "101740869": {
      costumes: [
        {
          name: "Kotak",
          svg: svgWrap(`<circle cx="50" cy="50" r="36" fill="#fde68a" stroke="#1e293b" stroke-width="3"/><circle cx="36" cy="46" r="3" fill="#0f172a"/><circle cx="64" cy="46" r="3" fill="#0f172a"/><path d="M41 60 Q50 67 59 60" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/><rect x="22" y="38" width="22" height="16" rx="3" fill="rgba(56,189,248,0.22)" stroke="#0f172a" stroke-width="3"/><rect x="56" y="38" width="22" height="16" rx="3" fill="rgba(56,189,248,0.22)" stroke="#0f172a" stroke-width="3"/><line x1="44" y1="45" x2="56" y2="45" stroke="#0f172a" stroke-width="3"/>`)
        },
        {
          name: "Bulat",
          svg: svgWrap(`<circle cx="50" cy="50" r="36" fill="#fde68a" stroke="#1e293b" stroke-width="3"/><circle cx="36" cy="46" r="3" fill="#0f172a"/><circle cx="64" cy="46" r="3" fill="#0f172a"/><path d="M41 60 Q50 67 59 60" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/><circle cx="34" cy="46" r="11" fill="rgba(56,189,248,0.22)" stroke="#b45309" stroke-width="3"/><circle cx="66" cy="46" r="11" fill="rgba(56,189,248,0.22)" stroke="#b45309" stroke-width="3"/><line x1="45" y1="46" x2="55" y2="46" stroke="#b45309" stroke-width="3"/>`)
        },
        {
          name: "Cat-Eye",
          svg: svgWrap(`<circle cx="50" cy="50" r="36" fill="#fde68a" stroke="#1e293b" stroke-width="3"/><circle cx="36" cy="46" r="3" fill="#0f172a"/><circle cx="64" cy="46" r="3" fill="#0f172a"/><path d="M41 60 Q50 67 59 60" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/><polygon points="20,36 45,41 43,54 25,53" fill="rgba(232,121,249,0.25)" stroke="#9333ea" stroke-width="3"/><polygon points="80,36 55,41 57,54 75,53" fill="rgba(232,121,249,0.25)" stroke="#9333ea" stroke-width="3"/><line x1="45" y1="45" x2="55" y2="45" stroke="#9333ea" stroke-width="3"/>`)
        },
        {
          name: "Aviator",
          svg: svgWrap(`<circle cx="50" cy="50" r="36" fill="#fde68a" stroke="#1e293b" stroke-width="3"/><circle cx="36" cy="46" r="3" fill="#0f172a"/><circle cx="64" cy="46" r="3" fill="#0f172a"/><path d="M41 60 Q50 67 59 60" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/><path d="M22 39 L46 39 L44 54 Q34 60 24 52 Z" fill="rgba(16,185,129,0.24)" stroke="#0f766e" stroke-width="3"/><path d="M78 39 L54 39 L56 54 Q66 60 76 52 Z" fill="rgba(16,185,129,0.24)" stroke="#0f766e" stroke-width="3"/><line x1="46" y1="41" x2="54" y2="41" stroke="#0f766e" stroke-width="3"/>`)
        }
      ],
      backdrop: svgWrap(`<rect width="480" height="360" fill="#e0f2fe"/>`, 480, 360)
    },
    "118483976": {
      costumes: [{
        name: "cookie",
        svg: svgWrap(`<circle cx="50" cy="50" r="40" fill="#d97706" stroke="#78350f" stroke-width="3"/><circle cx="35" cy="36" r="5" fill="#451a03"/><circle cx="62" cy="34" r="4.5" fill="#451a03"/><circle cx="48" cy="54" r="5.5" fill="#451a03"/><circle cx="34" cy="64" r="4.5" fill="#451a03"/><circle cx="66" cy="62" r="5" fill="#451a03"/>`)
      }],
      backdrop: svgWrap(`<rect width="480" height="360" fill="#fef3c7"/>`, 480, 360)
    },
    "385049415": {
      costumes: [{
        name: "cube_hero",
        svg: svgWrap(`<rect x="14" y="14" width="72" height="72" rx="6" fill="#facc15" stroke="#854d0e" stroke-width="6"/>`)
      }],
      backdrop: svgWrap(`<rect width="480" height="360" fill="#bae6fd"/><text x="240" y="34" text-anchor="middle" font-size="14" font-weight="bold" fill="#0f172a" font-family="sans-serif">Panah Kiri/Kanan + Spasi untuk Lompat!</text><rect x="0" y="290" width="480" height="70" fill="#16a34a"/><polygon points="220,290 240,250 260,290" fill="#ef4444"/>`, 480, 360)
    },
    "552713906": {
      costumes: [{
        name: "soccer_ball",
        svg: svgWrap(`<circle cx="50" cy="50" r="36" fill="#ffffff" stroke="#0f172a" stroke-width="3"/><polygon points="50,34 62,43 57,57 43,57 38,43" fill="#0f172a"/>`)
      }],
      backdrop: svgWrap(`<rect width="480" height="360" fill="#dcfce7"/><rect x="140" y="0" width="20" height="230" fill="#15803d"/><rect x="280" y="120" width="20" height="240" fill="#15803d"/><rect x="395" y="260" width="65" height="70" fill="#ffffff" stroke="#0f172a" stroke-width="3"/><text x="427" y="300" text-anchor="middle" font-size="13" font-weight="bold" fill="#0f172a" font-family="sans-serif">GOAL</text>`, 480, 360)
    },
    "579232847": {
      costumes: [{
        name: "flower",
        svg: svgWrap(`<line x1="50" y1="52" x2="50" y2="90" stroke="#15803d" stroke-width="5"/><circle cx="50" cy="24" r="12" fill="#ec4899"/><circle cx="68" cy="38" r="12" fill="#ec4899"/><circle cx="32" cy="38" r="12" fill="#ec4899"/><circle cx="40" cy="56" r="12" fill="#ec4899"/><circle cx="60" cy="56" r="12" fill="#ec4899"/><circle cx="50" cy="42" r="10" fill="#fde047"/>`)
      }],
      backdrop: svgWrap(`<rect width="480" height="360" fill="#bae6fd"/><text x="240" y="34" text-anchor="middle" font-size="14" font-weight="bold" fill="#0f172a" font-family="sans-serif">Klik rumput untuk menanam bunga! 🌸</text><rect x="0" y="210" width="480" height="150" fill="#4ade80"/>`, 480, 360)
    },
    "611446433": {
      costumes: [{
        name: "snowflake",
        svg: svgWrap(`<circle cx="50" cy="50" r="18" fill="#ffffff"/>`)
      }],
      backdrop: svgWrap(`<rect width="480" height="360" fill="#0f172a"/><circle cx="390" cy="70" r="32" fill="#fef08a"/>`, 480, 360)
    },
    "901234501": {
      costumes: [{
        name: "astro_cat",
        svg: svgWrap(`<polygon points="24,42 20,16 42,28" fill="#f59e0b" stroke="#b45309" stroke-width="2" stroke-linejoin="round"/><polygon points="76,42 80,16 58,28" fill="#f59e0b" stroke="#b45309" stroke-width="2" stroke-linejoin="round"/><polygon points="26,38 24,22 38,30" fill="#fda4af"/><polygon points="74,38 76,22 62,30" fill="#fda4af"/><rect x="20" y="28" width="60" height="50" rx="22" fill="#fbbf24" stroke="#b45309" stroke-width="2"/><circle cx="38" cy="48" r="4" fill="#0f172a"/><circle cx="62" cy="48" r="4" fill="#0f172a"/><ellipse cx="30" cy="56" rx="4.5" ry="2.8" fill="#fb7185" opacity="0.65"/><ellipse cx="70" cy="56" rx="4.5" ry="2.8" fill="#fb7185" opacity="0.65"/><polygon points="47,54 53,54 50,58" fill="#ea580c"/><path d="M43 61 Q50 67 57 61" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/><line x1="12" y1="50" x2="25" y2="52" stroke="#b45309" stroke-width="2" stroke-linecap="round"/><line x1="12" y1="57" x2="25" y2="57" stroke="#b45309" stroke-width="2" stroke-linecap="round"/><line x1="88" y1="50" x2="75" y2="52" stroke="#b45309" stroke-width="2" stroke-linecap="round"/><line x1="88" y1="57" x2="75" y2="57" stroke="#b45309" stroke-width="2" stroke-linecap="round"/>`)
      }],
      backdrop: svgWrap(`<rect width="480" height="360" fill="#1e1b4b"/><circle cx="53" cy="37" r="2" fill="#fff"/><circle cx="106" cy="74" r="2" fill="#fff"/><circle cx="159" cy="111" r="2" fill="#fff"/><circle cx="212" cy="148" r="2" fill="#fff"/><circle cx="265" cy="185" r="2" fill="#fff"/><circle cx="318" cy="222" r="2" fill="#fff"/><circle cx="371" cy="259" r="2" fill="#fff"/><circle cx="424" cy="296" r="2" fill="#fff"/><circle cx="477" cy="333" r="2" fill="#fff"/><circle cx="50" cy="110" r="2" fill="#fff"/><circle cx="103" cy="147" r="2" fill="#fff"/><circle cx="156" cy="184" r="2" fill="#fff"/><circle cx="209" cy="221" r="2" fill="#fff"/><circle cx="262" cy="258" r="2" fill="#fff"/><circle cx="315" cy="295" r="2" fill="#fff"/><circle cx="368" cy="332" r="2" fill="#fff"/><circle cx="421" cy="49" r="2" fill="#fff"/><circle cx="77" cy="285" r="2" fill="#fff"/><circle cx="130" cy="322" r="2" fill="#fff"/><circle cx="183" cy="59" r="2" fill="#fff"/><circle cx="236" cy="96" r="2" fill="#fff"/><circle cx="289" cy="133" r="2" fill="#fff"/><circle cx="342" cy="170" r="2" fill="#fff"/><circle cx="395" cy="207" r="2" fill="#fff"/><circle cx="448" cy="244" r="2" fill="#fff"/>`, 480, 360)
    },
    "901234502": {
      costumes: [{
        name: "pong_ball",
        svg: svgWrap(`<circle cx="50" cy="50" r="28" fill="#fde047" stroke="#ffffff" stroke-width="3"/>`)
      }],
      backdrop: svgWrap(`<rect width="480" height="360" fill="#064e3b"/>`, 480, 360)
    }
  };

  // Gallery audio engine inside Scratch Studio so Green Flag plays matching music/SFX
  let studioMusicTimer = null;
  let studioStep = 0;
  let preloadPaused = false;

  function studioBeep(freq, dur, type, vol) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!window.__studioPreloadAC) window.__studioPreloadAC = new AC();
      const ac = window.__studioPreloadAC;
      if (ac.state === "suspended") ac.resume().catch(() => {});
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, ac.currentTime);
      g.gain.setValueAtTime(vol || 0.06, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + (dur || 0.14));
      osc.connect(g); g.connect(ac.destination);
      osc.start(); osc.stop(ac.currentTime + (dur || 0.14) + 0.02);
    } catch (e) {}
  }

  function stopStudioMusic() {
    if (studioMusicTimer) {
      clearInterval(studioMusicTimer);
      studioMusicTimer = null;
    }
  }

  function startStudioMusicFor(pid) {
    stopStudioMusic();
    if (pid === "155632190") {
      // Street Dance Beat
      const bass = [130.81, 130.81, 155.56, 174.61, 196.00, 174.61, 155.56, 146.83];
      const lead = [523.25, 0, 622.25, 587.33, 523.25, 698.46, 622.25, 0];
      const tick = () => {
        const i = studioStep % bass.length;
        studioBeep(bass[i], 0.16, "triangle", 0.08);
        if (lead[i]) studioBeep(lead[i], 0.12, "square", 0.035);
        studioStep += 1;
      };
      tick();
      studioMusicTimer = setInterval(tick, 240);
    } else if (pid === "611446433") {
      // Only play Snowflakes melody if a sound block is present in the workspace
      const hasSoundBlock = document.querySelector('#workspace-canvas .scratch-block[data-type="play_sound_until_done"], #workspace-canvas .scratch-block[data-type="start_sound"]');
      if (!hasSoundBlock) return;
      const notes = [523.25, 659.25, 783.99, 987.77, 880.00, 783.99, 659.25, 587.33];
      const tick = () => {
        if (preloadPaused) return;
        studioBeep(notes[studioStep % notes.length], 0.35, "triangle", 0.08);
        studioStep += 1;
      };
      tick();
      studioMusicTimer = setInterval(tick, 340);
    } else if (pid === "901234501") {
      // Space synth
      const notes = [261.63, 329.63, 392.00, 523.25, 392.00, 329.63];
      const tick = () => {
        studioBeep(notes[studioStep % notes.length], 0.45, "sine", 0.055);
        studioStep += 1;
      };
      tick();
      studioMusicTimer = setInterval(tick, 480);
    } else {
      studioBeep(523.25, 0.1, "triangle", 0.05);
      setTimeout(() => studioBeep(659.25, 0.14, "triangle", 0.05), 90);
    }
  }

  function updateSpriteListCard(preset, asset) {
    const list = document.getElementById("sprite-list");
    if (list) {
      const item = list.querySelector(".sprite-item");
      if (item) {
        item.title = preset.spriteName || "Sprite";
        const labelEl = item.querySelector(".sprite-label");
        if (labelEl) labelEl.textContent = preset.spriteName || "Sprite";
        const svgStr = asset.costumes && asset.costumes[0] && asset.costumes[0].svg;
        if (svgStr) {
          const dataUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgStr);
          const oldMedia = item.querySelector("canvas, img");
          const img = document.createElement("img");
          img.src = dataUrl;
          img.alt = preset.spriteName || "Sprite";
          if (oldMedia) oldMedia.replaceWith(img);
          else item.prepend(img);
        }
      }
    }
    if (asset.backdrop) {
      const bdThumb = document.getElementById("stage-backdrop-thumb");
      const bdNameEl = document.getElementById("stage-backdrop-name");
      if (bdThumb) {
        const bdUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(asset.backdrop);
        bdThumb.style.backgroundImage = `url("${bdUrl}")`;
        bdThumb.style.backgroundSize = "cover";
        bdThumb.style.backgroundPosition = "center";
      }
      if (bdNameEl) bdNameEl.textContent = preset.title;
    }
  }

  function attachStageEffects(pid) {
    if (!["132142374", "177834952"].includes(pid)) return;
    if (window.__stageFxBound) return;
    window.__stageFxBound = true;

    const stageCvs = document.getElementById("stage-canvas") || document.querySelector(".stage-wrapper canvas");
    if (!stageCvs || !stageCvs.parentElement) return;
    const host = stageCvs.parentElement;
    if (getComputedStyle(host).position === "static") host.style.position = "relative";

    const fxCvs = document.createElement("canvas");
    fxCvs.width = 480;
    fxCvs.height = 360;
    fxCvs.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:8;";
    host.appendChild(fxCvs);
    const fctx = fxCvs.getContext("2d");
    let particles = [];
    let rafId = 0;

    function spawnSparkles(cx, cy, icons, count) {
      for (let i = 0; i < (count || 14); i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.4 + Math.random() * 2.8;
        particles.push({
          x: cx + (Math.random() - 0.5) * 80,
          y: cy + (Math.random() - 0.5) * 50,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.8,
          icon: icons[i % icons.length],
          size: 16 + Math.random() * 12,
          life: 1
        });
      }
      if (!rafId) loop();
    }

    function spawnFireworkDots(cx, cy) {
      const cols = ["#38bdf8", "#fb7185", "#fde047", "#34d399", "#f472b6", "#ffffff"];
      for (let i = 0; i < 24; i++) {
        const ang = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.25;
        const spd = 1.6 + Math.random() * 2.4;
        particles.push({
          dot: true,
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: cols[i % cols.length],
          size: 3.2 + Math.random() * 1.8,
          life: 1
        });
      }
      if (!rafId) loop();
    }

    function drawStaticHint() {
      if (pid !== "177834952") return;
      fctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      fctx.font = "13px sans-serif";
      fctx.textAlign = "left";
      fctx.fillText("✨ Klik area langit untuk kembang api!", 14, 24);
    }

    function loop() {
      fctx.clearRect(0, 0, 480, 360);
      drawStaticHint();
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.dot) p.vy += 0.04;
        p.life -= p.dot ? 0.02 : 0.025;
        if (p.life > 0) {
          fctx.save();
          fctx.globalAlpha = Math.max(0, p.life);
          if (p.dot) {
            fctx.fillStyle = p.color;
            fctx.beginPath();
            fctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            fctx.fill();
          } else {
            fctx.font = `${Math.round(p.size)}px sans-serif`;
            fctx.textAlign = "center";
            fctx.fillText(p.icon, p.x, p.y);
          }
          fctx.restore();
        }
      });
      particles = particles.filter((p) => p.life > 0);
      if (particles.length) {
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = 0;
        fctx.clearRect(0, 0, 480, 360);
        drawStaticHint();
      }
    }
    drawStaticHint();

    stageCvs.addEventListener("click", (e) => {
      const r = stageCvs.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 480;
      const y = ((e.clientY - r.top) / r.height) * 360;
      if (pid === "132142374") {
        spawnSparkles(x, y, ["✨", "⭐", "🌟"], 16);
        studioBeep(880, 0.12, "triangle", 0.06);
      } else if (pid === "177834952") {
        spawnFireworkDots(x, y);
        studioBeep(660, 0.14, "sine", 0.07);
      } else if (pid === "579232847") {
        spawnSparkles(x, y, ["🌸", "🌼", "🌺"], 10);
        studioBeep(740, 0.12, "triangle", 0.06);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      if (pid === "132142374" && e.key === " ") {
        spawnSparkles(240, 210, ["✨", "⭐", "🌟"], 18);
        studioBeep(880, 0.12, "triangle", 0.06);
      }
    });
  }

  function applyPreload() {
    const params = new URLSearchParams(window.location.search);
    const pid = params.get("project_id");
    if (!pid || !GALLERY_PRESETS[pid]) return;
    const preset = GALLERY_PRESETS[pid];
    const asset = ASSETS[pid] || {};
    const bdName = "bd_" + pid;

    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      if (typeof window.deserializeProject === "function") {
        clearInterval(timer);
        if (pid === "611446433" && typeof soundLibrary !== "undefined" && Array.isArray(soundLibrary)) {
          if (!soundLibrary.some((s) => s.name === "Snowflakes Song")) {
            soundLibrary.unshift({
              id: "snd-snowflakes",
              name: "Snowflakes Song",
              builtin: false,
              buffer: null,
              undoBuffer: null,
              undoStack: [],
              redoStack: [],
              duration: 0.34
            });
            if (typeof soundsChanged === "function") soundsChanged();
          }
        }
        if (pid !== "901234501" && typeof window.playSoundByName === "function" && !window.__galleryMuteMeow) {
          window.__galleryMuteMeow = true;
          const origPlaySound = window.playSoundByName;
          let snowNoteIdx = 0;
          const snowNotes = [523.25, 659.25, 783.99, 987.77, 880.00, 783.99, 659.25, 587.33];
          window.playSoundByName = function (name, waitUntilDone) {
            const key = String(name || "").toLowerCase();
            if (key === "snowflakes song") {
              return waitUntilDone
                ? new Promise((resolve) => setTimeout(resolve, 340))
                : Promise.resolve();
            }
            if (key === "meow") {
              return Promise.resolve();
            }
            return origPlaySound.call(this, name, waitUntilDone);
          };
        }
        try {
          window.deserializeProject({
            kka_scratch_format: "1.0",
            app: "Ruang KKA Scratch Studio",
            title: preset.title,
            sprite: {
              name: preset.spriteName || "Kucing",
              x: typeof preset.startX === "number" ? preset.startX : 0,
              y: typeof preset.startY === "number" ? preset.startY : 0,
              direction: 90,
              size: typeof preset.startSize === "number" ? preset.startSize : 100,
              visible: true,
              deleted: false,
              isCat: false,
              costume: (asset.costumes && asset.costumes[0] && asset.costumes[0].name) || "costume1",
              rotationStyle: "all-around"
            },
            customCostumes: asset.costumes || [],
            customBackdrop: asset.backdrop ? { name: bdName, svg: asset.backdrop } : null,
            backdrop: { current: asset.backdrop ? bdName : "backdrop1" },
            variables: preset.variables || {},
            stacks: preset.stacks
          });

          if (typeof state !== "undefined" && state.sprite) {
            state.sprite.isCat = false;
            state.sprite.deleted = false;
            if (typeof COSTUME_DEFINITIONS !== "undefined") {
              state.sprite.costumes = COSTUME_DEFINITIONS;
            }
            state.sprites = [state.sprite];
            if (Array.isArray(preset.extraSprites)) {
              preset.extraSprites.forEach((ex, i) => {
                const exCostumes = [{ name: ex.costumeName, color: "#3b82f6", detail: "none", svg: ex.svg }];
                if (typeof getArtImage === "function" && ex.svg) getArtImage(ex.svg);
                state.sprites.push({
                  name: ex.name,
                  x: ex.x || 0,
                  y: ex.y || 0,
                  direction: 90,
                  size: ex.size || 100,
                  visible: true,
                  deleted: false,
                  isCat: false,
                  costume: ex.costumeName,
                  costumes: exCostumes,
                  rotationStyle: "all-around",
                  graphicEffects: { color: 0, fisheye: 0, whirl: 0, pixelate: 0, mosaic: 0, brightness: 0, ghost: 0 },
                  layer: i + 1
                });
              });
            }
            state.activeSpriteIndex = 0;
          }
          if (typeof getArtImage === "function") {
            (asset.costumes || []).forEach((c) => { if (c && c.svg) getArtImage(c.svg); });
            if (asset.backdrop) getArtImage(asset.backdrop);
          }
          if (typeof window.renderSpriteList === "function") window.renderSpriteList();
          if (typeof window.renderCostumesList === "function") window.renderCostumesList();
          if (typeof window.renderBackdropList === "function") window.renderBackdropList();
          if (typeof updateSpriteInfo === "function") updateSpriteInfo();
          if (typeof renderStage === "function") renderStage();

          setTimeout(() => {
            if (pid === "611446433" && typeof soundLibrary !== "undefined" && Array.isArray(soundLibrary)) {
              if (!soundLibrary.some((s) => s.name === "Snowflakes Song")) {
                soundLibrary.unshift({
                  id: "snd-snowflakes",
                  name: "Snowflakes Song",
                  builtin: false,
                  buffer: null,
                  undoBuffer: null,
                  undoStack: [],
                  redoStack: [],
                  duration: 0.34
                });
              }
              if (typeof soundsChanged === "function") soundsChanged();
              document.querySelectorAll('#workspace-canvas .scratch-block[data-type="play_sound_until_done"] .custom-dropdown[data-source="sounds"]').forEach((dd) => {
                dd.dataset.value = "Snowflakes Song";
                const lbl = dd.querySelector(".custom-dropdown-selected");
                if (lbl) lbl.textContent = "Snowflakes Song";
              });
            }
            updateSpriteListCard(preset, asset);
            if (typeof renderStage === "function") renderStage();
          }, 150);
          setTimeout(() => {
            updateSpriteListCard(preset, asset);
            if (typeof renderStage === "function") renderStage();
          }, 400);

          const gf = document.getElementById("green-flag-btn");
          const sb = document.getElementById("stop-btn");
          const stageCvsHost = (document.getElementById("stage-canvas") || document.querySelector(".stage-wrapper canvas"))?.parentElement;
          let pauseOverlay = document.getElementById("preload-pause-overlay");
          if (!pauseOverlay && stageCvsHost) {
            if (getComputedStyle(stageCvsHost).position === "static") stageCvsHost.style.position = "relative";
            pauseOverlay = document.createElement("div");
            pauseOverlay.id = "preload-pause-overlay";
            pauseOverlay.style.cssText = "display:none;position:absolute;inset:0;background:rgba(15,23,42,0.48);z-index:15;pointer-events:none;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-family:sans-serif;padding:16px;";
            pauseOverlay.innerHTML = `<div style="font-size:17px;font-weight:800;color:#ffffff;letter-spacing:0.3px;">⏸ DIJEDA (PAUSED)</div><div style="font-size:12px;color:#e2e8f0;margin-top:6px;">Klik tombol merah atau bendera hijau untuk melanjutkan</div>`;
            stageCvsHost.appendChild(pauseOverlay);
          }
          if (gf && !gf.dataset.preloadBound) {
            gf.dataset.preloadBound = "1";
            gf.addEventListener("click", () => {
              preloadPaused = false;
              if (pauseOverlay) pauseOverlay.style.display = "none";
              startStudioMusicFor(pid);
            });
          }
          if (sb && !sb.dataset.preloadBound) {
            sb.dataset.preloadBound = "1";
            sb.addEventListener("click", () => {
              if (!preloadPaused) {
                preloadPaused = true;
                stopStudioMusic();
                if (typeof stopAllSounds === "function") stopAllSounds();
                if (pauseOverlay) pauseOverlay.style.display = "flex";
              } else {
                preloadPaused = false;
                if (pauseOverlay) pauseOverlay.style.display = "none";
                if (gf) gf.click();
              }
            });
          }
          attachStageEffects(pid);
          if (pid === "901234502" && !window.__pongPreloadBound) {
            window.__pongPreloadBound = true;
            const stageCvs = document.getElementById("stage-canvas") || document.querySelector(".stage-wrapper canvas");
            if (stageCvs && stageCvs.parentElement) {
              const host = stageCvs.parentElement;
              if (getComputedStyle(host).position === "static") host.style.position = "relative";
              const cv = document.createElement("canvas");
              cv.width = 480;
              cv.height = 360;
              cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:8;";
              host.appendChild(cv);
              const pctx = cv.getContext("2d");
              let paddleX = 240;
              let bx = 240;
              let by = 140;
              let vx = 3.2;
              let vy = 2.8;
              let score = 0;
              const keysDown = { ArrowLeft: false, ArrowRight: false };

              stageCvs.addEventListener("mousemove", (e) => {
                const r = stageCvs.getBoundingClientRect();
                paddleX = Math.min(430, Math.max(50, ((e.clientX - r.left) / r.width) * 480));
              });
              document.addEventListener("keydown", (e) => {
                if (e.key === "ArrowLeft" || e.key === "ArrowRight") keysDown[e.key] = true;
              });
              document.addEventListener("keyup", (e) => {
                if (e.key === "ArrowLeft" || e.key === "ArrowRight") keysDown[e.key] = false;
              });
              if (gf) {
                gf.addEventListener("click", () => {
                  bx = 240; by = 120; vx = 3.2; vy = 2.8; score = 0;
                  if (typeof state !== "undefined" && state.variables) state.variables["Skor Pantul"] = 0;
                });
              }

              const tickPong = () => {
                if (!preloadPaused) {
                  if (keysDown.ArrowRight) paddleX = Math.min(430, paddleX + 5);
                  if (keysDown.ArrowLeft) paddleX = Math.max(50, paddleX - 5);
                  bx += vx;
                  by += vy;
                  if (bx < 14) { bx = 14; vx = Math.abs(vx); }
                  if (bx > 466) { bx = 466; vx = -Math.abs(vx); }
                  if (by < 14) { by = 14; vy = Math.abs(vy); }
                  if (by > 304 && by < 326 && Math.abs(bx - paddleX) < 55 && vy > 0) {
                    vy = -Math.abs(vy);
                    score += 1;
                    if (typeof state !== "undefined" && state.variables) state.variables["Skor Pantul"] = score;
                    studioBeep(660, 0.08, "triangle", 0.06);
                  }
                  if (by > 372) {
                    bx = 240; by = 120;
                    vx = (Math.random() > 0.5 ? 1 : -1) * 3.2;
                    vy = 2.8;
                    score = 0;
                    if (typeof state !== "undefined" && state.variables) state.variables["Skor Pantul"] = 0;
                    studioBeep(220, 0.14, "sawtooth", 0.05);
                  }
                  if (typeof state !== "undefined" && state.sprite) {
                    state.sprite.x = Math.round(bx - 240);
                    state.sprite.y = Math.round(180 - by);
                    if (typeof renderStage === "function") renderStage();
                  }
                }
                pctx.clearRect(0, 0, 480, 360);
                // Movable green paddle
                pctx.fillStyle = "#34d399";
                pctx.beginPath();
                pctx.roundRect(paddleX - 50, 314, 100, 14, 7);
                pctx.fill();
                // Score HUD at top
                pctx.fillStyle = "#ffffff";
                pctx.font = "bold 18px sans-serif";
                pctx.textAlign = "center";
                pctx.fillText(`Skor Pantul: ${score}`, 240, 34);
                requestAnimationFrame(tickPong);
              };
              requestAnimationFrame(tickPong);
            }
          }
          if (pid === "901234501" && !window.__spaceCatPreloadBound) {
            window.__spaceCatPreloadBound = true;
            const stageCvs = document.getElementById("stage-canvas") || document.querySelector(".stage-wrapper canvas");
            if (stageCvs && stageCvs.parentElement) {
              const host = stageCvs.parentElement;
              if (getComputedStyle(host).position === "static") host.style.position = "relative";
              const cv = document.createElement("canvas");
              cv.width = 480;
              cv.height = 360;
              cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:8;";
              host.appendChild(cv);
              const sctx = cv.getContext("2d");
              const lines = [
                "🐱 Kucing: Halo Robot! Siap menjelajah Mars?",
                "🤖 Robot: Siap! Bahan bakar roket sudah penuh!",
                "🐱 Kucing: Lihat! Ada kristal bercahaya di sana!",
                "🤖 Robot: Ayo kita kumpulkan untuk penelitian!"
              ];
              let storyIdx = 0;
              let spaceTime = 0;
              let lastTs = performance.now();
              const tickSpace = (now) => {
                const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
                lastTs = now;
                if (!preloadPaused) spaceTime += dt;
                const bob = Math.sin(spaceTime * 3) * 8;
                if (!preloadPaused && typeof state !== "undefined" && state.sprite) {
                  state.sprite.y = Math.round(-40 + bob);
                  if (typeof renderStage === "function") renderStage();
                }
                sctx.clearRect(0, 0, 480, 360);
                // Rocket & Robot Mars bobbing
                sctx.font = "44px sans-serif";
                sctx.textAlign = "center";
                sctx.fillText("🚀", 215, 224 + bob * 0.7);
                sctx.font = "54px sans-serif";
                sctx.fillText("🤖", 335, 232 - bob);
                // White dialogue banner at top (matching galeri-scratch.html)
                sctx.fillStyle = "#ffffff";
                sctx.fillRect(34, 42, 412, 56);
                sctx.fillStyle = "#1e1b4b";
                sctx.font = "bold 14px sans-serif";
                sctx.fillText(lines[storyIdx], 240, 75);
                requestAnimationFrame(tickSpace);
              };
              requestAnimationFrame(tickSpace);
              const advanceStory = () => {
                storyIdx = (storyIdx + 1) % lines.length;
                studioBeep(660, 0.08, "sine", 0.05);
              };
              stageCvs.addEventListener("click", advanceStory);
              document.addEventListener("keydown", (e) => {
                if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
                if (e.key === " ") advanceStory();
              });
            }
          }
          if (pid === "611446433" && !window.__snowPreloadBound) {
            window.__snowPreloadBound = true;
            const stageCvs = document.getElementById("stage-canvas") || document.querySelector(".stage-wrapper canvas");
            if (stageCvs && stageCvs.parentElement) {
              const host = stageCvs.parentElement;
              if (getComputedStyle(host).position === "static") host.style.position = "relative";
              const cv = document.createElement("canvas");
              cv.width = 480;
              cv.height = 360;
              cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:8;";
              host.appendChild(cv);
              const sctx = cv.getContext("2d");
              let snowTime = 1.2;
              let lastTs = performance.now();
              const tickSnow = (now) => {
                const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
                lastTs = now;
                if (!preloadPaused) snowTime += dt;
                const t = snowTime;
                sctx.clearRect(0, 0, 480, 360);
                // Animated equalizer bars at bottom (matching galeri-scratch.html)
                for (let i = 0; i < 16; i++) {
                  const bh = preloadPaused
                    ? 24
                    : 24 + Math.abs(Math.sin(t * 4 + i * 0.6)) * 90;
                  sctx.fillStyle = i % 2 === 0 ? "#38bdf8" : "#818cf8";
                  sctx.fillRect(45 + i * 25, 320 - bh, 16, bh);
                }
                // 24 falling white snow dots (matching galeri-scratch.html)
                sctx.fillStyle = "#ffffff";
                for (let i = 0; i < 24; i++) {
                  const sx = (i * 47 + Math.sin(t + i) * 18 + 480) % 480;
                  const sy = (i * 31 + t * 45) % 360;
                  sctx.beginPath();
                  sctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
                  sctx.fill();
                }
                // Header text (matching galeri-scratch.html)
                sctx.textAlign = "center";
                sctx.fillStyle = "#ffffff";
                sctx.font = "bold 18px sans-serif";
                sctx.fillText("❄️ Snowflakes Music Visualizer 🎵", 240, 42);
                requestAnimationFrame(tickSnow);
              };
              requestAnimationFrame(tickSnow);
            }
          }
          if (pid === "579232847" && !window.__flowerPreloadBound) {
            window.__flowerPreloadBound = true;
            const stageCvs = document.getElementById("stage-canvas") || document.querySelector(".stage-wrapper canvas");
            if (stageCvs && stageCvs.parentElement) {
              const host = stageCvs.parentElement;
              if (getComputedStyle(host).position === "static") host.style.position = "relative";
              const cv = document.createElement("canvas");
              cv.width = 480;
              cv.height = 360;
              cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:8;";
              host.appendChild(cv);
              const fctx = cv.getContext("2d");
              const palette = ["#ec4899", "#f59e0b", "#3b82f6", "#ef4444", "#a855f7"];
              const flowers = [
                { x: 165, y: 270, color: "#f59e0b", scale: 1, phase: 0.4 },
                { x: 255, y: 295, color: "#3b82f6", scale: 1, phase: 1.6 },
                { x: 345, y: 265, color: "#ef4444", scale: 1, phase: 2.8 },
                { x: 420, y: 290, color: "#a855f7", scale: 1, phase: 4.1 }
              ];
              let flowerSpin = 0;
              let lastFlowerTs = performance.now();
              const drawFlowers = (now) => {
                const dt = Math.min(0.05, Math.max(0, ((now || performance.now()) - lastFlowerTs) / 1000));
                lastFlowerTs = now || performance.now();
                if (!preloadPaused) flowerSpin += dt * 1.8;
                fctx.clearRect(0, 0, 480, 360);
                const spin = flowerSpin;
                flowers.forEach((fl) => {
                  if (fl.scale < 1) fl.scale = Math.min(1, fl.scale + 0.08);
                  fctx.save();
                  fctx.translate(fl.x, fl.y);
                  fctx.scale(fl.scale, fl.scale);
                  // Stem (tegak)
                  fctx.strokeStyle = "#15803d";
                  fctx.lineWidth = 3.5;
                  fctx.beginPath();
                  fctx.moveTo(0, 0);
                  fctx.lineTo(0, 26);
                  fctx.stroke();
                  // Petals (berputar)
                  fctx.rotate(spin + (fl.phase || 0));
                  fctx.fillStyle = fl.color;
                  for (let i = 0; i < 5; i++) {
                    const ang = (Math.PI * 2 * i) / 5 - Math.PI / 2;
                    fctx.beginPath();
                    fctx.arc(Math.cos(ang) * 10, Math.sin(ang) * 10, 7.5, 0, Math.PI * 2);
                    fctx.fill();
                  }
                  // Center
                  fctx.fillStyle = "#fde047";
                  fctx.beginPath();
                  fctx.arc(0, 0, 6.5, 0, Math.PI * 2);
                  fctx.fill();
                  fctx.restore();
                });
                requestAnimationFrame(drawFlowers);
              };
              drawFlowers();
              stageCvs.addEventListener("click", (e) => {
                const r = stageCvs.getBoundingClientRect();
                const x = ((e.clientX - r.left) / r.width) * 480;
                const y = ((e.clientY - r.top) / r.height) * 360;
                if (y >= 210) {
                  flowers.push({
                    x,
                    y: Math.min(332, Math.max(218, y)),
                    color: palette[flowers.length % palette.length],
                    scale: 0.15,
                    phase: Math.random() * Math.PI * 2
                  });
                  studioBeep(587 + (flowers.length % 5) * 65, 0.1, "triangle", 0.06);
                }
              });
            }
          }
          if (pid === "552713906" && !window.__soccerPreloadBound) {
            window.__soccerPreloadBound = true;
            const stageCvs = document.getElementById("stage-canvas") || document.querySelector(".stage-wrapper canvas");
            if (stageCvs && stageCvs.parentElement) {
              const host = stageCvs.parentElement;
              if (getComputedStyle(host).position === "static") host.style.position = "relative";
              const hud = document.createElement("div");
              hud.style.cssText = "position:absolute;left:12px;top:10px;background:rgba(255,255,255,0.92);border:1px solid #86efac;border-radius:8px;padding:4px 10px;font:700 12px sans-serif;color:#14532d;z-index:9;pointer-events:none;";
              hud.textContent = "⚽ Skor Gol: 0";
              host.appendChild(hud);
              const toast = document.createElement("div");
              toast.style.cssText = "position:absolute;left:50%;top:45%;transform:translate(-50%,-50%);background:#16a34a;color:#ffffff;padding:8px 18px;border-radius:12px;font:800 18px sans-serif;box-shadow:0 6px 18px rgba(0,0,0,0.22);z-index:10;pointer-events:none;display:none;";
              toast.textContent = "GOOOL! ⚽";
              host.appendChild(toast);

              let cooldown = false;
              const checkSoccer = () => {
                if (typeof state !== "undefined" && state.sprite) {
                  hud.textContent = `⚽ Skor Gol: ${Number((state.variables && state.variables["Skor Gol"]) || 0)}`;
                  const x = Number(state.sprite.x || 0);
                  const y = Number(state.sprite.y || 0);
                  // Canvas coords for wall hit check (wall1: x 140..160, y 0..230; wall2: x 280..300, y 120..360)
                  const cx = 240 + x;
                  const cy = 180 - y;
                  const hitWall1 = cx > 124 && cx < 176 && cy < 244;
                  const hitWall2 = cx > 264 && cx < 316 && cy > 106;
                  if ((hitWall1 || hitWall2) && !cooldown) {
                    cooldown = true;
                    state.sprite.x = -180;
                    state.sprite.y = 120;
                    studioBeep(220, 0.12, "sawtooth", 0.04);
                    if (typeof renderStage === "function") renderStage();
                    setTimeout(() => { cooldown = false; }, 180);
                  } else if (x > 150 && y < -75 && !cooldown) {
                    cooldown = true;
                    if (!state.variables) state.variables = {};
                    state.variables["Skor Gol"] = Number(state.variables["Skor Gol"] || 0) + 1;
                    hud.textContent = `⚽ Skor Gol: ${state.variables["Skor Gol"]}`;
                    toast.style.display = "block";
                    studioBeep(784, 0.14, "triangle", 0.07);
                    setTimeout(() => studioBeep(1046.5, 0.2, "triangle", 0.07), 120);
                    state.sprite.x = -180;
                    state.sprite.y = 120;
                    if (typeof renderStage === "function") renderStage();
                    setTimeout(() => {
                      toast.style.display = "none";
                      cooldown = false;
                    }, 900);
                  }
                }
                requestAnimationFrame(checkSoccer);
              };
              checkSoccer();
            }
          }
          if (pid === "385049415" && !window.__bananaPreloadBound) {
            window.__bananaPreloadBound = true;
            const stageCvs = document.getElementById("stage-canvas") || document.querySelector(".stage-wrapper canvas");
            if (stageCvs && stageCvs.parentElement) {
              const host = stageCvs.parentElement;
              if (getComputedStyle(host).position === "static") host.style.position = "relative";
              const cv = document.createElement("canvas");
              cv.width = 480;
              cv.height = 360;
              cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:8;";
              host.appendChild(cv);
              const bctx = cv.getContext("2d");
              let bananas = [true, true, true];
              let jumpUntil = 0;
              const bxList = [140, 290, 390];
              const byList = [205, 225, 205];
              const drawBananas = () => {
                bctx.clearRect(0, 0, 480, 360);
                bctx.font = "24px sans-serif";
                bctx.textAlign = "center";
                bxList.forEach((bx, i) => {
                  if (bananas[i]) bctx.fillText("🍌", bx, byList[i] + Math.sin(performance.now() * 0.004 + i) * 4);
                });
              };
              const checkPlatformer = () => {
                if (typeof state !== "undefined" && state.sprite) {
                  if (performance.now() > jumpUntil && (state.sprite.y || 0) > -92) {
                    state.sprite.y = Math.max(-92, (state.sprite.y || 0) - 6);
                    if (typeof renderStage === "function") renderStage();
                  }
                  const sx = 240 + (state.sprite.x || 0);
                  const sy = 180 - (state.sprite.y || 0);
                  bxList.forEach((bx, i) => {
                    if (bananas[i] && Math.hypot(sx - bx, sy - byList[i]) < 30) {
                      bananas[i] = false;
                      studioBeep(740, 0.1, "triangle", 0.06);
                    }
                  });
                  if (Math.abs(sx - 240) < 24 && sy > 252) {
                    state.sprite.x = -180;
                    state.sprite.y = -92;
                    bananas = [true, true, true];
                    studioBeep(220, 0.14, "sawtooth", 0.05);
                    if (typeof renderStage === "function") renderStage();
                  }
                }
                drawBananas();
                requestAnimationFrame(checkPlatformer);
              };
              checkPlatformer();
              document.addEventListener("keydown", (e) => {
                if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
                if (e.key === " " && typeof state !== "undefined" && state.sprite && (state.sprite.y || 0) <= -85) {
                  jumpUntil = performance.now() + 240;
                  state.sprite.y = -22;
                  if (typeof renderStage === "function") renderStage();
                } else if (e.key === "ArrowUp" && typeof state !== "undefined" && state.sprite && (state.sprite.y || 0) <= -85) {
                  e.preventDefault();
                  jumpUntil = performance.now() + 240;
                  state.sprite.y = -22;
                  if (typeof renderStage === "function") renderStage();
                }
              });
            }
          }
          if (pid === "118483976" && !window.__cookiePreloadBound) {
            window.__cookiePreloadBound = true;
            const stageCvs = document.getElementById("stage-canvas") || document.querySelector(".stage-wrapper canvas");
            if (stageCvs && stageCvs.parentElement) {
              const host = stageCvs.parentElement;
              if (getComputedStyle(host).position === "static") host.style.position = "relative";
              const hud = document.createElement("div");
              hud.style.cssText = "position:absolute;left:0;right:0;top:24px;text-align:center;z-index:9;pointer-events:none;font-family:sans-serif;";
              hud.innerHTML = `<div id="cookie-count-lbl" style="font-size:20px;font-weight:800;color:#78350f;">🍪 Cookies: 0</div><div style="font-size:12px;color:#92400e;margin-top:4px;">Klik kue di bawah untuk memanggang!</div>`;
              host.appendChild(hud);
              const countEl = hud.querySelector("#cookie-count-lbl");
              const syncCookieHud = () => {
                if (typeof state === "undefined" || !state.variables) return;
                countEl.textContent = `🍪 Cookies: ${Number(state.variables["Cookies"] || 0)}`;
              };
              syncCookieHud();
              setInterval(syncCookieHud, 120);
              stageCvs.addEventListener("click", (e) => {
                const r = stageCvs.getBoundingClientRect();
                const px = e.clientX - r.left;
                const py = e.clientY - r.top;
                const pop = document.createElement("div");
                pop.textContent = "+1 🍪";
                pop.style.cssText = `position:absolute;left:${px}px;top:${py}px;transform:translate(-50%,-50%);font-size:16px;font-weight:800;color:#92400e;pointer-events:none;z-index:10;transition:all 0.55s ease;`;
                host.appendChild(pop);
                requestAnimationFrame(() => {
                  pop.style.top = (py - 34) + "px";
                  pop.style.opacity = "0";
                });
                setTimeout(() => pop.remove(), 580);
                setTimeout(syncCookieHud, 20);
              });
            }
          }
          if (pid === "101740869" && !window.__glassesPreloadBound) {
            window.__glassesPreloadBound = true;
            const stageCvs = document.getElementById("stage-canvas") || document.querySelector(".stage-wrapper canvas");
            if (stageCvs && stageCvs.parentElement) {
              const host = stageCvs.parentElement;
              if (getComputedStyle(host).position === "static") host.style.position = "relative";
              let scene = 0;
              const styles = ["Kotak", "Bulat", "Cat-Eye", "Aviator"];
              const header = document.createElement("div");
              header.style.cssText = "position:absolute;left:0;right:0;top:14px;text-align:center;z-index:9;pointer-events:none;font-family:sans-serif;";
              host.appendChild(header);

              const sceneBox = document.createElement("div");
              sceneBox.style.cssText = "position:absolute;inset:0;z-index:8;pointer-events:none;font-family:sans-serif;";
              host.appendChild(sceneBox);

              const renderScene = () => {
                const cur = (typeof state !== "undefined" && state.sprite && state.sprite.costume) || "Kotak";
                if (scene === 0) {
                  header.innerHTML = `<div style="font-size:17px;font-weight:800;color:#0f172a;">What It's Like to Wear Glasses</div><div style="font-size:12px;color:#475569;margin-top:3px;">Model dipakai: ${cur} • Klik/Spasi untuk lanjut</div>`;
                  sceneBox.innerHTML = "";
                } else if (scene === 1) {
                  header.innerHTML = `<div style="font-size:16px;font-weight:800;color:#0f172a;">Tanpa Kacamata vs Pakai Kacamata</div>`;
                  sceneBox.innerHTML = `
                    <div style="position:absolute;left:6%;top:19%;width:41%;height:67%;background:#94a3b8;border-radius:12px;display:flex;align-items:center;justify-content:center;color:#e2e8f0;font-weight:800;font-size:18px;">BURAM 😵</div>
                    <div style="position:absolute;right:6%;top:19%;width:41%;height:67%;background:#ffffff;border:3px solid #0ea5e9;border-radius:12px;display:flex;align-items:center;justify-content:center;color:#0284c7;font-weight:800;font-size:18px;">JELAS! 😎</div>
                  `;
                } else if (scene === 2) {
                  header.innerHTML = `<div style="font-size:16px;font-weight:800;color:#0f172a;">Masalah Saat Hujan 🌧️</div><div style="font-size:12px;color:#475569;margin-top:2px;">Lensa berembun &amp; tetesan air — Klik/Spasi untuk pilih model</div>`;
                  sceneBox.innerHTML = `<div style="position:absolute;inset:48px 0 0 0;background:repeating-linear-gradient(105deg,transparent,transparent 24px,rgba(56,189,248,0.22) 24px,rgba(56,189,248,0.22) 27px);"></div>`;
                } else {
                  header.innerHTML = `<div style="font-size:16px;font-weight:800;color:#0f172a;">Pilih Model Kacamatamu!</div><div style="font-size:12px;color:#475569;margin-top:2px;">Klik salah satu model di bawah untuk mencobanya</div>`;
                  sceneBox.innerHTML = `<div id="glasses-picker-bar" style="position:absolute;left:0;right:0;bottom:16px;display:flex;justify-content:center;gap:10px;pointer-events:auto;"></div>`;
                  const bar = sceneBox.querySelector("#glasses-picker-bar");
                  styles.forEach((st) => {
                    const b = document.createElement("button");
                    b.type = "button";
                    b.textContent = st;
                    const active = cur === st;
                    b.style.cssText = `padding:7px 13px;border-radius:10px;border:2px solid ${active ? "#0284c7" : "#cbd5e1"};background:${active ? "#0284c7" : "#ffffff"};color:${active ? "#ffffff" : "#0f172a"};font-weight:700;font-size:12px;cursor:pointer;`;
                    b.addEventListener("click", (ev) => {
                      ev.stopPropagation();
                      if (typeof state !== "undefined" && state.sprite) {
                        state.sprite.costume = st;
                        if (typeof renderStage === "function") renderStage();
                      }
                      studioBeep(660, 0.09, "sine", 0.06);
                      renderScene();
                    });
                    bar.appendChild(b);
                  });
                }
              };

              const nextScene = (dir) => {
                scene = (scene + dir + 4) % 4;
                renderScene();
                studioBeep(587, 0.08, "triangle", 0.05);
              };

              renderScene();
              stageCvs.addEventListener("click", () => nextScene(1));
              document.addEventListener("keydown", (e) => {
                if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
                if (e.key === " " || e.key === "ArrowRight") nextScene(1);
                else if (e.key === "ArrowLeft") nextScene(-1);
              });
            }
          }
          if (pid === "200167285" && !window.__candlePreloadBound) {
            window.__candlePreloadBound = true;
            const stageCvs = document.getElementById("stage-canvas") || document.querySelector(".stage-wrapper canvas");
            if (stageCvs && stageCvs.parentElement) {
              const host = stageCvs.parentElement;
              if (getComputedStyle(host).position === "static") host.style.position = "relative";
              const cv = document.createElement("canvas");
              cv.width = 480;
              cv.height = 360;
              cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:8;";
              host.appendChild(cv);
              const cctx = cv.getContext("2d");
              let wind = 0;
              const sparks = [];
              stageCvs.addEventListener("mousemove", (e) => {
                const r = stageCvs.getBoundingClientRect();
                const mx = ((e.clientX - r.left) / r.width) * 480;
                wind = ((mx - 240) / 240) * 1.6;
                if (typeof state !== "undefined" && state.sprite) {
                  state.sprite.direction = 90 + wind * 18;
                  state.sprite.x = Math.round(wind * 7);
                  if (typeof renderStage === "function") renderStage();
                }
              });
              const tickCandle = () => {
                cctx.clearRect(0, 0, 480, 360);
                if (!preloadPaused) {
                  if (typeof state !== "undefined" && state.sprite) {
                    const flicker = Math.sin(performance.now() * 0.016) * 2.5;
                    state.sprite.direction = 90 + wind * 18 + flicker;
                    if (typeof renderStage === "function") renderStage();
                  }
                  if (Math.random() < 0.5) {
                    sparks.push({
                      x: 240 + wind * 7 + (Math.random() - 0.5) * 8,
                      y: 175,
                      vx: wind + (Math.random() - 0.5) * 0.5,
                      vy: -1.2 - Math.random() * 1.3,
                      r: 1.5 + Math.random() * 2,
                      life: 1
                    });
                  }
                  for (let i = sparks.length - 1; i >= 0; i--) {
                    const s = sparks[i];
                    s.x += s.vx;
                    s.y += s.vy;
                    s.life -= 0.02;
                    if (s.life <= 0) sparks.splice(i, 1);
                  }
                }
                for (let i = sparks.length - 1; i >= 0; i--) {
                  const s = sparks[i];
                  cctx.save();
                  cctx.globalAlpha = s.life;
                  cctx.fillStyle = s.life > 0.5 ? "#fde047" : "#fb923c";
                  cctx.beginPath();
                  cctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                  cctx.fill();
                  cctx.restore();
                }
                requestAnimationFrame(tickCandle);
              };
              tickCandle();
            }
          }
          if (pid === "199056174" && !window.__calcPreloadBound) {
            window.__calcPreloadBound = true;
            const stageCvs = document.getElementById("stage-canvas") || document.querySelector(".stage-wrapper canvas");
            if (stageCvs && stageCvs.parentElement) {
              const host = stageCvs.parentElement;
              if (getComputedStyle(host).position === "static") host.style.position = "relative";
              let expr = "12 + 8";
              let ans = "20";

              const bubble = document.createElement("div");
              bubble.style.cssText = "position:absolute;left:5%;top:35.5%;width:28.5%;background:#ffffff;border:2px solid #1e293b;border-radius:12px;padding:6px 4px;text-align:center;box-shadow:0 2px 6px rgba(0,0,0,0.08);z-index:9;pointer-events:none;font-family:sans-serif;";
              bubble.innerHTML = `<div style="font-size:11px;font-weight:700;color:#065f46;">Hasilnya:</div><div id="calc-bubble-ans" style="font-size:15px;font-weight:800;font-family:monospace;color:#065f46;">20</div>`;
              host.appendChild(bubble);

              const calcBox = document.createElement("div");
              calcBox.style.cssText = "position:absolute;left:37.5%;top:9%;width:45.8%;height:82.5%;background:#0f172a;border-radius:18px;padding:12px;box-sizing:border-box;display:flex;flex-direction:column;gap:8px;z-index:9;box-shadow:0 8px 20px rgba(15,23,42,0.22);";
              calcBox.innerHTML = `
                <div style="background:#a7f3d0;border-radius:10px;padding:8px 10px;text-align:right;font-family:monospace;color:#065f46;min-height:48px;display:flex;flex-direction:column;justify-content:center;">
                  <div id="calc-lcd-expr" style="font-size:11px;font-weight:700;opacity:0.85;">12 + 8</div>
                  <div id="calc-lcd-ans" style="font-size:17px;font-weight:800;">= 20</div>
                </div>
                <div id="calc-keypad" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;flex:1;"></div>
              `;
              host.appendChild(calcBox);

              const exprEl = calcBox.querySelector("#calc-lcd-expr");
              const ansEl = calcBox.querySelector("#calc-lcd-ans");
              const bAnsEl = bubble.querySelector("#calc-bubble-ans");
              const keypad = calcBox.querySelector("#calc-keypad");

              const refreshCalc = () => {
                exprEl.textContent = expr || "0";
                ansEl.textContent = "= " + ans;
                bAnsEl.textContent = ans;
              };

              const evalCalc = () => {
                try {
                  const clean = expr.replace(/×/g, "*").replace(/[^0-9+\-*/. ]/g, "");
                  const val = Function('"use strict";return (' + clean + ')')();
                  ans = Number.isFinite(val) ? String(Math.round(val * 100) / 100) : "Err";
                } catch (_) {
                  ans = "Err";
                }
              };

              const pressKey = (lbl) => {
                if (lbl === "C") {
                  expr = "";
                  ans = "0";
                  studioBeep(360, 0.08, "sine", 0.05);
                } else if (lbl === "=") {
                  evalCalc();
                  studioBeep(784, 0.12, "triangle", 0.06);
                } else {
                  if (expr === "12 + 8" && ans === "20" && /[0-9]/.test(lbl)) expr = "";
                  expr += ["+", "-", "×", "/"].includes(lbl) ? ` ${lbl} ` : lbl;
                  studioBeep(520, 0.06, "sine", 0.05);
                }
                refreshCalc();
              };

              const keys = ["7", "8", "9", "+", "4", "5", "6", "-", "1", "2", "3", "×", "C", "0", "=", "/"];
              keys.forEach((lbl) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.textContent = lbl;
                const isOp = ["+", "-", "×", "/", "="].includes(lbl);
                const bg = lbl === "C" ? "#ef4444" : (isOp ? "#10b981" : "#1e293b");
                btn.style.cssText = `border:none;border-radius:8px;background:${bg};color:#ffffff;font-weight:700;font-size:14px;cursor:pointer;display:flex;align-items:center;justify-content:center;`;
                btn.addEventListener("click", () => pressKey(lbl));
                keypad.appendChild(btn);
              });
            }
          }
          if (pid === "188945063" && !window.__hairPreloadBound) {
            window.__hairPreloadBound = true;
            const stageCvs = document.getElementById("stage-canvas") || document.querySelector(".stage-wrapper canvas");
            if (stageCvs && stageCvs.parentElement) {
              const host = stageCvs.parentElement;
              if (getComputedStyle(host).position === "static") host.style.position = "relative";
              const bar = document.createElement("div");
              bar.style.cssText = "position:absolute;left:0;right:0;bottom:14px;display:flex;align-items:center;justify-content:center;gap:14px;z-index:9;pointer-events:auto;";
              const swatches = [
                { costume: "pink_hair", color: "#ec4899" },
                { costume: "purple_hair", color: "#8b5cf6" },
                { costume: "cyan_hair", color: "#06b6d4" },
                { costume: "amber_hair", color: "#f59e0b" }
              ];
              const setHair = (costumeName) => {
                if (typeof state !== "undefined" && state.sprite) {
                  state.sprite.costume = costumeName;
                  if (typeof renderStage === "function") renderStage();
                }
                bar.querySelectorAll("[data-hair]").forEach((b) => {
                  b.style.outline = b.dataset.hair === costumeName ? "3px solid #0f172a" : "none";
                });
              };
              swatches.forEach((sw, idx) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.dataset.hair = sw.costume;
                btn.style.cssText = `width:28px;height:28px;border-radius:50%;border:none;background:${sw.color};cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,0.18);${idx === 0 ? "outline:3px solid #0f172a;" : ""}`;
                btn.addEventListener("click", () => {
                  setHair(sw.costume);
                  studioBeep(587 + idx * 55, 0.09, "sine", 0.06);
                });
                bar.appendChild(btn);
              });
              const washBtn = document.createElement("button");
              washBtn.type = "button";
              washBtn.textContent = "🫧 Keramas";
              washBtn.style.cssText = "padding:6px 14px;border-radius:14px;border:none;background:#0ea5e9;color:#ffffff;font-weight:700;font-size:12px;cursor:pointer;box-shadow:0 2px 6px rgba(14,165,233,0.3);";
              washBtn.addEventListener("click", () => {
                setHair("default_hair");
                studioBeep(440, 0.14, "triangle", 0.06);
              });
              bar.appendChild(washBtn);
              host.appendChild(bar);
            }
          }
          if (pid === "166723841" && !window.__battlePreloadBound) {
            window.__battlePreloadBound = true;
            const stageCvs = document.getElementById("stage-canvas") || document.querySelector(".stage-wrapper canvas");
            let hudCtx = null;
            if (stageCvs && stageCvs.parentElement) {
              const host = stageCvs.parentElement;
              if (getComputedStyle(host).position === "static") host.style.position = "relative";
              const hud = document.createElement("canvas");
              hud.width = 480;
              hud.height = 360;
              hud.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:8;";
              host.appendChild(hud);
              hudCtx = hud.getContext("2d");
            }
            const drawScoreHud = () => {
              if (!hudCtx || typeof state === "undefined") return;
              const s1 = Number((state.variables && state.variables["Skor Merah"]) || 0);
              const s2 = Number((state.variables && state.variables["Skor Biru"]) || 0);
              hudCtx.clearRect(0, 0, 480, 64);
              hudCtx.fillStyle = "#10b981";
              hudCtx.font = "bold 18px sans-serif";
              hudCtx.textAlign = "center";
              hudCtx.fillText(`MINI BATTLE  •  🔴 ${s1}  vs  ${s2} 🔵`, 240, 36);
            };
            drawScoreHud();
            setInterval(drawScoreHud, 200);
            const clamp = (v, mn, mx) => Math.max(mn, Math.min(mx, v));
            const checkOrb = () => {
              if (typeof state === "undefined" || !Array.isArray(state.sprites) || state.sprites.length < 3) return;
              const p1 = state.sprites[0];
              const p2 = state.sprites[1];
              const orb = state.sprites[2];
              const d1 = Math.hypot((p1.x || 0) - (orb.x || 0), (p1.y || 0) - (orb.y || 0));
              const d2 = Math.hypot((p2.x || 0) - (orb.x || 0), (p2.y || 0) - (orb.y || 0));
              if (d1 < 34) {
                state.variables["Skor Merah"] = (Number(state.variables["Skor Merah"]) || 0) + 1;
                orb.x = Math.round((Math.random() - 0.5) * 320);
                orb.y = Math.round((Math.random() - 0.5) * 180);
                studioBeep(784, 0.1, "triangle", 0.06);
                drawScoreHud();
              } else if (d2 < 34) {
                state.variables["Skor Biru"] = (Number(state.variables["Skor Biru"]) || 0) + 1;
                orb.x = Math.round((Math.random() - 0.5) * 320);
                orb.y = Math.round((Math.random() - 0.5) * 180);
                studioBeep(659, 0.1, "triangle", 0.06);
                drawScoreHud();
              }
            };
            document.addEventListener("keydown", (e) => {
              if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
              if (typeof state === "undefined" || !Array.isArray(state.sprites) || state.sprites.length < 3) return;
              const p2 = state.sprites[1];
              let moved = false;
              if (e.key === "ArrowUp") { p2.y = clamp((p2.y || 0) + 12, -145, 145); moved = true; }
              else if (e.key === "ArrowDown") { p2.y = clamp((p2.y || 0) - 12, -145, 145); moved = true; }
              else if (e.key === "ArrowLeft") { p2.x = clamp((p2.x || 0) - 12, -210, 210); moved = true; }
              else if (e.key === "ArrowRight") { p2.x = clamp((p2.x || 0) + 12, -210, 210); moved = true; }
              else if (["w", "a", "s", "d", "W", "A", "S", "D"].includes(e.key)) { moved = true; }
              if (moved) {
                if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) e.preventDefault();
                setTimeout(() => {
                  checkOrb();
                  if (typeof renderStage === "function") renderStage();
                }, 10);
              }
            });
          }
          if (pid === "155632190" && !window.__dancePreloadKeyBound) {
            window.__dancePreloadKeyBound = true;
            document.addEventListener("keydown", (e) => {
              if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                studioBeep(e.key === "ArrowRight" ? 587.33 : 493.88, 0.11, "square", 0.045);
              }
            });
          }

          if (typeof window.showScratchToast === "function") {
            window.showScratchToast(`Kodingan & Sprite "${preset.title}" siap!`, "🧩");
          }
        } catch (err) {
          console.warn("Preload gallery project failed:", err);
        }
      } else if (tries > 40) {
        clearInterval(timer);
      }
    }, 100);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyPreload);
  } else {
    applyPreload();
  }
})();
