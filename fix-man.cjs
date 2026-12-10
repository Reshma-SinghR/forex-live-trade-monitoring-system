const fs = require('fs');

const data = fs.readFileSync('components/StageTwoNeuralView.tsx', 'utf8');
let lines = data.split('\n');

// Specific line fixes manually curated based on the error output
const inserts = {
  674: "        });",
  680: "      });",
  686: "    });",
  802: "          });",
  812: "          });",
  832: "        });",
  841: "        });",
  850: "        });",
  868: "        });",
  875: "        }",
  918: "      }",
  922: "      }", // try block in 'twelve_data'
  1140: "      });",
  1145: "    }",
  1437: "        });",
  1463: "        });",
  1485: "        });",
  1514: "        });", // candles.forEach
  1538: "        });",
  1574: "        });",
  1583: "        });",
  1586: "        });",
  1605: "          });",
  1642: "        });",
  1646: "      }",
  1657: "        });",
  1661: "    });",
  1666: "        });",
  1670: "      });",
  1674: "  });",
};

for (const [lStr, insert] of Object.entries(inserts)) {
  const lNum = parseInt(lStr, 10);
  lines[lNum - 1] = lines[lNum - 1] + '\n' + insert;
}

// And TradeModal.tsx
const tradeData = fs.readFileSync('components/TradeModal.tsx', 'utf8');
let tLines = tradeData.split('\n');
tLines[384] = tLines[384] + '\n  });\n}';
fs.writeFileSync('components/TradeModal.tsx', tLines.join('\n'));

fs.writeFileSync('components/StageTwoNeuralView.tsx', lines.join('\n'));

console.log("Fixed manually!");
