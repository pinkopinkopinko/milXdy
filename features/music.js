var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/qrcode/lib/can-promise.js
var require_can_promise = __commonJS({
  "node_modules/qrcode/lib/can-promise.js"(exports, module) {
    module.exports = function() {
      return typeof Promise === "function" && Promise.prototype && Promise.prototype.then;
    };
  }
});

// node_modules/qrcode/lib/core/utils.js
var require_utils = __commonJS({
  "node_modules/qrcode/lib/core/utils.js"(exports) {
    var toSJISFunction;
    var CODEWORDS_COUNT = [
      0,
      // Not used
      26,
      44,
      70,
      100,
      134,
      172,
      196,
      242,
      292,
      346,
      404,
      466,
      532,
      581,
      655,
      733,
      815,
      901,
      991,
      1085,
      1156,
      1258,
      1364,
      1474,
      1588,
      1706,
      1828,
      1921,
      2051,
      2185,
      2323,
      2465,
      2611,
      2761,
      2876,
      3034,
      3196,
      3362,
      3532,
      3706
    ];
    exports.getSymbolSize = function getSymbolSize(version) {
      if (!version) throw new Error('"version" cannot be null or undefined');
      if (version < 1 || version > 40) throw new Error('"version" should be in range from 1 to 40');
      return version * 4 + 17;
    };
    exports.getSymbolTotalCodewords = function getSymbolTotalCodewords(version) {
      return CODEWORDS_COUNT[version];
    };
    exports.getBCHDigit = function(data) {
      let digit = 0;
      while (data !== 0) {
        digit++;
        data >>>= 1;
      }
      return digit;
    };
    exports.setToSJISFunction = function setToSJISFunction(f) {
      if (typeof f !== "function") {
        throw new Error('"toSJISFunc" is not a valid function.');
      }
      toSJISFunction = f;
    };
    exports.isKanjiModeEnabled = function() {
      return typeof toSJISFunction !== "undefined";
    };
    exports.toSJIS = function toSJIS(kanji) {
      return toSJISFunction(kanji);
    };
  }
});

// node_modules/qrcode/lib/core/error-correction-level.js
var require_error_correction_level = __commonJS({
  "node_modules/qrcode/lib/core/error-correction-level.js"(exports) {
    exports.L = { bit: 1 };
    exports.M = { bit: 0 };
    exports.Q = { bit: 3 };
    exports.H = { bit: 2 };
    function fromString(string) {
      if (typeof string !== "string") {
        throw new Error("Param is not a string");
      }
      const lcStr = string.toLowerCase();
      switch (lcStr) {
        case "l":
        case "low":
          return exports.L;
        case "m":
        case "medium":
          return exports.M;
        case "q":
        case "quartile":
          return exports.Q;
        case "h":
        case "high":
          return exports.H;
        default:
          throw new Error("Unknown EC Level: " + string);
      }
    }
    exports.isValid = function isValid(level) {
      return level && typeof level.bit !== "undefined" && level.bit >= 0 && level.bit < 4;
    };
    exports.from = function from(value, defaultValue) {
      if (exports.isValid(value)) {
        return value;
      }
      try {
        return fromString(value);
      } catch (e) {
        return defaultValue;
      }
    };
  }
});

// node_modules/qrcode/lib/core/bit-buffer.js
var require_bit_buffer = __commonJS({
  "node_modules/qrcode/lib/core/bit-buffer.js"(exports, module) {
    function BitBuffer() {
      this.buffer = [];
      this.length = 0;
    }
    BitBuffer.prototype = {
      get: function(index) {
        const bufIndex = Math.floor(index / 8);
        return (this.buffer[bufIndex] >>> 7 - index % 8 & 1) === 1;
      },
      put: function(num, length) {
        for (let i = 0; i < length; i++) {
          this.putBit((num >>> length - i - 1 & 1) === 1);
        }
      },
      getLengthInBits: function() {
        return this.length;
      },
      putBit: function(bit) {
        const bufIndex = Math.floor(this.length / 8);
        if (this.buffer.length <= bufIndex) {
          this.buffer.push(0);
        }
        if (bit) {
          this.buffer[bufIndex] |= 128 >>> this.length % 8;
        }
        this.length++;
      }
    };
    module.exports = BitBuffer;
  }
});

// node_modules/qrcode/lib/core/bit-matrix.js
var require_bit_matrix = __commonJS({
  "node_modules/qrcode/lib/core/bit-matrix.js"(exports, module) {
    function BitMatrix(size) {
      if (!size || size < 1) {
        throw new Error("BitMatrix size must be defined and greater than 0");
      }
      this.size = size;
      this.data = new Uint8Array(size * size);
      this.reservedBit = new Uint8Array(size * size);
    }
    BitMatrix.prototype.set = function(row, col, value, reserved) {
      const index = row * this.size + col;
      this.data[index] = value;
      if (reserved) this.reservedBit[index] = true;
    };
    BitMatrix.prototype.get = function(row, col) {
      return this.data[row * this.size + col];
    };
    BitMatrix.prototype.xor = function(row, col, value) {
      this.data[row * this.size + col] ^= value;
    };
    BitMatrix.prototype.isReserved = function(row, col) {
      return this.reservedBit[row * this.size + col];
    };
    module.exports = BitMatrix;
  }
});

// node_modules/qrcode/lib/core/alignment-pattern.js
var require_alignment_pattern = __commonJS({
  "node_modules/qrcode/lib/core/alignment-pattern.js"(exports) {
    var getSymbolSize = require_utils().getSymbolSize;
    exports.getRowColCoords = function getRowColCoords(version) {
      if (version === 1) return [];
      const posCount = Math.floor(version / 7) + 2;
      const size = getSymbolSize(version);
      const intervals = size === 145 ? 26 : Math.ceil((size - 13) / (2 * posCount - 2)) * 2;
      const positions = [size - 7];
      for (let i = 1; i < posCount - 1; i++) {
        positions[i] = positions[i - 1] - intervals;
      }
      positions.push(6);
      return positions.reverse();
    };
    exports.getPositions = function getPositions(version) {
      const coords = [];
      const pos = exports.getRowColCoords(version);
      const posLength = pos.length;
      for (let i = 0; i < posLength; i++) {
        for (let j = 0; j < posLength; j++) {
          if (i === 0 && j === 0 || // top-left
          i === 0 && j === posLength - 1 || // bottom-left
          i === posLength - 1 && j === 0) {
            continue;
          }
          coords.push([pos[i], pos[j]]);
        }
      }
      return coords;
    };
  }
});

// node_modules/qrcode/lib/core/finder-pattern.js
var require_finder_pattern = __commonJS({
  "node_modules/qrcode/lib/core/finder-pattern.js"(exports) {
    var getSymbolSize = require_utils().getSymbolSize;
    var FINDER_PATTERN_SIZE = 7;
    exports.getPositions = function getPositions(version) {
      const size = getSymbolSize(version);
      return [
        // top-left
        [0, 0],
        // top-right
        [size - FINDER_PATTERN_SIZE, 0],
        // bottom-left
        [0, size - FINDER_PATTERN_SIZE]
      ];
    };
  }
});

// node_modules/qrcode/lib/core/mask-pattern.js
var require_mask_pattern = __commonJS({
  "node_modules/qrcode/lib/core/mask-pattern.js"(exports) {
    exports.Patterns = {
      PATTERN000: 0,
      PATTERN001: 1,
      PATTERN010: 2,
      PATTERN011: 3,
      PATTERN100: 4,
      PATTERN101: 5,
      PATTERN110: 6,
      PATTERN111: 7
    };
    var PenaltyScores = {
      N1: 3,
      N2: 3,
      N3: 40,
      N4: 10
    };
    exports.isValid = function isValid(mask) {
      return mask != null && mask !== "" && !isNaN(mask) && mask >= 0 && mask <= 7;
    };
    exports.from = function from(value) {
      return exports.isValid(value) ? parseInt(value, 10) : void 0;
    };
    exports.getPenaltyN1 = function getPenaltyN1(data) {
      const size = data.size;
      let points = 0;
      let sameCountCol = 0;
      let sameCountRow = 0;
      let lastCol = null;
      let lastRow = null;
      for (let row = 0; row < size; row++) {
        sameCountCol = sameCountRow = 0;
        lastCol = lastRow = null;
        for (let col = 0; col < size; col++) {
          let module2 = data.get(row, col);
          if (module2 === lastCol) {
            sameCountCol++;
          } else {
            if (sameCountCol >= 5) points += PenaltyScores.N1 + (sameCountCol - 5);
            lastCol = module2;
            sameCountCol = 1;
          }
          module2 = data.get(col, row);
          if (module2 === lastRow) {
            sameCountRow++;
          } else {
            if (sameCountRow >= 5) points += PenaltyScores.N1 + (sameCountRow - 5);
            lastRow = module2;
            sameCountRow = 1;
          }
        }
        if (sameCountCol >= 5) points += PenaltyScores.N1 + (sameCountCol - 5);
        if (sameCountRow >= 5) points += PenaltyScores.N1 + (sameCountRow - 5);
      }
      return points;
    };
    exports.getPenaltyN2 = function getPenaltyN2(data) {
      const size = data.size;
      let points = 0;
      for (let row = 0; row < size - 1; row++) {
        for (let col = 0; col < size - 1; col++) {
          const last = data.get(row, col) + data.get(row, col + 1) + data.get(row + 1, col) + data.get(row + 1, col + 1);
          if (last === 4 || last === 0) points++;
        }
      }
      return points * PenaltyScores.N2;
    };
    exports.getPenaltyN3 = function getPenaltyN3(data) {
      const size = data.size;
      let points = 0;
      let bitsCol = 0;
      let bitsRow = 0;
      for (let row = 0; row < size; row++) {
        bitsCol = bitsRow = 0;
        for (let col = 0; col < size; col++) {
          bitsCol = bitsCol << 1 & 2047 | data.get(row, col);
          if (col >= 10 && (bitsCol === 1488 || bitsCol === 93)) points++;
          bitsRow = bitsRow << 1 & 2047 | data.get(col, row);
          if (col >= 10 && (bitsRow === 1488 || bitsRow === 93)) points++;
        }
      }
      return points * PenaltyScores.N3;
    };
    exports.getPenaltyN4 = function getPenaltyN4(data) {
      let darkCount = 0;
      const modulesCount = data.data.length;
      for (let i = 0; i < modulesCount; i++) darkCount += data.data[i];
      const k = Math.abs(Math.ceil(darkCount * 100 / modulesCount / 5) - 10);
      return k * PenaltyScores.N4;
    };
    function getMaskAt(maskPattern, i, j) {
      switch (maskPattern) {
        case exports.Patterns.PATTERN000:
          return (i + j) % 2 === 0;
        case exports.Patterns.PATTERN001:
          return i % 2 === 0;
        case exports.Patterns.PATTERN010:
          return j % 3 === 0;
        case exports.Patterns.PATTERN011:
          return (i + j) % 3 === 0;
        case exports.Patterns.PATTERN100:
          return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0;
        case exports.Patterns.PATTERN101:
          return i * j % 2 + i * j % 3 === 0;
        case exports.Patterns.PATTERN110:
          return (i * j % 2 + i * j % 3) % 2 === 0;
        case exports.Patterns.PATTERN111:
          return (i * j % 3 + (i + j) % 2) % 2 === 0;
        default:
          throw new Error("bad maskPattern:" + maskPattern);
      }
    }
    exports.applyMask = function applyMask(pattern, data) {
      const size = data.size;
      for (let col = 0; col < size; col++) {
        for (let row = 0; row < size; row++) {
          if (data.isReserved(row, col)) continue;
          data.xor(row, col, getMaskAt(pattern, row, col));
        }
      }
    };
    exports.getBestMask = function getBestMask(data, setupFormatFunc) {
      const numPatterns = Object.keys(exports.Patterns).length;
      let bestPattern = 0;
      let lowerPenalty = Infinity;
      for (let p = 0; p < numPatterns; p++) {
        setupFormatFunc(p);
        exports.applyMask(p, data);
        const penalty = exports.getPenaltyN1(data) + exports.getPenaltyN2(data) + exports.getPenaltyN3(data) + exports.getPenaltyN4(data);
        exports.applyMask(p, data);
        if (penalty < lowerPenalty) {
          lowerPenalty = penalty;
          bestPattern = p;
        }
      }
      return bestPattern;
    };
  }
});

// node_modules/qrcode/lib/core/error-correction-code.js
var require_error_correction_code = __commonJS({
  "node_modules/qrcode/lib/core/error-correction-code.js"(exports) {
    var ECLevel = require_error_correction_level();
    var EC_BLOCKS_TABLE = [
      // L  M  Q  H
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      2,
      2,
      1,
      2,
      2,
      4,
      1,
      2,
      4,
      4,
      2,
      4,
      4,
      4,
      2,
      4,
      6,
      5,
      2,
      4,
      6,
      6,
      2,
      5,
      8,
      8,
      4,
      5,
      8,
      8,
      4,
      5,
      8,
      11,
      4,
      8,
      10,
      11,
      4,
      9,
      12,
      16,
      4,
      9,
      16,
      16,
      6,
      10,
      12,
      18,
      6,
      10,
      17,
      16,
      6,
      11,
      16,
      19,
      6,
      13,
      18,
      21,
      7,
      14,
      21,
      25,
      8,
      16,
      20,
      25,
      8,
      17,
      23,
      25,
      9,
      17,
      23,
      34,
      9,
      18,
      25,
      30,
      10,
      20,
      27,
      32,
      12,
      21,
      29,
      35,
      12,
      23,
      34,
      37,
      12,
      25,
      34,
      40,
      13,
      26,
      35,
      42,
      14,
      28,
      38,
      45,
      15,
      29,
      40,
      48,
      16,
      31,
      43,
      51,
      17,
      33,
      45,
      54,
      18,
      35,
      48,
      57,
      19,
      37,
      51,
      60,
      19,
      38,
      53,
      63,
      20,
      40,
      56,
      66,
      21,
      43,
      59,
      70,
      22,
      45,
      62,
      74,
      24,
      47,
      65,
      77,
      25,
      49,
      68,
      81
    ];
    var EC_CODEWORDS_TABLE = [
      // L  M  Q  H
      7,
      10,
      13,
      17,
      10,
      16,
      22,
      28,
      15,
      26,
      36,
      44,
      20,
      36,
      52,
      64,
      26,
      48,
      72,
      88,
      36,
      64,
      96,
      112,
      40,
      72,
      108,
      130,
      48,
      88,
      132,
      156,
      60,
      110,
      160,
      192,
      72,
      130,
      192,
      224,
      80,
      150,
      224,
      264,
      96,
      176,
      260,
      308,
      104,
      198,
      288,
      352,
      120,
      216,
      320,
      384,
      132,
      240,
      360,
      432,
      144,
      280,
      408,
      480,
      168,
      308,
      448,
      532,
      180,
      338,
      504,
      588,
      196,
      364,
      546,
      650,
      224,
      416,
      600,
      700,
      224,
      442,
      644,
      750,
      252,
      476,
      690,
      816,
      270,
      504,
      750,
      900,
      300,
      560,
      810,
      960,
      312,
      588,
      870,
      1050,
      336,
      644,
      952,
      1110,
      360,
      700,
      1020,
      1200,
      390,
      728,
      1050,
      1260,
      420,
      784,
      1140,
      1350,
      450,
      812,
      1200,
      1440,
      480,
      868,
      1290,
      1530,
      510,
      924,
      1350,
      1620,
      540,
      980,
      1440,
      1710,
      570,
      1036,
      1530,
      1800,
      570,
      1064,
      1590,
      1890,
      600,
      1120,
      1680,
      1980,
      630,
      1204,
      1770,
      2100,
      660,
      1260,
      1860,
      2220,
      720,
      1316,
      1950,
      2310,
      750,
      1372,
      2040,
      2430
    ];
    exports.getBlocksCount = function getBlocksCount(version, errorCorrectionLevel) {
      switch (errorCorrectionLevel) {
        case ECLevel.L:
          return EC_BLOCKS_TABLE[(version - 1) * 4 + 0];
        case ECLevel.M:
          return EC_BLOCKS_TABLE[(version - 1) * 4 + 1];
        case ECLevel.Q:
          return EC_BLOCKS_TABLE[(version - 1) * 4 + 2];
        case ECLevel.H:
          return EC_BLOCKS_TABLE[(version - 1) * 4 + 3];
        default:
          return void 0;
      }
    };
    exports.getTotalCodewordsCount = function getTotalCodewordsCount(version, errorCorrectionLevel) {
      switch (errorCorrectionLevel) {
        case ECLevel.L:
          return EC_CODEWORDS_TABLE[(version - 1) * 4 + 0];
        case ECLevel.M:
          return EC_CODEWORDS_TABLE[(version - 1) * 4 + 1];
        case ECLevel.Q:
          return EC_CODEWORDS_TABLE[(version - 1) * 4 + 2];
        case ECLevel.H:
          return EC_CODEWORDS_TABLE[(version - 1) * 4 + 3];
        default:
          return void 0;
      }
    };
  }
});

// node_modules/qrcode/lib/core/galois-field.js
var require_galois_field = __commonJS({
  "node_modules/qrcode/lib/core/galois-field.js"(exports) {
    var EXP_TABLE = new Uint8Array(512);
    var LOG_TABLE = new Uint8Array(256);
    (function initTables() {
      let x = 1;
      for (let i = 0; i < 255; i++) {
        EXP_TABLE[i] = x;
        LOG_TABLE[x] = i;
        x <<= 1;
        if (x & 256) {
          x ^= 285;
        }
      }
      for (let i = 255; i < 512; i++) {
        EXP_TABLE[i] = EXP_TABLE[i - 255];
      }
    })();
    exports.log = function log(n) {
      if (n < 1) throw new Error("log(" + n + ")");
      return LOG_TABLE[n];
    };
    exports.exp = function exp(n) {
      return EXP_TABLE[n];
    };
    exports.mul = function mul(x, y) {
      if (x === 0 || y === 0) return 0;
      return EXP_TABLE[LOG_TABLE[x] + LOG_TABLE[y]];
    };
  }
});

// node_modules/qrcode/lib/core/polynomial.js
var require_polynomial = __commonJS({
  "node_modules/qrcode/lib/core/polynomial.js"(exports) {
    var GF = require_galois_field();
    exports.mul = function mul(p1, p2) {
      const coeff = new Uint8Array(p1.length + p2.length - 1);
      for (let i = 0; i < p1.length; i++) {
        for (let j = 0; j < p2.length; j++) {
          coeff[i + j] ^= GF.mul(p1[i], p2[j]);
        }
      }
      return coeff;
    };
    exports.mod = function mod(divident, divisor) {
      let result = new Uint8Array(divident);
      while (result.length - divisor.length >= 0) {
        const coeff = result[0];
        for (let i = 0; i < divisor.length; i++) {
          result[i] ^= GF.mul(divisor[i], coeff);
        }
        let offset = 0;
        while (offset < result.length && result[offset] === 0) offset++;
        result = result.slice(offset);
      }
      return result;
    };
    exports.generateECPolynomial = function generateECPolynomial(degree) {
      let poly = new Uint8Array([1]);
      for (let i = 0; i < degree; i++) {
        poly = exports.mul(poly, new Uint8Array([1, GF.exp(i)]));
      }
      return poly;
    };
  }
});

// node_modules/qrcode/lib/core/reed-solomon-encoder.js
var require_reed_solomon_encoder = __commonJS({
  "node_modules/qrcode/lib/core/reed-solomon-encoder.js"(exports, module) {
    var Polynomial = require_polynomial();
    function ReedSolomonEncoder(degree) {
      this.genPoly = void 0;
      this.degree = degree;
      if (this.degree) this.initialize(this.degree);
    }
    ReedSolomonEncoder.prototype.initialize = function initialize(degree) {
      this.degree = degree;
      this.genPoly = Polynomial.generateECPolynomial(this.degree);
    };
    ReedSolomonEncoder.prototype.encode = function encode(data) {
      if (!this.genPoly) {
        throw new Error("Encoder not initialized");
      }
      const paddedData = new Uint8Array(data.length + this.degree);
      paddedData.set(data);
      const remainder = Polynomial.mod(paddedData, this.genPoly);
      const start = this.degree - remainder.length;
      if (start > 0) {
        const buff = new Uint8Array(this.degree);
        buff.set(remainder, start);
        return buff;
      }
      return remainder;
    };
    module.exports = ReedSolomonEncoder;
  }
});

// node_modules/qrcode/lib/core/version-check.js
var require_version_check = __commonJS({
  "node_modules/qrcode/lib/core/version-check.js"(exports) {
    exports.isValid = function isValid(version) {
      return !isNaN(version) && version >= 1 && version <= 40;
    };
  }
});

// node_modules/qrcode/lib/core/regex.js
var require_regex = __commonJS({
  "node_modules/qrcode/lib/core/regex.js"(exports) {
    var numeric = "[0-9]+";
    var alphanumeric = "[A-Z $%*+\\-./:]+";
    var kanji = "(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";
    kanji = kanji.replace(/u/g, "\\u");
    var byte = "(?:(?![A-Z0-9 $%*+\\-./:]|" + kanji + ")(?:.|[\r\n]))+";
    exports.KANJI = new RegExp(kanji, "g");
    exports.BYTE_KANJI = new RegExp("[^A-Z0-9 $%*+\\-./:]+", "g");
    exports.BYTE = new RegExp(byte, "g");
    exports.NUMERIC = new RegExp(numeric, "g");
    exports.ALPHANUMERIC = new RegExp(alphanumeric, "g");
    var TEST_KANJI = new RegExp("^" + kanji + "$");
    var TEST_NUMERIC = new RegExp("^" + numeric + "$");
    var TEST_ALPHANUMERIC = new RegExp("^[A-Z0-9 $%*+\\-./:]+$");
    exports.testKanji = function testKanji(str) {
      return TEST_KANJI.test(str);
    };
    exports.testNumeric = function testNumeric(str) {
      return TEST_NUMERIC.test(str);
    };
    exports.testAlphanumeric = function testAlphanumeric(str) {
      return TEST_ALPHANUMERIC.test(str);
    };
  }
});

// node_modules/qrcode/lib/core/mode.js
var require_mode = __commonJS({
  "node_modules/qrcode/lib/core/mode.js"(exports) {
    var VersionCheck = require_version_check();
    var Regex = require_regex();
    exports.NUMERIC = {
      id: "Numeric",
      bit: 1 << 0,
      ccBits: [10, 12, 14]
    };
    exports.ALPHANUMERIC = {
      id: "Alphanumeric",
      bit: 1 << 1,
      ccBits: [9, 11, 13]
    };
    exports.BYTE = {
      id: "Byte",
      bit: 1 << 2,
      ccBits: [8, 16, 16]
    };
    exports.KANJI = {
      id: "Kanji",
      bit: 1 << 3,
      ccBits: [8, 10, 12]
    };
    exports.MIXED = {
      bit: -1
    };
    exports.getCharCountIndicator = function getCharCountIndicator(mode, version) {
      if (!mode.ccBits) throw new Error("Invalid mode: " + mode);
      if (!VersionCheck.isValid(version)) {
        throw new Error("Invalid version: " + version);
      }
      if (version >= 1 && version < 10) return mode.ccBits[0];
      else if (version < 27) return mode.ccBits[1];
      return mode.ccBits[2];
    };
    exports.getBestModeForData = function getBestModeForData(dataStr) {
      if (Regex.testNumeric(dataStr)) return exports.NUMERIC;
      else if (Regex.testAlphanumeric(dataStr)) return exports.ALPHANUMERIC;
      else if (Regex.testKanji(dataStr)) return exports.KANJI;
      else return exports.BYTE;
    };
    exports.toString = function toString(mode) {
      if (mode && mode.id) return mode.id;
      throw new Error("Invalid mode");
    };
    exports.isValid = function isValid(mode) {
      return mode && mode.bit && mode.ccBits;
    };
    function fromString(string) {
      if (typeof string !== "string") {
        throw new Error("Param is not a string");
      }
      const lcStr = string.toLowerCase();
      switch (lcStr) {
        case "numeric":
          return exports.NUMERIC;
        case "alphanumeric":
          return exports.ALPHANUMERIC;
        case "kanji":
          return exports.KANJI;
        case "byte":
          return exports.BYTE;
        default:
          throw new Error("Unknown mode: " + string);
      }
    }
    exports.from = function from(value, defaultValue) {
      if (exports.isValid(value)) {
        return value;
      }
      try {
        return fromString(value);
      } catch (e) {
        return defaultValue;
      }
    };
  }
});

// node_modules/qrcode/lib/core/version.js
var require_version = __commonJS({
  "node_modules/qrcode/lib/core/version.js"(exports) {
    var Utils = require_utils();
    var ECCode = require_error_correction_code();
    var ECLevel = require_error_correction_level();
    var Mode = require_mode();
    var VersionCheck = require_version_check();
    var G18 = 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0;
    var G18_BCH = Utils.getBCHDigit(G18);
    function getBestVersionForDataLength(mode, length, errorCorrectionLevel) {
      for (let currentVersion = 1; currentVersion <= 40; currentVersion++) {
        if (length <= exports.getCapacity(currentVersion, errorCorrectionLevel, mode)) {
          return currentVersion;
        }
      }
      return void 0;
    }
    function getReservedBitsCount(mode, version) {
      return Mode.getCharCountIndicator(mode, version) + 4;
    }
    function getTotalBitsFromDataArray(segments, version) {
      let totalBits = 0;
      segments.forEach(function(data) {
        const reservedBits = getReservedBitsCount(data.mode, version);
        totalBits += reservedBits + data.getBitsLength();
      });
      return totalBits;
    }
    function getBestVersionForMixedData(segments, errorCorrectionLevel) {
      for (let currentVersion = 1; currentVersion <= 40; currentVersion++) {
        const length = getTotalBitsFromDataArray(segments, currentVersion);
        if (length <= exports.getCapacity(currentVersion, errorCorrectionLevel, Mode.MIXED)) {
          return currentVersion;
        }
      }
      return void 0;
    }
    exports.from = function from(value, defaultValue) {
      if (VersionCheck.isValid(value)) {
        return parseInt(value, 10);
      }
      return defaultValue;
    };
    exports.getCapacity = function getCapacity(version, errorCorrectionLevel, mode) {
      if (!VersionCheck.isValid(version)) {
        throw new Error("Invalid QR Code version");
      }
      if (typeof mode === "undefined") mode = Mode.BYTE;
      const totalCodewords = Utils.getSymbolTotalCodewords(version);
      const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
      const dataTotalCodewordsBits = (totalCodewords - ecTotalCodewords) * 8;
      if (mode === Mode.MIXED) return dataTotalCodewordsBits;
      const usableBits = dataTotalCodewordsBits - getReservedBitsCount(mode, version);
      switch (mode) {
        case Mode.NUMERIC:
          return Math.floor(usableBits / 10 * 3);
        case Mode.ALPHANUMERIC:
          return Math.floor(usableBits / 11 * 2);
        case Mode.KANJI:
          return Math.floor(usableBits / 13);
        case Mode.BYTE:
        default:
          return Math.floor(usableBits / 8);
      }
    };
    exports.getBestVersionForData = function getBestVersionForData(data, errorCorrectionLevel) {
      let seg;
      const ecl = ECLevel.from(errorCorrectionLevel, ECLevel.M);
      if (Array.isArray(data)) {
        if (data.length > 1) {
          return getBestVersionForMixedData(data, ecl);
        }
        if (data.length === 0) {
          return 1;
        }
        seg = data[0];
      } else {
        seg = data;
      }
      return getBestVersionForDataLength(seg.mode, seg.getLength(), ecl);
    };
    exports.getEncodedBits = function getEncodedBits(version) {
      if (!VersionCheck.isValid(version) || version < 7) {
        throw new Error("Invalid QR Code version");
      }
      let d = version << 12;
      while (Utils.getBCHDigit(d) - G18_BCH >= 0) {
        d ^= G18 << Utils.getBCHDigit(d) - G18_BCH;
      }
      return version << 12 | d;
    };
  }
});

// node_modules/qrcode/lib/core/format-info.js
var require_format_info = __commonJS({
  "node_modules/qrcode/lib/core/format-info.js"(exports) {
    var Utils = require_utils();
    var G15 = 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0;
    var G15_MASK = 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1;
    var G15_BCH = Utils.getBCHDigit(G15);
    exports.getEncodedBits = function getEncodedBits(errorCorrectionLevel, mask) {
      const data = errorCorrectionLevel.bit << 3 | mask;
      let d = data << 10;
      while (Utils.getBCHDigit(d) - G15_BCH >= 0) {
        d ^= G15 << Utils.getBCHDigit(d) - G15_BCH;
      }
      return (data << 10 | d) ^ G15_MASK;
    };
  }
});

// node_modules/qrcode/lib/core/numeric-data.js
var require_numeric_data = __commonJS({
  "node_modules/qrcode/lib/core/numeric-data.js"(exports, module) {
    var Mode = require_mode();
    function NumericData(data) {
      this.mode = Mode.NUMERIC;
      this.data = data.toString();
    }
    NumericData.getBitsLength = function getBitsLength(length) {
      return 10 * Math.floor(length / 3) + (length % 3 ? length % 3 * 3 + 1 : 0);
    };
    NumericData.prototype.getLength = function getLength() {
      return this.data.length;
    };
    NumericData.prototype.getBitsLength = function getBitsLength() {
      return NumericData.getBitsLength(this.data.length);
    };
    NumericData.prototype.write = function write(bitBuffer) {
      let i, group, value;
      for (i = 0; i + 3 <= this.data.length; i += 3) {
        group = this.data.substr(i, 3);
        value = parseInt(group, 10);
        bitBuffer.put(value, 10);
      }
      const remainingNum = this.data.length - i;
      if (remainingNum > 0) {
        group = this.data.substr(i);
        value = parseInt(group, 10);
        bitBuffer.put(value, remainingNum * 3 + 1);
      }
    };
    module.exports = NumericData;
  }
});

// node_modules/qrcode/lib/core/alphanumeric-data.js
var require_alphanumeric_data = __commonJS({
  "node_modules/qrcode/lib/core/alphanumeric-data.js"(exports, module) {
    var Mode = require_mode();
    var ALPHA_NUM_CHARS = [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9",
      "A",
      "B",
      "C",
      "D",
      "E",
      "F",
      "G",
      "H",
      "I",
      "J",
      "K",
      "L",
      "M",
      "N",
      "O",
      "P",
      "Q",
      "R",
      "S",
      "T",
      "U",
      "V",
      "W",
      "X",
      "Y",
      "Z",
      " ",
      "$",
      "%",
      "*",
      "+",
      "-",
      ".",
      "/",
      ":"
    ];
    function AlphanumericData(data) {
      this.mode = Mode.ALPHANUMERIC;
      this.data = data;
    }
    AlphanumericData.getBitsLength = function getBitsLength(length) {
      return 11 * Math.floor(length / 2) + 6 * (length % 2);
    };
    AlphanumericData.prototype.getLength = function getLength() {
      return this.data.length;
    };
    AlphanumericData.prototype.getBitsLength = function getBitsLength() {
      return AlphanumericData.getBitsLength(this.data.length);
    };
    AlphanumericData.prototype.write = function write(bitBuffer) {
      let i;
      for (i = 0; i + 2 <= this.data.length; i += 2) {
        let value = ALPHA_NUM_CHARS.indexOf(this.data[i]) * 45;
        value += ALPHA_NUM_CHARS.indexOf(this.data[i + 1]);
        bitBuffer.put(value, 11);
      }
      if (this.data.length % 2) {
        bitBuffer.put(ALPHA_NUM_CHARS.indexOf(this.data[i]), 6);
      }
    };
    module.exports = AlphanumericData;
  }
});

// node_modules/qrcode/lib/core/byte-data.js
var require_byte_data = __commonJS({
  "node_modules/qrcode/lib/core/byte-data.js"(exports, module) {
    var Mode = require_mode();
    function ByteData(data) {
      this.mode = Mode.BYTE;
      if (typeof data === "string") {
        this.data = new TextEncoder().encode(data);
      } else {
        this.data = new Uint8Array(data);
      }
    }
    ByteData.getBitsLength = function getBitsLength(length) {
      return length * 8;
    };
    ByteData.prototype.getLength = function getLength() {
      return this.data.length;
    };
    ByteData.prototype.getBitsLength = function getBitsLength() {
      return ByteData.getBitsLength(this.data.length);
    };
    ByteData.prototype.write = function(bitBuffer) {
      for (let i = 0, l = this.data.length; i < l; i++) {
        bitBuffer.put(this.data[i], 8);
      }
    };
    module.exports = ByteData;
  }
});

// node_modules/qrcode/lib/core/kanji-data.js
var require_kanji_data = __commonJS({
  "node_modules/qrcode/lib/core/kanji-data.js"(exports, module) {
    var Mode = require_mode();
    var Utils = require_utils();
    function KanjiData(data) {
      this.mode = Mode.KANJI;
      this.data = data;
    }
    KanjiData.getBitsLength = function getBitsLength(length) {
      return length * 13;
    };
    KanjiData.prototype.getLength = function getLength() {
      return this.data.length;
    };
    KanjiData.prototype.getBitsLength = function getBitsLength() {
      return KanjiData.getBitsLength(this.data.length);
    };
    KanjiData.prototype.write = function(bitBuffer) {
      let i;
      for (i = 0; i < this.data.length; i++) {
        let value = Utils.toSJIS(this.data[i]);
        if (value >= 33088 && value <= 40956) {
          value -= 33088;
        } else if (value >= 57408 && value <= 60351) {
          value -= 49472;
        } else {
          throw new Error(
            "Invalid SJIS character: " + this.data[i] + "\nMake sure your charset is UTF-8"
          );
        }
        value = (value >>> 8 & 255) * 192 + (value & 255);
        bitBuffer.put(value, 13);
      }
    };
    module.exports = KanjiData;
  }
});

// node_modules/dijkstrajs/dijkstra.js
var require_dijkstra = __commonJS({
  "node_modules/dijkstrajs/dijkstra.js"(exports, module) {
    "use strict";
    var dijkstra = {
      single_source_shortest_paths: function(graph, s, d) {
        var predecessors = {};
        var costs = {};
        costs[s] = 0;
        var open2 = dijkstra.PriorityQueue.make();
        open2.push(s, 0);
        var closest, u, v, cost_of_s_to_u, adjacent_nodes, cost_of_e, cost_of_s_to_u_plus_cost_of_e, cost_of_s_to_v, first_visit;
        while (!open2.empty()) {
          closest = open2.pop();
          u = closest.value;
          cost_of_s_to_u = closest.cost;
          adjacent_nodes = graph[u] || {};
          for (v in adjacent_nodes) {
            if (adjacent_nodes.hasOwnProperty(v)) {
              cost_of_e = adjacent_nodes[v];
              cost_of_s_to_u_plus_cost_of_e = cost_of_s_to_u + cost_of_e;
              cost_of_s_to_v = costs[v];
              first_visit = typeof costs[v] === "undefined";
              if (first_visit || cost_of_s_to_v > cost_of_s_to_u_plus_cost_of_e) {
                costs[v] = cost_of_s_to_u_plus_cost_of_e;
                open2.push(v, cost_of_s_to_u_plus_cost_of_e);
                predecessors[v] = u;
              }
            }
          }
        }
        if (typeof d !== "undefined" && typeof costs[d] === "undefined") {
          var msg = ["Could not find a path from ", s, " to ", d, "."].join("");
          throw new Error(msg);
        }
        return predecessors;
      },
      extract_shortest_path_from_predecessor_list: function(predecessors, d) {
        var nodes = [];
        var u = d;
        var predecessor;
        while (u) {
          nodes.push(u);
          predecessor = predecessors[u];
          u = predecessors[u];
        }
        nodes.reverse();
        return nodes;
      },
      find_path: function(graph, s, d) {
        var predecessors = dijkstra.single_source_shortest_paths(graph, s, d);
        return dijkstra.extract_shortest_path_from_predecessor_list(
          predecessors,
          d
        );
      },
      /**
       * A very naive priority queue implementation.
       */
      PriorityQueue: {
        make: function(opts) {
          var T = dijkstra.PriorityQueue, t = {}, key;
          opts = opts || {};
          for (key in T) {
            if (T.hasOwnProperty(key)) {
              t[key] = T[key];
            }
          }
          t.queue = [];
          t.sorter = opts.sorter || T.default_sorter;
          return t;
        },
        default_sorter: function(a, b) {
          return a.cost - b.cost;
        },
        /**
         * Add a new item to the queue and ensure the highest priority element
         * is at the front of the queue.
         */
        push: function(value, cost) {
          var item = { value, cost };
          this.queue.push(item);
          this.queue.sort(this.sorter);
        },
        /**
         * Return the highest priority element in the queue.
         */
        pop: function() {
          return this.queue.shift();
        },
        empty: function() {
          return this.queue.length === 0;
        }
      }
    };
    if (typeof module !== "undefined") {
      module.exports = dijkstra;
    }
  }
});

// node_modules/qrcode/lib/core/segments.js
var require_segments = __commonJS({
  "node_modules/qrcode/lib/core/segments.js"(exports) {
    var Mode = require_mode();
    var NumericData = require_numeric_data();
    var AlphanumericData = require_alphanumeric_data();
    var ByteData = require_byte_data();
    var KanjiData = require_kanji_data();
    var Regex = require_regex();
    var Utils = require_utils();
    var dijkstra = require_dijkstra();
    function getStringByteLength(str) {
      return unescape(encodeURIComponent(str)).length;
    }
    function getSegments(regex, mode, str) {
      const segments = [];
      let result;
      while ((result = regex.exec(str)) !== null) {
        segments.push({
          data: result[0],
          index: result.index,
          mode,
          length: result[0].length
        });
      }
      return segments;
    }
    function getSegmentsFromString(dataStr) {
      const numSegs = getSegments(Regex.NUMERIC, Mode.NUMERIC, dataStr);
      const alphaNumSegs = getSegments(Regex.ALPHANUMERIC, Mode.ALPHANUMERIC, dataStr);
      let byteSegs;
      let kanjiSegs;
      if (Utils.isKanjiModeEnabled()) {
        byteSegs = getSegments(Regex.BYTE, Mode.BYTE, dataStr);
        kanjiSegs = getSegments(Regex.KANJI, Mode.KANJI, dataStr);
      } else {
        byteSegs = getSegments(Regex.BYTE_KANJI, Mode.BYTE, dataStr);
        kanjiSegs = [];
      }
      const segs = numSegs.concat(alphaNumSegs, byteSegs, kanjiSegs);
      return segs.sort(function(s1, s2) {
        return s1.index - s2.index;
      }).map(function(obj) {
        return {
          data: obj.data,
          mode: obj.mode,
          length: obj.length
        };
      });
    }
    function getSegmentBitsLength(length, mode) {
      switch (mode) {
        case Mode.NUMERIC:
          return NumericData.getBitsLength(length);
        case Mode.ALPHANUMERIC:
          return AlphanumericData.getBitsLength(length);
        case Mode.KANJI:
          return KanjiData.getBitsLength(length);
        case Mode.BYTE:
          return ByteData.getBitsLength(length);
      }
    }
    function mergeSegments(segs) {
      return segs.reduce(function(acc, curr) {
        const prevSeg = acc.length - 1 >= 0 ? acc[acc.length - 1] : null;
        if (prevSeg && prevSeg.mode === curr.mode) {
          acc[acc.length - 1].data += curr.data;
          return acc;
        }
        acc.push(curr);
        return acc;
      }, []);
    }
    function buildNodes(segs) {
      const nodes = [];
      for (let i = 0; i < segs.length; i++) {
        const seg = segs[i];
        switch (seg.mode) {
          case Mode.NUMERIC:
            nodes.push([
              seg,
              { data: seg.data, mode: Mode.ALPHANUMERIC, length: seg.length },
              { data: seg.data, mode: Mode.BYTE, length: seg.length }
            ]);
            break;
          case Mode.ALPHANUMERIC:
            nodes.push([
              seg,
              { data: seg.data, mode: Mode.BYTE, length: seg.length }
            ]);
            break;
          case Mode.KANJI:
            nodes.push([
              seg,
              { data: seg.data, mode: Mode.BYTE, length: getStringByteLength(seg.data) }
            ]);
            break;
          case Mode.BYTE:
            nodes.push([
              { data: seg.data, mode: Mode.BYTE, length: getStringByteLength(seg.data) }
            ]);
        }
      }
      return nodes;
    }
    function buildGraph(nodes, version) {
      const table = {};
      const graph = { start: {} };
      let prevNodeIds = ["start"];
      for (let i = 0; i < nodes.length; i++) {
        const nodeGroup = nodes[i];
        const currentNodeIds = [];
        for (let j = 0; j < nodeGroup.length; j++) {
          const node = nodeGroup[j];
          const key = "" + i + j;
          currentNodeIds.push(key);
          table[key] = { node, lastCount: 0 };
          graph[key] = {};
          for (let n = 0; n < prevNodeIds.length; n++) {
            const prevNodeId = prevNodeIds[n];
            if (table[prevNodeId] && table[prevNodeId].node.mode === node.mode) {
              graph[prevNodeId][key] = getSegmentBitsLength(table[prevNodeId].lastCount + node.length, node.mode) - getSegmentBitsLength(table[prevNodeId].lastCount, node.mode);
              table[prevNodeId].lastCount += node.length;
            } else {
              if (table[prevNodeId]) table[prevNodeId].lastCount = node.length;
              graph[prevNodeId][key] = getSegmentBitsLength(node.length, node.mode) + 4 + Mode.getCharCountIndicator(node.mode, version);
            }
          }
        }
        prevNodeIds = currentNodeIds;
      }
      for (let n = 0; n < prevNodeIds.length; n++) {
        graph[prevNodeIds[n]].end = 0;
      }
      return { map: graph, table };
    }
    function buildSingleSegment(data, modesHint) {
      let mode;
      const bestMode = Mode.getBestModeForData(data);
      mode = Mode.from(modesHint, bestMode);
      if (mode !== Mode.BYTE && mode.bit < bestMode.bit) {
        throw new Error('"' + data + '" cannot be encoded with mode ' + Mode.toString(mode) + ".\n Suggested mode is: " + Mode.toString(bestMode));
      }
      if (mode === Mode.KANJI && !Utils.isKanjiModeEnabled()) {
        mode = Mode.BYTE;
      }
      switch (mode) {
        case Mode.NUMERIC:
          return new NumericData(data);
        case Mode.ALPHANUMERIC:
          return new AlphanumericData(data);
        case Mode.KANJI:
          return new KanjiData(data);
        case Mode.BYTE:
          return new ByteData(data);
      }
    }
    exports.fromArray = function fromArray(array) {
      return array.reduce(function(acc, seg) {
        if (typeof seg === "string") {
          acc.push(buildSingleSegment(seg, null));
        } else if (seg.data) {
          acc.push(buildSingleSegment(seg.data, seg.mode));
        }
        return acc;
      }, []);
    };
    exports.fromString = function fromString(data, version) {
      const segs = getSegmentsFromString(data, Utils.isKanjiModeEnabled());
      const nodes = buildNodes(segs);
      const graph = buildGraph(nodes, version);
      const path = dijkstra.find_path(graph.map, "start", "end");
      const optimizedSegs = [];
      for (let i = 1; i < path.length - 1; i++) {
        optimizedSegs.push(graph.table[path[i]].node);
      }
      return exports.fromArray(mergeSegments(optimizedSegs));
    };
    exports.rawSplit = function rawSplit(data) {
      return exports.fromArray(
        getSegmentsFromString(data, Utils.isKanjiModeEnabled())
      );
    };
  }
});

// node_modules/qrcode/lib/core/qrcode.js
var require_qrcode = __commonJS({
  "node_modules/qrcode/lib/core/qrcode.js"(exports) {
    var Utils = require_utils();
    var ECLevel = require_error_correction_level();
    var BitBuffer = require_bit_buffer();
    var BitMatrix = require_bit_matrix();
    var AlignmentPattern = require_alignment_pattern();
    var FinderPattern = require_finder_pattern();
    var MaskPattern = require_mask_pattern();
    var ECCode = require_error_correction_code();
    var ReedSolomonEncoder = require_reed_solomon_encoder();
    var Version = require_version();
    var FormatInfo = require_format_info();
    var Mode = require_mode();
    var Segments = require_segments();
    function setupFinderPattern(matrix, version) {
      const size = matrix.size;
      const pos = FinderPattern.getPositions(version);
      for (let i = 0; i < pos.length; i++) {
        const row = pos[i][0];
        const col = pos[i][1];
        for (let r = -1; r <= 7; r++) {
          if (row + r <= -1 || size <= row + r) continue;
          for (let c = -1; c <= 7; c++) {
            if (col + c <= -1 || size <= col + c) continue;
            if (r >= 0 && r <= 6 && (c === 0 || c === 6) || c >= 0 && c <= 6 && (r === 0 || r === 6) || r >= 2 && r <= 4 && c >= 2 && c <= 4) {
              matrix.set(row + r, col + c, true, true);
            } else {
              matrix.set(row + r, col + c, false, true);
            }
          }
        }
      }
    }
    function setupTimingPattern(matrix) {
      const size = matrix.size;
      for (let r = 8; r < size - 8; r++) {
        const value = r % 2 === 0;
        matrix.set(r, 6, value, true);
        matrix.set(6, r, value, true);
      }
    }
    function setupAlignmentPattern(matrix, version) {
      const pos = AlignmentPattern.getPositions(version);
      for (let i = 0; i < pos.length; i++) {
        const row = pos[i][0];
        const col = pos[i][1];
        for (let r = -2; r <= 2; r++) {
          for (let c = -2; c <= 2; c++) {
            if (r === -2 || r === 2 || c === -2 || c === 2 || r === 0 && c === 0) {
              matrix.set(row + r, col + c, true, true);
            } else {
              matrix.set(row + r, col + c, false, true);
            }
          }
        }
      }
    }
    function setupVersionInfo(matrix, version) {
      const size = matrix.size;
      const bits = Version.getEncodedBits(version);
      let row, col, mod;
      for (let i = 0; i < 18; i++) {
        row = Math.floor(i / 3);
        col = i % 3 + size - 8 - 3;
        mod = (bits >> i & 1) === 1;
        matrix.set(row, col, mod, true);
        matrix.set(col, row, mod, true);
      }
    }
    function setupFormatInfo(matrix, errorCorrectionLevel, maskPattern) {
      const size = matrix.size;
      const bits = FormatInfo.getEncodedBits(errorCorrectionLevel, maskPattern);
      let i, mod;
      for (i = 0; i < 15; i++) {
        mod = (bits >> i & 1) === 1;
        if (i < 6) {
          matrix.set(i, 8, mod, true);
        } else if (i < 8) {
          matrix.set(i + 1, 8, mod, true);
        } else {
          matrix.set(size - 15 + i, 8, mod, true);
        }
        if (i < 8) {
          matrix.set(8, size - i - 1, mod, true);
        } else if (i < 9) {
          matrix.set(8, 15 - i - 1 + 1, mod, true);
        } else {
          matrix.set(8, 15 - i - 1, mod, true);
        }
      }
      matrix.set(size - 8, 8, 1, true);
    }
    function setupData(matrix, data) {
      const size = matrix.size;
      let inc = -1;
      let row = size - 1;
      let bitIndex = 7;
      let byteIndex = 0;
      for (let col = size - 1; col > 0; col -= 2) {
        if (col === 6) col--;
        while (true) {
          for (let c = 0; c < 2; c++) {
            if (!matrix.isReserved(row, col - c)) {
              let dark = false;
              if (byteIndex < data.length) {
                dark = (data[byteIndex] >>> bitIndex & 1) === 1;
              }
              matrix.set(row, col - c, dark);
              bitIndex--;
              if (bitIndex === -1) {
                byteIndex++;
                bitIndex = 7;
              }
            }
          }
          row += inc;
          if (row < 0 || size <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    }
    function createData(version, errorCorrectionLevel, segments) {
      const buffer = new BitBuffer();
      segments.forEach(function(data) {
        buffer.put(data.mode.bit, 4);
        buffer.put(data.getLength(), Mode.getCharCountIndicator(data.mode, version));
        data.write(buffer);
      });
      const totalCodewords = Utils.getSymbolTotalCodewords(version);
      const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
      const dataTotalCodewordsBits = (totalCodewords - ecTotalCodewords) * 8;
      if (buffer.getLengthInBits() + 4 <= dataTotalCodewordsBits) {
        buffer.put(0, 4);
      }
      while (buffer.getLengthInBits() % 8 !== 0) {
        buffer.putBit(0);
      }
      const remainingByte = (dataTotalCodewordsBits - buffer.getLengthInBits()) / 8;
      for (let i = 0; i < remainingByte; i++) {
        buffer.put(i % 2 ? 17 : 236, 8);
      }
      return createCodewords(buffer, version, errorCorrectionLevel);
    }
    function createCodewords(bitBuffer, version, errorCorrectionLevel) {
      const totalCodewords = Utils.getSymbolTotalCodewords(version);
      const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
      const dataTotalCodewords = totalCodewords - ecTotalCodewords;
      const ecTotalBlocks = ECCode.getBlocksCount(version, errorCorrectionLevel);
      const blocksInGroup2 = totalCodewords % ecTotalBlocks;
      const blocksInGroup1 = ecTotalBlocks - blocksInGroup2;
      const totalCodewordsInGroup1 = Math.floor(totalCodewords / ecTotalBlocks);
      const dataCodewordsInGroup1 = Math.floor(dataTotalCodewords / ecTotalBlocks);
      const dataCodewordsInGroup2 = dataCodewordsInGroup1 + 1;
      const ecCount = totalCodewordsInGroup1 - dataCodewordsInGroup1;
      const rs = new ReedSolomonEncoder(ecCount);
      let offset = 0;
      const dcData = new Array(ecTotalBlocks);
      const ecData = new Array(ecTotalBlocks);
      let maxDataSize = 0;
      const buffer = new Uint8Array(bitBuffer.buffer);
      for (let b = 0; b < ecTotalBlocks; b++) {
        const dataSize = b < blocksInGroup1 ? dataCodewordsInGroup1 : dataCodewordsInGroup2;
        dcData[b] = buffer.slice(offset, offset + dataSize);
        ecData[b] = rs.encode(dcData[b]);
        offset += dataSize;
        maxDataSize = Math.max(maxDataSize, dataSize);
      }
      const data = new Uint8Array(totalCodewords);
      let index = 0;
      let i, r;
      for (i = 0; i < maxDataSize; i++) {
        for (r = 0; r < ecTotalBlocks; r++) {
          if (i < dcData[r].length) {
            data[index++] = dcData[r][i];
          }
        }
      }
      for (i = 0; i < ecCount; i++) {
        for (r = 0; r < ecTotalBlocks; r++) {
          data[index++] = ecData[r][i];
        }
      }
      return data;
    }
    function createSymbol(data, version, errorCorrectionLevel, maskPattern) {
      let segments;
      if (Array.isArray(data)) {
        segments = Segments.fromArray(data);
      } else if (typeof data === "string") {
        let estimatedVersion = version;
        if (!estimatedVersion) {
          const rawSegments = Segments.rawSplit(data);
          estimatedVersion = Version.getBestVersionForData(rawSegments, errorCorrectionLevel);
        }
        segments = Segments.fromString(data, estimatedVersion || 40);
      } else {
        throw new Error("Invalid data");
      }
      const bestVersion = Version.getBestVersionForData(segments, errorCorrectionLevel);
      if (!bestVersion) {
        throw new Error("The amount of data is too big to be stored in a QR Code");
      }
      if (!version) {
        version = bestVersion;
      } else if (version < bestVersion) {
        throw new Error(
          "\nThe chosen QR Code version cannot contain this amount of data.\nMinimum version required to store current data is: " + bestVersion + ".\n"
        );
      }
      const dataBits = createData(version, errorCorrectionLevel, segments);
      const moduleCount = Utils.getSymbolSize(version);
      const modules = new BitMatrix(moduleCount);
      setupFinderPattern(modules, version);
      setupTimingPattern(modules);
      setupAlignmentPattern(modules, version);
      setupFormatInfo(modules, errorCorrectionLevel, 0);
      if (version >= 7) {
        setupVersionInfo(modules, version);
      }
      setupData(modules, dataBits);
      if (isNaN(maskPattern)) {
        maskPattern = MaskPattern.getBestMask(
          modules,
          setupFormatInfo.bind(null, modules, errorCorrectionLevel)
        );
      }
      MaskPattern.applyMask(maskPattern, modules);
      setupFormatInfo(modules, errorCorrectionLevel, maskPattern);
      return {
        modules,
        version,
        errorCorrectionLevel,
        maskPattern,
        segments
      };
    }
    exports.create = function create(data, options) {
      if (typeof data === "undefined" || data === "") {
        throw new Error("No input text");
      }
      let errorCorrectionLevel = ECLevel.M;
      let version;
      let mask;
      if (typeof options !== "undefined") {
        errorCorrectionLevel = ECLevel.from(options.errorCorrectionLevel, ECLevel.M);
        version = Version.from(options.version);
        mask = MaskPattern.from(options.maskPattern);
        if (options.toSJISFunc) {
          Utils.setToSJISFunction(options.toSJISFunc);
        }
      }
      return createSymbol(data, version, errorCorrectionLevel, mask);
    };
  }
});

// node_modules/qrcode/lib/renderer/utils.js
var require_utils2 = __commonJS({
  "node_modules/qrcode/lib/renderer/utils.js"(exports) {
    function hex2rgba(hex) {
      if (typeof hex === "number") {
        hex = hex.toString();
      }
      if (typeof hex !== "string") {
        throw new Error("Color should be defined as hex string");
      }
      let hexCode = hex.slice().replace("#", "").split("");
      if (hexCode.length < 3 || hexCode.length === 5 || hexCode.length > 8) {
        throw new Error("Invalid hex color: " + hex);
      }
      if (hexCode.length === 3 || hexCode.length === 4) {
        hexCode = Array.prototype.concat.apply([], hexCode.map(function(c) {
          return [c, c];
        }));
      }
      if (hexCode.length === 6) hexCode.push("F", "F");
      const hexValue = parseInt(hexCode.join(""), 16);
      return {
        r: hexValue >> 24 & 255,
        g: hexValue >> 16 & 255,
        b: hexValue >> 8 & 255,
        a: hexValue & 255,
        hex: "#" + hexCode.slice(0, 6).join("")
      };
    }
    exports.getOptions = function getOptions(options) {
      if (!options) options = {};
      if (!options.color) options.color = {};
      const margin = typeof options.margin === "undefined" || options.margin === null || options.margin < 0 ? 4 : options.margin;
      const width = options.width && options.width >= 21 ? options.width : void 0;
      const scale = options.scale || 4;
      return {
        width,
        scale: width ? 4 : scale,
        margin,
        color: {
          dark: hex2rgba(options.color.dark || "#000000ff"),
          light: hex2rgba(options.color.light || "#ffffffff")
        },
        type: options.type,
        rendererOpts: options.rendererOpts || {}
      };
    };
    exports.getScale = function getScale(qrSize, opts) {
      return opts.width && opts.width >= qrSize + opts.margin * 2 ? opts.width / (qrSize + opts.margin * 2) : opts.scale;
    };
    exports.getImageWidth = function getImageWidth(qrSize, opts) {
      const scale = exports.getScale(qrSize, opts);
      return Math.floor((qrSize + opts.margin * 2) * scale);
    };
    exports.qrToImageData = function qrToImageData(imgData, qr, opts) {
      const size = qr.modules.size;
      const data = qr.modules.data;
      const scale = exports.getScale(size, opts);
      const symbolSize = Math.floor((size + opts.margin * 2) * scale);
      const scaledMargin = opts.margin * scale;
      const palette = [opts.color.light, opts.color.dark];
      for (let i = 0; i < symbolSize; i++) {
        for (let j = 0; j < symbolSize; j++) {
          let posDst = (i * symbolSize + j) * 4;
          let pxColor = opts.color.light;
          if (i >= scaledMargin && j >= scaledMargin && i < symbolSize - scaledMargin && j < symbolSize - scaledMargin) {
            const iSrc = Math.floor((i - scaledMargin) / scale);
            const jSrc = Math.floor((j - scaledMargin) / scale);
            pxColor = palette[data[iSrc * size + jSrc] ? 1 : 0];
          }
          imgData[posDst++] = pxColor.r;
          imgData[posDst++] = pxColor.g;
          imgData[posDst++] = pxColor.b;
          imgData[posDst] = pxColor.a;
        }
      }
    };
  }
});

// node_modules/qrcode/lib/renderer/canvas.js
var require_canvas = __commonJS({
  "node_modules/qrcode/lib/renderer/canvas.js"(exports) {
    var Utils = require_utils2();
    function clearCanvas(ctx, canvas, size) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!canvas.style) canvas.style = {};
      canvas.height = size;
      canvas.width = size;
      canvas.style.height = size + "px";
      canvas.style.width = size + "px";
    }
    function getCanvasElement() {
      try {
        return document.createElement("canvas");
      } catch (e) {
        throw new Error("You need to specify a canvas element");
      }
    }
    exports.render = function render2(qrData, canvas, options) {
      let opts = options;
      let canvasEl = canvas;
      if (typeof opts === "undefined" && (!canvas || !canvas.getContext)) {
        opts = canvas;
        canvas = void 0;
      }
      if (!canvas) {
        canvasEl = getCanvasElement();
      }
      opts = Utils.getOptions(opts);
      const size = Utils.getImageWidth(qrData.modules.size, opts);
      const ctx = canvasEl.getContext("2d");
      const image = ctx.createImageData(size, size);
      Utils.qrToImageData(image.data, qrData, opts);
      clearCanvas(ctx, canvasEl, size);
      ctx.putImageData(image, 0, 0);
      return canvasEl;
    };
    exports.renderToDataURL = function renderToDataURL(qrData, canvas, options) {
      let opts = options;
      if (typeof opts === "undefined" && (!canvas || !canvas.getContext)) {
        opts = canvas;
        canvas = void 0;
      }
      if (!opts) opts = {};
      const canvasEl = exports.render(qrData, canvas, opts);
      const type = opts.type || "image/png";
      const rendererOpts = opts.rendererOpts || {};
      return canvasEl.toDataURL(type, rendererOpts.quality);
    };
  }
});

// node_modules/qrcode/lib/renderer/svg-tag.js
var require_svg_tag = __commonJS({
  "node_modules/qrcode/lib/renderer/svg-tag.js"(exports) {
    var Utils = require_utils2();
    function getColorAttrib(color, attrib) {
      const alpha = color.a / 255;
      const str = attrib + '="' + color.hex + '"';
      return alpha < 1 ? str + " " + attrib + '-opacity="' + alpha.toFixed(2).slice(1) + '"' : str;
    }
    function svgCmd(cmd, x, y) {
      let str = cmd + x;
      if (typeof y !== "undefined") str += " " + y;
      return str;
    }
    function qrToPath(data, size, margin) {
      let path = "";
      let moveBy = 0;
      let newRow = false;
      let lineLength = 0;
      for (let i = 0; i < data.length; i++) {
        const col = Math.floor(i % size);
        const row = Math.floor(i / size);
        if (!col && !newRow) newRow = true;
        if (data[i]) {
          lineLength++;
          if (!(i > 0 && col > 0 && data[i - 1])) {
            path += newRow ? svgCmd("M", col + margin, 0.5 + row + margin) : svgCmd("m", moveBy, 0);
            moveBy = 0;
            newRow = false;
          }
          if (!(col + 1 < size && data[i + 1])) {
            path += svgCmd("h", lineLength);
            lineLength = 0;
          }
        } else {
          moveBy++;
        }
      }
      return path;
    }
    exports.render = function render2(qrData, options, cb) {
      const opts = Utils.getOptions(options);
      const size = qrData.modules.size;
      const data = qrData.modules.data;
      const qrcodesize = size + opts.margin * 2;
      const bg = !opts.color.light.a ? "" : "<path " + getColorAttrib(opts.color.light, "fill") + ' d="M0 0h' + qrcodesize + "v" + qrcodesize + 'H0z"/>';
      const path = "<path " + getColorAttrib(opts.color.dark, "stroke") + ' d="' + qrToPath(data, size, opts.margin) + '"/>';
      const viewBox = 'viewBox="0 0 ' + qrcodesize + " " + qrcodesize + '"';
      const width = !opts.width ? "" : 'width="' + opts.width + '" height="' + opts.width + '" ';
      const svgTag = '<svg xmlns="http://www.w3.org/2000/svg" ' + width + viewBox + ' shape-rendering="crispEdges">' + bg + path + "</svg>\n";
      if (typeof cb === "function") {
        cb(null, svgTag);
      }
      return svgTag;
    };
  }
});

// node_modules/qrcode/lib/browser.js
var require_browser = __commonJS({
  "node_modules/qrcode/lib/browser.js"(exports) {
    var canPromise = require_can_promise();
    var QRCode2 = require_qrcode();
    var CanvasRenderer = require_canvas();
    var SvgRenderer = require_svg_tag();
    function renderCanvas(renderFunc, canvas, text, opts, cb) {
      const args = [].slice.call(arguments, 1);
      const argsNum = args.length;
      const isLastArgCb = typeof args[argsNum - 1] === "function";
      if (!isLastArgCb && !canPromise()) {
        throw new Error("Callback required as last argument");
      }
      if (isLastArgCb) {
        if (argsNum < 2) {
          throw new Error("Too few arguments provided");
        }
        if (argsNum === 2) {
          cb = text;
          text = canvas;
          canvas = opts = void 0;
        } else if (argsNum === 3) {
          if (canvas.getContext && typeof cb === "undefined") {
            cb = opts;
            opts = void 0;
          } else {
            cb = opts;
            opts = text;
            text = canvas;
            canvas = void 0;
          }
        }
      } else {
        if (argsNum < 1) {
          throw new Error("Too few arguments provided");
        }
        if (argsNum === 1) {
          text = canvas;
          canvas = opts = void 0;
        } else if (argsNum === 2 && !canvas.getContext) {
          opts = text;
          text = canvas;
          canvas = void 0;
        }
        return new Promise(function(resolve, reject) {
          try {
            const data = QRCode2.create(text, opts);
            resolve(renderFunc(data, canvas, opts));
          } catch (e) {
            reject(e);
          }
        });
      }
      try {
        const data = QRCode2.create(text, opts);
        cb(null, renderFunc(data, canvas, opts));
      } catch (e) {
        cb(e);
      }
    }
    exports.create = QRCode2.create;
    exports.toCanvas = renderCanvas.bind(null, CanvasRenderer.render);
    exports.toDataURL = renderCanvas.bind(null, CanvasRenderer.renderToDataURL);
    exports.toString = renderCanvas.bind(null, function(data, _, opts) {
      return SvgRenderer.render(data, opts);
    });
  }
});

// node_modules/jsqr/dist/jsQR.js
var require_jsQR = __commonJS({
  "node_modules/jsqr/dist/jsQR.js"(exports, module) {
    (function webpackUniversalModuleDefinition(root, factory) {
      if (typeof exports === "object" && typeof module === "object")
        module.exports = factory();
      else if (typeof define === "function" && define.amd)
        define([], factory);
      else if (typeof exports === "object")
        exports["jsQR"] = factory();
      else
        root["jsQR"] = factory();
    })(typeof self !== "undefined" ? self : exports, function() {
      return (
        /******/
        (function(modules) {
          var installedModules = {};
          function __webpack_require__(moduleId) {
            if (installedModules[moduleId]) {
              return installedModules[moduleId].exports;
            }
            var module2 = installedModules[moduleId] = {
              /******/
              i: moduleId,
              /******/
              l: false,
              /******/
              exports: {}
              /******/
            };
            modules[moduleId].call(module2.exports, module2, module2.exports, __webpack_require__);
            module2.l = true;
            return module2.exports;
          }
          __webpack_require__.m = modules;
          __webpack_require__.c = installedModules;
          __webpack_require__.d = function(exports2, name, getter) {
            if (!__webpack_require__.o(exports2, name)) {
              Object.defineProperty(exports2, name, {
                /******/
                configurable: false,
                /******/
                enumerable: true,
                /******/
                get: getter
                /******/
              });
            }
          };
          __webpack_require__.n = function(module2) {
            var getter = module2 && module2.__esModule ? (
              /******/
              function getDefault() {
                return module2["default"];
              }
            ) : (
              /******/
              function getModuleExports() {
                return module2;
              }
            );
            __webpack_require__.d(getter, "a", getter);
            return getter;
          };
          __webpack_require__.o = function(object, property) {
            return Object.prototype.hasOwnProperty.call(object, property);
          };
          __webpack_require__.p = "";
          return __webpack_require__(__webpack_require__.s = 3);
        })([
          /* 0 */
          /***/
          (function(module2, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var BitMatrix = (
              /** @class */
              (function() {
                function BitMatrix2(data, width) {
                  this.width = width;
                  this.height = data.length / width;
                  this.data = data;
                }
                BitMatrix2.createEmpty = function(width, height) {
                  return new BitMatrix2(new Uint8ClampedArray(width * height), width);
                };
                BitMatrix2.prototype.get = function(x, y) {
                  if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
                    return false;
                  }
                  return !!this.data[y * this.width + x];
                };
                BitMatrix2.prototype.set = function(x, y, v) {
                  this.data[y * this.width + x] = v ? 1 : 0;
                };
                BitMatrix2.prototype.setRegion = function(left, top, width, height, v) {
                  for (var y = top; y < top + height; y++) {
                    for (var x = left; x < left + width; x++) {
                      this.set(x, y, !!v);
                    }
                  }
                };
                return BitMatrix2;
              })()
            );
            exports2.BitMatrix = BitMatrix;
          }),
          /* 1 */
          /***/
          (function(module2, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var GenericGFPoly_1 = __webpack_require__(2);
            function addOrSubtractGF(a, b) {
              return a ^ b;
            }
            exports2.addOrSubtractGF = addOrSubtractGF;
            var GenericGF = (
              /** @class */
              (function() {
                function GenericGF2(primitive, size, genBase) {
                  this.primitive = primitive;
                  this.size = size;
                  this.generatorBase = genBase;
                  this.expTable = new Array(this.size);
                  this.logTable = new Array(this.size);
                  var x = 1;
                  for (var i = 0; i < this.size; i++) {
                    this.expTable[i] = x;
                    x = x * 2;
                    if (x >= this.size) {
                      x = (x ^ this.primitive) & this.size - 1;
                    }
                  }
                  for (var i = 0; i < this.size - 1; i++) {
                    this.logTable[this.expTable[i]] = i;
                  }
                  this.zero = new GenericGFPoly_1.default(this, Uint8ClampedArray.from([0]));
                  this.one = new GenericGFPoly_1.default(this, Uint8ClampedArray.from([1]));
                }
                GenericGF2.prototype.multiply = function(a, b) {
                  if (a === 0 || b === 0) {
                    return 0;
                  }
                  return this.expTable[(this.logTable[a] + this.logTable[b]) % (this.size - 1)];
                };
                GenericGF2.prototype.inverse = function(a) {
                  if (a === 0) {
                    throw new Error("Can't invert 0");
                  }
                  return this.expTable[this.size - this.logTable[a] - 1];
                };
                GenericGF2.prototype.buildMonomial = function(degree, coefficient) {
                  if (degree < 0) {
                    throw new Error("Invalid monomial degree less than 0");
                  }
                  if (coefficient === 0) {
                    return this.zero;
                  }
                  var coefficients = new Uint8ClampedArray(degree + 1);
                  coefficients[0] = coefficient;
                  return new GenericGFPoly_1.default(this, coefficients);
                };
                GenericGF2.prototype.log = function(a) {
                  if (a === 0) {
                    throw new Error("Can't take log(0)");
                  }
                  return this.logTable[a];
                };
                GenericGF2.prototype.exp = function(a) {
                  return this.expTable[a];
                };
                return GenericGF2;
              })()
            );
            exports2.default = GenericGF;
          }),
          /* 2 */
          /***/
          (function(module2, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var GenericGF_1 = __webpack_require__(1);
            var GenericGFPoly = (
              /** @class */
              (function() {
                function GenericGFPoly2(field, coefficients) {
                  if (coefficients.length === 0) {
                    throw new Error("No coefficients.");
                  }
                  this.field = field;
                  var coefficientsLength = coefficients.length;
                  if (coefficientsLength > 1 && coefficients[0] === 0) {
                    var firstNonZero = 1;
                    while (firstNonZero < coefficientsLength && coefficients[firstNonZero] === 0) {
                      firstNonZero++;
                    }
                    if (firstNonZero === coefficientsLength) {
                      this.coefficients = field.zero.coefficients;
                    } else {
                      this.coefficients = new Uint8ClampedArray(coefficientsLength - firstNonZero);
                      for (var i = 0; i < this.coefficients.length; i++) {
                        this.coefficients[i] = coefficients[firstNonZero + i];
                      }
                    }
                  } else {
                    this.coefficients = coefficients;
                  }
                }
                GenericGFPoly2.prototype.degree = function() {
                  return this.coefficients.length - 1;
                };
                GenericGFPoly2.prototype.isZero = function() {
                  return this.coefficients[0] === 0;
                };
                GenericGFPoly2.prototype.getCoefficient = function(degree) {
                  return this.coefficients[this.coefficients.length - 1 - degree];
                };
                GenericGFPoly2.prototype.addOrSubtract = function(other) {
                  var _a;
                  if (this.isZero()) {
                    return other;
                  }
                  if (other.isZero()) {
                    return this;
                  }
                  var smallerCoefficients = this.coefficients;
                  var largerCoefficients = other.coefficients;
                  if (smallerCoefficients.length > largerCoefficients.length) {
                    _a = [largerCoefficients, smallerCoefficients], smallerCoefficients = _a[0], largerCoefficients = _a[1];
                  }
                  var sumDiff = new Uint8ClampedArray(largerCoefficients.length);
                  var lengthDiff = largerCoefficients.length - smallerCoefficients.length;
                  for (var i = 0; i < lengthDiff; i++) {
                    sumDiff[i] = largerCoefficients[i];
                  }
                  for (var i = lengthDiff; i < largerCoefficients.length; i++) {
                    sumDiff[i] = GenericGF_1.addOrSubtractGF(smallerCoefficients[i - lengthDiff], largerCoefficients[i]);
                  }
                  return new GenericGFPoly2(this.field, sumDiff);
                };
                GenericGFPoly2.prototype.multiply = function(scalar) {
                  if (scalar === 0) {
                    return this.field.zero;
                  }
                  if (scalar === 1) {
                    return this;
                  }
                  var size = this.coefficients.length;
                  var product = new Uint8ClampedArray(size);
                  for (var i = 0; i < size; i++) {
                    product[i] = this.field.multiply(this.coefficients[i], scalar);
                  }
                  return new GenericGFPoly2(this.field, product);
                };
                GenericGFPoly2.prototype.multiplyPoly = function(other) {
                  if (this.isZero() || other.isZero()) {
                    return this.field.zero;
                  }
                  var aCoefficients = this.coefficients;
                  var aLength = aCoefficients.length;
                  var bCoefficients = other.coefficients;
                  var bLength = bCoefficients.length;
                  var product = new Uint8ClampedArray(aLength + bLength - 1);
                  for (var i = 0; i < aLength; i++) {
                    var aCoeff = aCoefficients[i];
                    for (var j = 0; j < bLength; j++) {
                      product[i + j] = GenericGF_1.addOrSubtractGF(product[i + j], this.field.multiply(aCoeff, bCoefficients[j]));
                    }
                  }
                  return new GenericGFPoly2(this.field, product);
                };
                GenericGFPoly2.prototype.multiplyByMonomial = function(degree, coefficient) {
                  if (degree < 0) {
                    throw new Error("Invalid degree less than 0");
                  }
                  if (coefficient === 0) {
                    return this.field.zero;
                  }
                  var size = this.coefficients.length;
                  var product = new Uint8ClampedArray(size + degree);
                  for (var i = 0; i < size; i++) {
                    product[i] = this.field.multiply(this.coefficients[i], coefficient);
                  }
                  return new GenericGFPoly2(this.field, product);
                };
                GenericGFPoly2.prototype.evaluateAt = function(a) {
                  var result = 0;
                  if (a === 0) {
                    return this.getCoefficient(0);
                  }
                  var size = this.coefficients.length;
                  if (a === 1) {
                    this.coefficients.forEach(function(coefficient) {
                      result = GenericGF_1.addOrSubtractGF(result, coefficient);
                    });
                    return result;
                  }
                  result = this.coefficients[0];
                  for (var i = 1; i < size; i++) {
                    result = GenericGF_1.addOrSubtractGF(this.field.multiply(a, result), this.coefficients[i]);
                  }
                  return result;
                };
                return GenericGFPoly2;
              })()
            );
            exports2.default = GenericGFPoly;
          }),
          /* 3 */
          /***/
          (function(module2, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var binarizer_1 = __webpack_require__(4);
            var decoder_1 = __webpack_require__(5);
            var extractor_1 = __webpack_require__(11);
            var locator_1 = __webpack_require__(12);
            function scan(matrix) {
              var locations = locator_1.locate(matrix);
              if (!locations) {
                return null;
              }
              for (var _i = 0, locations_1 = locations; _i < locations_1.length; _i++) {
                var location_1 = locations_1[_i];
                var extracted = extractor_1.extract(matrix, location_1);
                var decoded = decoder_1.decode(extracted.matrix);
                if (decoded) {
                  return {
                    binaryData: decoded.bytes,
                    data: decoded.text,
                    chunks: decoded.chunks,
                    version: decoded.version,
                    location: {
                      topRightCorner: extracted.mappingFunction(location_1.dimension, 0),
                      topLeftCorner: extracted.mappingFunction(0, 0),
                      bottomRightCorner: extracted.mappingFunction(location_1.dimension, location_1.dimension),
                      bottomLeftCorner: extracted.mappingFunction(0, location_1.dimension),
                      topRightFinderPattern: location_1.topRight,
                      topLeftFinderPattern: location_1.topLeft,
                      bottomLeftFinderPattern: location_1.bottomLeft,
                      bottomRightAlignmentPattern: location_1.alignmentPattern
                    }
                  };
                }
              }
              return null;
            }
            var defaultOptions = {
              inversionAttempts: "attemptBoth"
            };
            function jsQR2(data, width, height, providedOptions) {
              if (providedOptions === void 0) {
                providedOptions = {};
              }
              var options = defaultOptions;
              Object.keys(options || {}).forEach(function(opt) {
                options[opt] = providedOptions[opt] || options[opt];
              });
              var shouldInvert = options.inversionAttempts === "attemptBoth" || options.inversionAttempts === "invertFirst";
              var tryInvertedFirst = options.inversionAttempts === "onlyInvert" || options.inversionAttempts === "invertFirst";
              var _a = binarizer_1.binarize(data, width, height, shouldInvert), binarized = _a.binarized, inverted = _a.inverted;
              var result = scan(tryInvertedFirst ? inverted : binarized);
              if (!result && (options.inversionAttempts === "attemptBoth" || options.inversionAttempts === "invertFirst")) {
                result = scan(tryInvertedFirst ? binarized : inverted);
              }
              return result;
            }
            jsQR2.default = jsQR2;
            exports2.default = jsQR2;
          }),
          /* 4 */
          /***/
          (function(module2, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var BitMatrix_1 = __webpack_require__(0);
            var REGION_SIZE = 8;
            var MIN_DYNAMIC_RANGE = 24;
            function numBetween(value, min, max) {
              return value < min ? min : value > max ? max : value;
            }
            var Matrix = (
              /** @class */
              (function() {
                function Matrix2(width, height) {
                  this.width = width;
                  this.data = new Uint8ClampedArray(width * height);
                }
                Matrix2.prototype.get = function(x, y) {
                  return this.data[y * this.width + x];
                };
                Matrix2.prototype.set = function(x, y, value) {
                  this.data[y * this.width + x] = value;
                };
                return Matrix2;
              })()
            );
            function binarize(data, width, height, returnInverted) {
              if (data.length !== width * height * 4) {
                throw new Error("Malformed data passed to binarizer.");
              }
              var greyscalePixels = new Matrix(width, height);
              for (var x = 0; x < width; x++) {
                for (var y = 0; y < height; y++) {
                  var r = data[(y * width + x) * 4 + 0];
                  var g = data[(y * width + x) * 4 + 1];
                  var b = data[(y * width + x) * 4 + 2];
                  greyscalePixels.set(x, y, 0.2126 * r + 0.7152 * g + 0.0722 * b);
                }
              }
              var horizontalRegionCount = Math.ceil(width / REGION_SIZE);
              var verticalRegionCount = Math.ceil(height / REGION_SIZE);
              var blackPoints = new Matrix(horizontalRegionCount, verticalRegionCount);
              for (var verticalRegion = 0; verticalRegion < verticalRegionCount; verticalRegion++) {
                for (var hortizontalRegion = 0; hortizontalRegion < horizontalRegionCount; hortizontalRegion++) {
                  var sum = 0;
                  var min = Infinity;
                  var max = 0;
                  for (var y = 0; y < REGION_SIZE; y++) {
                    for (var x = 0; x < REGION_SIZE; x++) {
                      var pixelLumosity = greyscalePixels.get(hortizontalRegion * REGION_SIZE + x, verticalRegion * REGION_SIZE + y);
                      sum += pixelLumosity;
                      min = Math.min(min, pixelLumosity);
                      max = Math.max(max, pixelLumosity);
                    }
                  }
                  var average = sum / Math.pow(REGION_SIZE, 2);
                  if (max - min <= MIN_DYNAMIC_RANGE) {
                    average = min / 2;
                    if (verticalRegion > 0 && hortizontalRegion > 0) {
                      var averageNeighborBlackPoint = (blackPoints.get(hortizontalRegion, verticalRegion - 1) + 2 * blackPoints.get(hortizontalRegion - 1, verticalRegion) + blackPoints.get(hortizontalRegion - 1, verticalRegion - 1)) / 4;
                      if (min < averageNeighborBlackPoint) {
                        average = averageNeighborBlackPoint;
                      }
                    }
                  }
                  blackPoints.set(hortizontalRegion, verticalRegion, average);
                }
              }
              var binarized = BitMatrix_1.BitMatrix.createEmpty(width, height);
              var inverted = null;
              if (returnInverted) {
                inverted = BitMatrix_1.BitMatrix.createEmpty(width, height);
              }
              for (var verticalRegion = 0; verticalRegion < verticalRegionCount; verticalRegion++) {
                for (var hortizontalRegion = 0; hortizontalRegion < horizontalRegionCount; hortizontalRegion++) {
                  var left = numBetween(hortizontalRegion, 2, horizontalRegionCount - 3);
                  var top_1 = numBetween(verticalRegion, 2, verticalRegionCount - 3);
                  var sum = 0;
                  for (var xRegion = -2; xRegion <= 2; xRegion++) {
                    for (var yRegion = -2; yRegion <= 2; yRegion++) {
                      sum += blackPoints.get(left + xRegion, top_1 + yRegion);
                    }
                  }
                  var threshold = sum / 25;
                  for (var xRegion = 0; xRegion < REGION_SIZE; xRegion++) {
                    for (var yRegion = 0; yRegion < REGION_SIZE; yRegion++) {
                      var x = hortizontalRegion * REGION_SIZE + xRegion;
                      var y = verticalRegion * REGION_SIZE + yRegion;
                      var lum = greyscalePixels.get(x, y);
                      binarized.set(x, y, lum <= threshold);
                      if (returnInverted) {
                        inverted.set(x, y, !(lum <= threshold));
                      }
                    }
                  }
                }
              }
              if (returnInverted) {
                return { binarized, inverted };
              }
              return { binarized };
            }
            exports2.binarize = binarize;
          }),
          /* 5 */
          /***/
          (function(module2, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var BitMatrix_1 = __webpack_require__(0);
            var decodeData_1 = __webpack_require__(6);
            var reedsolomon_1 = __webpack_require__(9);
            var version_1 = __webpack_require__(10);
            function numBitsDiffering(x, y) {
              var z = x ^ y;
              var bitCount = 0;
              while (z) {
                bitCount++;
                z &= z - 1;
              }
              return bitCount;
            }
            function pushBit(bit, byte) {
              return byte << 1 | bit;
            }
            var FORMAT_INFO_TABLE = [
              { bits: 21522, formatInfo: { errorCorrectionLevel: 1, dataMask: 0 } },
              { bits: 20773, formatInfo: { errorCorrectionLevel: 1, dataMask: 1 } },
              { bits: 24188, formatInfo: { errorCorrectionLevel: 1, dataMask: 2 } },
              { bits: 23371, formatInfo: { errorCorrectionLevel: 1, dataMask: 3 } },
              { bits: 17913, formatInfo: { errorCorrectionLevel: 1, dataMask: 4 } },
              { bits: 16590, formatInfo: { errorCorrectionLevel: 1, dataMask: 5 } },
              { bits: 20375, formatInfo: { errorCorrectionLevel: 1, dataMask: 6 } },
              { bits: 19104, formatInfo: { errorCorrectionLevel: 1, dataMask: 7 } },
              { bits: 30660, formatInfo: { errorCorrectionLevel: 0, dataMask: 0 } },
              { bits: 29427, formatInfo: { errorCorrectionLevel: 0, dataMask: 1 } },
              { bits: 32170, formatInfo: { errorCorrectionLevel: 0, dataMask: 2 } },
              { bits: 30877, formatInfo: { errorCorrectionLevel: 0, dataMask: 3 } },
              { bits: 26159, formatInfo: { errorCorrectionLevel: 0, dataMask: 4 } },
              { bits: 25368, formatInfo: { errorCorrectionLevel: 0, dataMask: 5 } },
              { bits: 27713, formatInfo: { errorCorrectionLevel: 0, dataMask: 6 } },
              { bits: 26998, formatInfo: { errorCorrectionLevel: 0, dataMask: 7 } },
              { bits: 5769, formatInfo: { errorCorrectionLevel: 3, dataMask: 0 } },
              { bits: 5054, formatInfo: { errorCorrectionLevel: 3, dataMask: 1 } },
              { bits: 7399, formatInfo: { errorCorrectionLevel: 3, dataMask: 2 } },
              { bits: 6608, formatInfo: { errorCorrectionLevel: 3, dataMask: 3 } },
              { bits: 1890, formatInfo: { errorCorrectionLevel: 3, dataMask: 4 } },
              { bits: 597, formatInfo: { errorCorrectionLevel: 3, dataMask: 5 } },
              { bits: 3340, formatInfo: { errorCorrectionLevel: 3, dataMask: 6 } },
              { bits: 2107, formatInfo: { errorCorrectionLevel: 3, dataMask: 7 } },
              { bits: 13663, formatInfo: { errorCorrectionLevel: 2, dataMask: 0 } },
              { bits: 12392, formatInfo: { errorCorrectionLevel: 2, dataMask: 1 } },
              { bits: 16177, formatInfo: { errorCorrectionLevel: 2, dataMask: 2 } },
              { bits: 14854, formatInfo: { errorCorrectionLevel: 2, dataMask: 3 } },
              { bits: 9396, formatInfo: { errorCorrectionLevel: 2, dataMask: 4 } },
              { bits: 8579, formatInfo: { errorCorrectionLevel: 2, dataMask: 5 } },
              { bits: 11994, formatInfo: { errorCorrectionLevel: 2, dataMask: 6 } },
              { bits: 11245, formatInfo: { errorCorrectionLevel: 2, dataMask: 7 } }
            ];
            var DATA_MASKS = [
              function(p) {
                return (p.y + p.x) % 2 === 0;
              },
              function(p) {
                return p.y % 2 === 0;
              },
              function(p) {
                return p.x % 3 === 0;
              },
              function(p) {
                return (p.y + p.x) % 3 === 0;
              },
              function(p) {
                return (Math.floor(p.y / 2) + Math.floor(p.x / 3)) % 2 === 0;
              },
              function(p) {
                return p.x * p.y % 2 + p.x * p.y % 3 === 0;
              },
              function(p) {
                return (p.y * p.x % 2 + p.y * p.x % 3) % 2 === 0;
              },
              function(p) {
                return ((p.y + p.x) % 2 + p.y * p.x % 3) % 2 === 0;
              }
            ];
            function buildFunctionPatternMask(version) {
              var dimension = 17 + 4 * version.versionNumber;
              var matrix = BitMatrix_1.BitMatrix.createEmpty(dimension, dimension);
              matrix.setRegion(0, 0, 9, 9, true);
              matrix.setRegion(dimension - 8, 0, 8, 9, true);
              matrix.setRegion(0, dimension - 8, 9, 8, true);
              for (var _i = 0, _a = version.alignmentPatternCenters; _i < _a.length; _i++) {
                var x = _a[_i];
                for (var _b = 0, _c = version.alignmentPatternCenters; _b < _c.length; _b++) {
                  var y = _c[_b];
                  if (!(x === 6 && y === 6 || x === 6 && y === dimension - 7 || x === dimension - 7 && y === 6)) {
                    matrix.setRegion(x - 2, y - 2, 5, 5, true);
                  }
                }
              }
              matrix.setRegion(6, 9, 1, dimension - 17, true);
              matrix.setRegion(9, 6, dimension - 17, 1, true);
              if (version.versionNumber > 6) {
                matrix.setRegion(dimension - 11, 0, 3, 6, true);
                matrix.setRegion(0, dimension - 11, 6, 3, true);
              }
              return matrix;
            }
            function readCodewords(matrix, version, formatInfo) {
              var dataMask = DATA_MASKS[formatInfo.dataMask];
              var dimension = matrix.height;
              var functionPatternMask = buildFunctionPatternMask(version);
              var codewords = [];
              var currentByte = 0;
              var bitsRead = 0;
              var readingUp = true;
              for (var columnIndex = dimension - 1; columnIndex > 0; columnIndex -= 2) {
                if (columnIndex === 6) {
                  columnIndex--;
                }
                for (var i = 0; i < dimension; i++) {
                  var y = readingUp ? dimension - 1 - i : i;
                  for (var columnOffset = 0; columnOffset < 2; columnOffset++) {
                    var x = columnIndex - columnOffset;
                    if (!functionPatternMask.get(x, y)) {
                      bitsRead++;
                      var bit = matrix.get(x, y);
                      if (dataMask({ y, x })) {
                        bit = !bit;
                      }
                      currentByte = pushBit(bit, currentByte);
                      if (bitsRead === 8) {
                        codewords.push(currentByte);
                        bitsRead = 0;
                        currentByte = 0;
                      }
                    }
                  }
                }
                readingUp = !readingUp;
              }
              return codewords;
            }
            function readVersion(matrix) {
              var dimension = matrix.height;
              var provisionalVersion = Math.floor((dimension - 17) / 4);
              if (provisionalVersion <= 6) {
                return version_1.VERSIONS[provisionalVersion - 1];
              }
              var topRightVersionBits = 0;
              for (var y = 5; y >= 0; y--) {
                for (var x = dimension - 9; x >= dimension - 11; x--) {
                  topRightVersionBits = pushBit(matrix.get(x, y), topRightVersionBits);
                }
              }
              var bottomLeftVersionBits = 0;
              for (var x = 5; x >= 0; x--) {
                for (var y = dimension - 9; y >= dimension - 11; y--) {
                  bottomLeftVersionBits = pushBit(matrix.get(x, y), bottomLeftVersionBits);
                }
              }
              var bestDifference = Infinity;
              var bestVersion;
              for (var _i = 0, VERSIONS_1 = version_1.VERSIONS; _i < VERSIONS_1.length; _i++) {
                var version = VERSIONS_1[_i];
                if (version.infoBits === topRightVersionBits || version.infoBits === bottomLeftVersionBits) {
                  return version;
                }
                var difference = numBitsDiffering(topRightVersionBits, version.infoBits);
                if (difference < bestDifference) {
                  bestVersion = version;
                  bestDifference = difference;
                }
                difference = numBitsDiffering(bottomLeftVersionBits, version.infoBits);
                if (difference < bestDifference) {
                  bestVersion = version;
                  bestDifference = difference;
                }
              }
              if (bestDifference <= 3) {
                return bestVersion;
              }
            }
            function readFormatInformation(matrix) {
              var topLeftFormatInfoBits = 0;
              for (var x = 0; x <= 8; x++) {
                if (x !== 6) {
                  topLeftFormatInfoBits = pushBit(matrix.get(x, 8), topLeftFormatInfoBits);
                }
              }
              for (var y = 7; y >= 0; y--) {
                if (y !== 6) {
                  topLeftFormatInfoBits = pushBit(matrix.get(8, y), topLeftFormatInfoBits);
                }
              }
              var dimension = matrix.height;
              var topRightBottomRightFormatInfoBits = 0;
              for (var y = dimension - 1; y >= dimension - 7; y--) {
                topRightBottomRightFormatInfoBits = pushBit(matrix.get(8, y), topRightBottomRightFormatInfoBits);
              }
              for (var x = dimension - 8; x < dimension; x++) {
                topRightBottomRightFormatInfoBits = pushBit(matrix.get(x, 8), topRightBottomRightFormatInfoBits);
              }
              var bestDifference = Infinity;
              var bestFormatInfo = null;
              for (var _i = 0, FORMAT_INFO_TABLE_1 = FORMAT_INFO_TABLE; _i < FORMAT_INFO_TABLE_1.length; _i++) {
                var _a = FORMAT_INFO_TABLE_1[_i], bits = _a.bits, formatInfo = _a.formatInfo;
                if (bits === topLeftFormatInfoBits || bits === topRightBottomRightFormatInfoBits) {
                  return formatInfo;
                }
                var difference = numBitsDiffering(topLeftFormatInfoBits, bits);
                if (difference < bestDifference) {
                  bestFormatInfo = formatInfo;
                  bestDifference = difference;
                }
                if (topLeftFormatInfoBits !== topRightBottomRightFormatInfoBits) {
                  difference = numBitsDiffering(topRightBottomRightFormatInfoBits, bits);
                  if (difference < bestDifference) {
                    bestFormatInfo = formatInfo;
                    bestDifference = difference;
                  }
                }
              }
              if (bestDifference <= 3) {
                return bestFormatInfo;
              }
              return null;
            }
            function getDataBlocks(codewords, version, ecLevel) {
              var ecInfo = version.errorCorrectionLevels[ecLevel];
              var dataBlocks = [];
              var totalCodewords = 0;
              ecInfo.ecBlocks.forEach(function(block) {
                for (var i2 = 0; i2 < block.numBlocks; i2++) {
                  dataBlocks.push({ numDataCodewords: block.dataCodewordsPerBlock, codewords: [] });
                  totalCodewords += block.dataCodewordsPerBlock + ecInfo.ecCodewordsPerBlock;
                }
              });
              if (codewords.length < totalCodewords) {
                return null;
              }
              codewords = codewords.slice(0, totalCodewords);
              var shortBlockSize = ecInfo.ecBlocks[0].dataCodewordsPerBlock;
              for (var i = 0; i < shortBlockSize; i++) {
                for (var _i = 0, dataBlocks_1 = dataBlocks; _i < dataBlocks_1.length; _i++) {
                  var dataBlock = dataBlocks_1[_i];
                  dataBlock.codewords.push(codewords.shift());
                }
              }
              if (ecInfo.ecBlocks.length > 1) {
                var smallBlockCount = ecInfo.ecBlocks[0].numBlocks;
                var largeBlockCount = ecInfo.ecBlocks[1].numBlocks;
                for (var i = 0; i < largeBlockCount; i++) {
                  dataBlocks[smallBlockCount + i].codewords.push(codewords.shift());
                }
              }
              while (codewords.length > 0) {
                for (var _a = 0, dataBlocks_2 = dataBlocks; _a < dataBlocks_2.length; _a++) {
                  var dataBlock = dataBlocks_2[_a];
                  dataBlock.codewords.push(codewords.shift());
                }
              }
              return dataBlocks;
            }
            function decodeMatrix(matrix) {
              var version = readVersion(matrix);
              if (!version) {
                return null;
              }
              var formatInfo = readFormatInformation(matrix);
              if (!formatInfo) {
                return null;
              }
              var codewords = readCodewords(matrix, version, formatInfo);
              var dataBlocks = getDataBlocks(codewords, version, formatInfo.errorCorrectionLevel);
              if (!dataBlocks) {
                return null;
              }
              var totalBytes = dataBlocks.reduce(function(a, b) {
                return a + b.numDataCodewords;
              }, 0);
              var resultBytes = new Uint8ClampedArray(totalBytes);
              var resultIndex = 0;
              for (var _i = 0, dataBlocks_3 = dataBlocks; _i < dataBlocks_3.length; _i++) {
                var dataBlock = dataBlocks_3[_i];
                var correctedBytes = reedsolomon_1.decode(dataBlock.codewords, dataBlock.codewords.length - dataBlock.numDataCodewords);
                if (!correctedBytes) {
                  return null;
                }
                for (var i = 0; i < dataBlock.numDataCodewords; i++) {
                  resultBytes[resultIndex++] = correctedBytes[i];
                }
              }
              try {
                return decodeData_1.decode(resultBytes, version.versionNumber);
              } catch (_a) {
                return null;
              }
            }
            function decode(matrix) {
              if (matrix == null) {
                return null;
              }
              var result = decodeMatrix(matrix);
              if (result) {
                return result;
              }
              for (var x = 0; x < matrix.width; x++) {
                for (var y = x + 1; y < matrix.height; y++) {
                  if (matrix.get(x, y) !== matrix.get(y, x)) {
                    matrix.set(x, y, !matrix.get(x, y));
                    matrix.set(y, x, !matrix.get(y, x));
                  }
                }
              }
              return decodeMatrix(matrix);
            }
            exports2.decode = decode;
          }),
          /* 6 */
          /***/
          (function(module2, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var BitStream_1 = __webpack_require__(7);
            var shiftJISTable_1 = __webpack_require__(8);
            var Mode;
            (function(Mode2) {
              Mode2["Numeric"] = "numeric";
              Mode2["Alphanumeric"] = "alphanumeric";
              Mode2["Byte"] = "byte";
              Mode2["Kanji"] = "kanji";
              Mode2["ECI"] = "eci";
            })(Mode = exports2.Mode || (exports2.Mode = {}));
            var ModeByte;
            (function(ModeByte2) {
              ModeByte2[ModeByte2["Terminator"] = 0] = "Terminator";
              ModeByte2[ModeByte2["Numeric"] = 1] = "Numeric";
              ModeByte2[ModeByte2["Alphanumeric"] = 2] = "Alphanumeric";
              ModeByte2[ModeByte2["Byte"] = 4] = "Byte";
              ModeByte2[ModeByte2["Kanji"] = 8] = "Kanji";
              ModeByte2[ModeByte2["ECI"] = 7] = "ECI";
            })(ModeByte || (ModeByte = {}));
            function decodeNumeric(stream, size) {
              var bytes = [];
              var text = "";
              var characterCountSize = [10, 12, 14][size];
              var length = stream.readBits(characterCountSize);
              while (length >= 3) {
                var num = stream.readBits(10);
                if (num >= 1e3) {
                  throw new Error("Invalid numeric value above 999");
                }
                var a = Math.floor(num / 100);
                var b = Math.floor(num / 10) % 10;
                var c = num % 10;
                bytes.push(48 + a, 48 + b, 48 + c);
                text += a.toString() + b.toString() + c.toString();
                length -= 3;
              }
              if (length === 2) {
                var num = stream.readBits(7);
                if (num >= 100) {
                  throw new Error("Invalid numeric value above 99");
                }
                var a = Math.floor(num / 10);
                var b = num % 10;
                bytes.push(48 + a, 48 + b);
                text += a.toString() + b.toString();
              } else if (length === 1) {
                var num = stream.readBits(4);
                if (num >= 10) {
                  throw new Error("Invalid numeric value above 9");
                }
                bytes.push(48 + num);
                text += num.toString();
              }
              return { bytes, text };
            }
            var AlphanumericCharacterCodes = [
              "0",
              "1",
              "2",
              "3",
              "4",
              "5",
              "6",
              "7",
              "8",
              "9",
              "A",
              "B",
              "C",
              "D",
              "E",
              "F",
              "G",
              "H",
              "I",
              "J",
              "K",
              "L",
              "M",
              "N",
              "O",
              "P",
              "Q",
              "R",
              "S",
              "T",
              "U",
              "V",
              "W",
              "X",
              "Y",
              "Z",
              " ",
              "$",
              "%",
              "*",
              "+",
              "-",
              ".",
              "/",
              ":"
            ];
            function decodeAlphanumeric(stream, size) {
              var bytes = [];
              var text = "";
              var characterCountSize = [9, 11, 13][size];
              var length = stream.readBits(characterCountSize);
              while (length >= 2) {
                var v = stream.readBits(11);
                var a = Math.floor(v / 45);
                var b = v % 45;
                bytes.push(AlphanumericCharacterCodes[a].charCodeAt(0), AlphanumericCharacterCodes[b].charCodeAt(0));
                text += AlphanumericCharacterCodes[a] + AlphanumericCharacterCodes[b];
                length -= 2;
              }
              if (length === 1) {
                var a = stream.readBits(6);
                bytes.push(AlphanumericCharacterCodes[a].charCodeAt(0));
                text += AlphanumericCharacterCodes[a];
              }
              return { bytes, text };
            }
            function decodeByte(stream, size) {
              var bytes = [];
              var text = "";
              var characterCountSize = [8, 16, 16][size];
              var length = stream.readBits(characterCountSize);
              for (var i = 0; i < length; i++) {
                var b = stream.readBits(8);
                bytes.push(b);
              }
              try {
                text += decodeURIComponent(bytes.map(function(b2) {
                  return "%" + ("0" + b2.toString(16)).substr(-2);
                }).join(""));
              } catch (_a) {
              }
              return { bytes, text };
            }
            function decodeKanji(stream, size) {
              var bytes = [];
              var text = "";
              var characterCountSize = [8, 10, 12][size];
              var length = stream.readBits(characterCountSize);
              for (var i = 0; i < length; i++) {
                var k = stream.readBits(13);
                var c = Math.floor(k / 192) << 8 | k % 192;
                if (c < 7936) {
                  c += 33088;
                } else {
                  c += 49472;
                }
                bytes.push(c >> 8, c & 255);
                text += String.fromCharCode(shiftJISTable_1.shiftJISTable[c]);
              }
              return { bytes, text };
            }
            function decode(data, version) {
              var _a, _b, _c, _d;
              var stream = new BitStream_1.BitStream(data);
              var size = version <= 9 ? 0 : version <= 26 ? 1 : 2;
              var result = {
                text: "",
                bytes: [],
                chunks: [],
                version
              };
              while (stream.available() >= 4) {
                var mode = stream.readBits(4);
                if (mode === ModeByte.Terminator) {
                  return result;
                } else if (mode === ModeByte.ECI) {
                  if (stream.readBits(1) === 0) {
                    result.chunks.push({
                      type: Mode.ECI,
                      assignmentNumber: stream.readBits(7)
                    });
                  } else if (stream.readBits(1) === 0) {
                    result.chunks.push({
                      type: Mode.ECI,
                      assignmentNumber: stream.readBits(14)
                    });
                  } else if (stream.readBits(1) === 0) {
                    result.chunks.push({
                      type: Mode.ECI,
                      assignmentNumber: stream.readBits(21)
                    });
                  } else {
                    result.chunks.push({
                      type: Mode.ECI,
                      assignmentNumber: -1
                    });
                  }
                } else if (mode === ModeByte.Numeric) {
                  var numericResult = decodeNumeric(stream, size);
                  result.text += numericResult.text;
                  (_a = result.bytes).push.apply(_a, numericResult.bytes);
                  result.chunks.push({
                    type: Mode.Numeric,
                    text: numericResult.text
                  });
                } else if (mode === ModeByte.Alphanumeric) {
                  var alphanumericResult = decodeAlphanumeric(stream, size);
                  result.text += alphanumericResult.text;
                  (_b = result.bytes).push.apply(_b, alphanumericResult.bytes);
                  result.chunks.push({
                    type: Mode.Alphanumeric,
                    text: alphanumericResult.text
                  });
                } else if (mode === ModeByte.Byte) {
                  var byteResult = decodeByte(stream, size);
                  result.text += byteResult.text;
                  (_c = result.bytes).push.apply(_c, byteResult.bytes);
                  result.chunks.push({
                    type: Mode.Byte,
                    bytes: byteResult.bytes,
                    text: byteResult.text
                  });
                } else if (mode === ModeByte.Kanji) {
                  var kanjiResult = decodeKanji(stream, size);
                  result.text += kanjiResult.text;
                  (_d = result.bytes).push.apply(_d, kanjiResult.bytes);
                  result.chunks.push({
                    type: Mode.Kanji,
                    bytes: kanjiResult.bytes,
                    text: kanjiResult.text
                  });
                }
              }
              if (stream.available() === 0 || stream.readBits(stream.available()) === 0) {
                return result;
              }
            }
            exports2.decode = decode;
          }),
          /* 7 */
          /***/
          (function(module2, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var BitStream = (
              /** @class */
              (function() {
                function BitStream2(bytes) {
                  this.byteOffset = 0;
                  this.bitOffset = 0;
                  this.bytes = bytes;
                }
                BitStream2.prototype.readBits = function(numBits) {
                  if (numBits < 1 || numBits > 32 || numBits > this.available()) {
                    throw new Error("Cannot read " + numBits.toString() + " bits");
                  }
                  var result = 0;
                  if (this.bitOffset > 0) {
                    var bitsLeft = 8 - this.bitOffset;
                    var toRead = numBits < bitsLeft ? numBits : bitsLeft;
                    var bitsToNotRead = bitsLeft - toRead;
                    var mask = 255 >> 8 - toRead << bitsToNotRead;
                    result = (this.bytes[this.byteOffset] & mask) >> bitsToNotRead;
                    numBits -= toRead;
                    this.bitOffset += toRead;
                    if (this.bitOffset === 8) {
                      this.bitOffset = 0;
                      this.byteOffset++;
                    }
                  }
                  if (numBits > 0) {
                    while (numBits >= 8) {
                      result = result << 8 | this.bytes[this.byteOffset] & 255;
                      this.byteOffset++;
                      numBits -= 8;
                    }
                    if (numBits > 0) {
                      var bitsToNotRead = 8 - numBits;
                      var mask = 255 >> bitsToNotRead << bitsToNotRead;
                      result = result << numBits | (this.bytes[this.byteOffset] & mask) >> bitsToNotRead;
                      this.bitOffset += numBits;
                    }
                  }
                  return result;
                };
                BitStream2.prototype.available = function() {
                  return 8 * (this.bytes.length - this.byteOffset) - this.bitOffset;
                };
                return BitStream2;
              })()
            );
            exports2.BitStream = BitStream;
          }),
          /* 8 */
          /***/
          (function(module2, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            exports2.shiftJISTable = {
              32: 32,
              33: 33,
              34: 34,
              35: 35,
              36: 36,
              37: 37,
              38: 38,
              39: 39,
              40: 40,
              41: 41,
              42: 42,
              43: 43,
              44: 44,
              45: 45,
              46: 46,
              47: 47,
              48: 48,
              49: 49,
              50: 50,
              51: 51,
              52: 52,
              53: 53,
              54: 54,
              55: 55,
              56: 56,
              57: 57,
              58: 58,
              59: 59,
              60: 60,
              61: 61,
              62: 62,
              63: 63,
              64: 64,
              65: 65,
              66: 66,
              67: 67,
              68: 68,
              69: 69,
              70: 70,
              71: 71,
              72: 72,
              73: 73,
              74: 74,
              75: 75,
              76: 76,
              77: 77,
              78: 78,
              79: 79,
              80: 80,
              81: 81,
              82: 82,
              83: 83,
              84: 84,
              85: 85,
              86: 86,
              87: 87,
              88: 88,
              89: 89,
              90: 90,
              91: 91,
              92: 165,
              93: 93,
              94: 94,
              95: 95,
              96: 96,
              97: 97,
              98: 98,
              99: 99,
              100: 100,
              101: 101,
              102: 102,
              103: 103,
              104: 104,
              105: 105,
              106: 106,
              107: 107,
              108: 108,
              109: 109,
              110: 110,
              111: 111,
              112: 112,
              113: 113,
              114: 114,
              115: 115,
              116: 116,
              117: 117,
              118: 118,
              119: 119,
              120: 120,
              121: 121,
              122: 122,
              123: 123,
              124: 124,
              125: 125,
              126: 8254,
              33088: 12288,
              33089: 12289,
              33090: 12290,
              33091: 65292,
              33092: 65294,
              33093: 12539,
              33094: 65306,
              33095: 65307,
              33096: 65311,
              33097: 65281,
              33098: 12443,
              33099: 12444,
              33100: 180,
              33101: 65344,
              33102: 168,
              33103: 65342,
              33104: 65507,
              33105: 65343,
              33106: 12541,
              33107: 12542,
              33108: 12445,
              33109: 12446,
              33110: 12291,
              33111: 20189,
              33112: 12293,
              33113: 12294,
              33114: 12295,
              33115: 12540,
              33116: 8213,
              33117: 8208,
              33118: 65295,
              33119: 92,
              33120: 12316,
              33121: 8214,
              33122: 65372,
              33123: 8230,
              33124: 8229,
              33125: 8216,
              33126: 8217,
              33127: 8220,
              33128: 8221,
              33129: 65288,
              33130: 65289,
              33131: 12308,
              33132: 12309,
              33133: 65339,
              33134: 65341,
              33135: 65371,
              33136: 65373,
              33137: 12296,
              33138: 12297,
              33139: 12298,
              33140: 12299,
              33141: 12300,
              33142: 12301,
              33143: 12302,
              33144: 12303,
              33145: 12304,
              33146: 12305,
              33147: 65291,
              33148: 8722,
              33149: 177,
              33150: 215,
              33152: 247,
              33153: 65309,
              33154: 8800,
              33155: 65308,
              33156: 65310,
              33157: 8806,
              33158: 8807,
              33159: 8734,
              33160: 8756,
              33161: 9794,
              33162: 9792,
              33163: 176,
              33164: 8242,
              33165: 8243,
              33166: 8451,
              33167: 65509,
              33168: 65284,
              33169: 162,
              33170: 163,
              33171: 65285,
              33172: 65283,
              33173: 65286,
              33174: 65290,
              33175: 65312,
              33176: 167,
              33177: 9734,
              33178: 9733,
              33179: 9675,
              33180: 9679,
              33181: 9678,
              33182: 9671,
              33183: 9670,
              33184: 9633,
              33185: 9632,
              33186: 9651,
              33187: 9650,
              33188: 9661,
              33189: 9660,
              33190: 8251,
              33191: 12306,
              33192: 8594,
              33193: 8592,
              33194: 8593,
              33195: 8595,
              33196: 12307,
              33208: 8712,
              33209: 8715,
              33210: 8838,
              33211: 8839,
              33212: 8834,
              33213: 8835,
              33214: 8746,
              33215: 8745,
              33224: 8743,
              33225: 8744,
              33226: 172,
              33227: 8658,
              33228: 8660,
              33229: 8704,
              33230: 8707,
              33242: 8736,
              33243: 8869,
              33244: 8978,
              33245: 8706,
              33246: 8711,
              33247: 8801,
              33248: 8786,
              33249: 8810,
              33250: 8811,
              33251: 8730,
              33252: 8765,
              33253: 8733,
              33254: 8757,
              33255: 8747,
              33256: 8748,
              33264: 8491,
              33265: 8240,
              33266: 9839,
              33267: 9837,
              33268: 9834,
              33269: 8224,
              33270: 8225,
              33271: 182,
              33276: 9711,
              33359: 65296,
              33360: 65297,
              33361: 65298,
              33362: 65299,
              33363: 65300,
              33364: 65301,
              33365: 65302,
              33366: 65303,
              33367: 65304,
              33368: 65305,
              33376: 65313,
              33377: 65314,
              33378: 65315,
              33379: 65316,
              33380: 65317,
              33381: 65318,
              33382: 65319,
              33383: 65320,
              33384: 65321,
              33385: 65322,
              33386: 65323,
              33387: 65324,
              33388: 65325,
              33389: 65326,
              33390: 65327,
              33391: 65328,
              33392: 65329,
              33393: 65330,
              33394: 65331,
              33395: 65332,
              33396: 65333,
              33397: 65334,
              33398: 65335,
              33399: 65336,
              33400: 65337,
              33401: 65338,
              33409: 65345,
              33410: 65346,
              33411: 65347,
              33412: 65348,
              33413: 65349,
              33414: 65350,
              33415: 65351,
              33416: 65352,
              33417: 65353,
              33418: 65354,
              33419: 65355,
              33420: 65356,
              33421: 65357,
              33422: 65358,
              33423: 65359,
              33424: 65360,
              33425: 65361,
              33426: 65362,
              33427: 65363,
              33428: 65364,
              33429: 65365,
              33430: 65366,
              33431: 65367,
              33432: 65368,
              33433: 65369,
              33434: 65370,
              33439: 12353,
              33440: 12354,
              33441: 12355,
              33442: 12356,
              33443: 12357,
              33444: 12358,
              33445: 12359,
              33446: 12360,
              33447: 12361,
              33448: 12362,
              33449: 12363,
              33450: 12364,
              33451: 12365,
              33452: 12366,
              33453: 12367,
              33454: 12368,
              33455: 12369,
              33456: 12370,
              33457: 12371,
              33458: 12372,
              33459: 12373,
              33460: 12374,
              33461: 12375,
              33462: 12376,
              33463: 12377,
              33464: 12378,
              33465: 12379,
              33466: 12380,
              33467: 12381,
              33468: 12382,
              33469: 12383,
              33470: 12384,
              33471: 12385,
              33472: 12386,
              33473: 12387,
              33474: 12388,
              33475: 12389,
              33476: 12390,
              33477: 12391,
              33478: 12392,
              33479: 12393,
              33480: 12394,
              33481: 12395,
              33482: 12396,
              33483: 12397,
              33484: 12398,
              33485: 12399,
              33486: 12400,
              33487: 12401,
              33488: 12402,
              33489: 12403,
              33490: 12404,
              33491: 12405,
              33492: 12406,
              33493: 12407,
              33494: 12408,
              33495: 12409,
              33496: 12410,
              33497: 12411,
              33498: 12412,
              33499: 12413,
              33500: 12414,
              33501: 12415,
              33502: 12416,
              33503: 12417,
              33504: 12418,
              33505: 12419,
              33506: 12420,
              33507: 12421,
              33508: 12422,
              33509: 12423,
              33510: 12424,
              33511: 12425,
              33512: 12426,
              33513: 12427,
              33514: 12428,
              33515: 12429,
              33516: 12430,
              33517: 12431,
              33518: 12432,
              33519: 12433,
              33520: 12434,
              33521: 12435,
              33600: 12449,
              33601: 12450,
              33602: 12451,
              33603: 12452,
              33604: 12453,
              33605: 12454,
              33606: 12455,
              33607: 12456,
              33608: 12457,
              33609: 12458,
              33610: 12459,
              33611: 12460,
              33612: 12461,
              33613: 12462,
              33614: 12463,
              33615: 12464,
              33616: 12465,
              33617: 12466,
              33618: 12467,
              33619: 12468,
              33620: 12469,
              33621: 12470,
              33622: 12471,
              33623: 12472,
              33624: 12473,
              33625: 12474,
              33626: 12475,
              33627: 12476,
              33628: 12477,
              33629: 12478,
              33630: 12479,
              33631: 12480,
              33632: 12481,
              33633: 12482,
              33634: 12483,
              33635: 12484,
              33636: 12485,
              33637: 12486,
              33638: 12487,
              33639: 12488,
              33640: 12489,
              33641: 12490,
              33642: 12491,
              33643: 12492,
              33644: 12493,
              33645: 12494,
              33646: 12495,
              33647: 12496,
              33648: 12497,
              33649: 12498,
              33650: 12499,
              33651: 12500,
              33652: 12501,
              33653: 12502,
              33654: 12503,
              33655: 12504,
              33656: 12505,
              33657: 12506,
              33658: 12507,
              33659: 12508,
              33660: 12509,
              33661: 12510,
              33662: 12511,
              33664: 12512,
              33665: 12513,
              33666: 12514,
              33667: 12515,
              33668: 12516,
              33669: 12517,
              33670: 12518,
              33671: 12519,
              33672: 12520,
              33673: 12521,
              33674: 12522,
              33675: 12523,
              33676: 12524,
              33677: 12525,
              33678: 12526,
              33679: 12527,
              33680: 12528,
              33681: 12529,
              33682: 12530,
              33683: 12531,
              33684: 12532,
              33685: 12533,
              33686: 12534,
              33695: 913,
              33696: 914,
              33697: 915,
              33698: 916,
              33699: 917,
              33700: 918,
              33701: 919,
              33702: 920,
              33703: 921,
              33704: 922,
              33705: 923,
              33706: 924,
              33707: 925,
              33708: 926,
              33709: 927,
              33710: 928,
              33711: 929,
              33712: 931,
              33713: 932,
              33714: 933,
              33715: 934,
              33716: 935,
              33717: 936,
              33718: 937,
              33727: 945,
              33728: 946,
              33729: 947,
              33730: 948,
              33731: 949,
              33732: 950,
              33733: 951,
              33734: 952,
              33735: 953,
              33736: 954,
              33737: 955,
              33738: 956,
              33739: 957,
              33740: 958,
              33741: 959,
              33742: 960,
              33743: 961,
              33744: 963,
              33745: 964,
              33746: 965,
              33747: 966,
              33748: 967,
              33749: 968,
              33750: 969,
              33856: 1040,
              33857: 1041,
              33858: 1042,
              33859: 1043,
              33860: 1044,
              33861: 1045,
              33862: 1025,
              33863: 1046,
              33864: 1047,
              33865: 1048,
              33866: 1049,
              33867: 1050,
              33868: 1051,
              33869: 1052,
              33870: 1053,
              33871: 1054,
              33872: 1055,
              33873: 1056,
              33874: 1057,
              33875: 1058,
              33876: 1059,
              33877: 1060,
              33878: 1061,
              33879: 1062,
              33880: 1063,
              33881: 1064,
              33882: 1065,
              33883: 1066,
              33884: 1067,
              33885: 1068,
              33886: 1069,
              33887: 1070,
              33888: 1071,
              33904: 1072,
              33905: 1073,
              33906: 1074,
              33907: 1075,
              33908: 1076,
              33909: 1077,
              33910: 1105,
              33911: 1078,
              33912: 1079,
              33913: 1080,
              33914: 1081,
              33915: 1082,
              33916: 1083,
              33917: 1084,
              33918: 1085,
              33920: 1086,
              33921: 1087,
              33922: 1088,
              33923: 1089,
              33924: 1090,
              33925: 1091,
              33926: 1092,
              33927: 1093,
              33928: 1094,
              33929: 1095,
              33930: 1096,
              33931: 1097,
              33932: 1098,
              33933: 1099,
              33934: 1100,
              33935: 1101,
              33936: 1102,
              33937: 1103,
              33951: 9472,
              33952: 9474,
              33953: 9484,
              33954: 9488,
              33955: 9496,
              33956: 9492,
              33957: 9500,
              33958: 9516,
              33959: 9508,
              33960: 9524,
              33961: 9532,
              33962: 9473,
              33963: 9475,
              33964: 9487,
              33965: 9491,
              33966: 9499,
              33967: 9495,
              33968: 9507,
              33969: 9523,
              33970: 9515,
              33971: 9531,
              33972: 9547,
              33973: 9504,
              33974: 9519,
              33975: 9512,
              33976: 9527,
              33977: 9535,
              33978: 9501,
              33979: 9520,
              33980: 9509,
              33981: 9528,
              33982: 9538,
              34975: 20124,
              34976: 21782,
              34977: 23043,
              34978: 38463,
              34979: 21696,
              34980: 24859,
              34981: 25384,
              34982: 23030,
              34983: 36898,
              34984: 33909,
              34985: 33564,
              34986: 31312,
              34987: 24746,
              34988: 25569,
              34989: 28197,
              34990: 26093,
              34991: 33894,
              34992: 33446,
              34993: 39925,
              34994: 26771,
              34995: 22311,
              34996: 26017,
              34997: 25201,
              34998: 23451,
              34999: 22992,
              35e3: 34427,
              35001: 39156,
              35002: 32098,
              35003: 32190,
              35004: 39822,
              35005: 25110,
              35006: 31903,
              35007: 34999,
              35008: 23433,
              35009: 24245,
              35010: 25353,
              35011: 26263,
              35012: 26696,
              35013: 38343,
              35014: 38797,
              35015: 26447,
              35016: 20197,
              35017: 20234,
              35018: 20301,
              35019: 20381,
              35020: 20553,
              35021: 22258,
              35022: 22839,
              35023: 22996,
              35024: 23041,
              35025: 23561,
              35026: 24799,
              35027: 24847,
              35028: 24944,
              35029: 26131,
              35030: 26885,
              35031: 28858,
              35032: 30031,
              35033: 30064,
              35034: 31227,
              35035: 32173,
              35036: 32239,
              35037: 32963,
              35038: 33806,
              35039: 34915,
              35040: 35586,
              35041: 36949,
              35042: 36986,
              35043: 21307,
              35044: 20117,
              35045: 20133,
              35046: 22495,
              35047: 32946,
              35048: 37057,
              35049: 30959,
              35050: 19968,
              35051: 22769,
              35052: 28322,
              35053: 36920,
              35054: 31282,
              35055: 33576,
              35056: 33419,
              35057: 39983,
              35058: 20801,
              35059: 21360,
              35060: 21693,
              35061: 21729,
              35062: 22240,
              35063: 23035,
              35064: 24341,
              35065: 39154,
              35066: 28139,
              35067: 32996,
              35068: 34093,
              35136: 38498,
              35137: 38512,
              35138: 38560,
              35139: 38907,
              35140: 21515,
              35141: 21491,
              35142: 23431,
              35143: 28879,
              35144: 32701,
              35145: 36802,
              35146: 38632,
              35147: 21359,
              35148: 40284,
              35149: 31418,
              35150: 19985,
              35151: 30867,
              35152: 33276,
              35153: 28198,
              35154: 22040,
              35155: 21764,
              35156: 27421,
              35157: 34074,
              35158: 39995,
              35159: 23013,
              35160: 21417,
              35161: 28006,
              35162: 29916,
              35163: 38287,
              35164: 22082,
              35165: 20113,
              35166: 36939,
              35167: 38642,
              35168: 33615,
              35169: 39180,
              35170: 21473,
              35171: 21942,
              35172: 23344,
              35173: 24433,
              35174: 26144,
              35175: 26355,
              35176: 26628,
              35177: 27704,
              35178: 27891,
              35179: 27945,
              35180: 29787,
              35181: 30408,
              35182: 31310,
              35183: 38964,
              35184: 33521,
              35185: 34907,
              35186: 35424,
              35187: 37613,
              35188: 28082,
              35189: 30123,
              35190: 30410,
              35191: 39365,
              35192: 24742,
              35193: 35585,
              35194: 36234,
              35195: 38322,
              35196: 27022,
              35197: 21421,
              35198: 20870,
              35200: 22290,
              35201: 22576,
              35202: 22852,
              35203: 23476,
              35204: 24310,
              35205: 24616,
              35206: 25513,
              35207: 25588,
              35208: 27839,
              35209: 28436,
              35210: 28814,
              35211: 28948,
              35212: 29017,
              35213: 29141,
              35214: 29503,
              35215: 32257,
              35216: 33398,
              35217: 33489,
              35218: 34199,
              35219: 36960,
              35220: 37467,
              35221: 40219,
              35222: 22633,
              35223: 26044,
              35224: 27738,
              35225: 29989,
              35226: 20985,
              35227: 22830,
              35228: 22885,
              35229: 24448,
              35230: 24540,
              35231: 25276,
              35232: 26106,
              35233: 27178,
              35234: 27431,
              35235: 27572,
              35236: 29579,
              35237: 32705,
              35238: 35158,
              35239: 40236,
              35240: 40206,
              35241: 40644,
              35242: 23713,
              35243: 27798,
              35244: 33659,
              35245: 20740,
              35246: 23627,
              35247: 25014,
              35248: 33222,
              35249: 26742,
              35250: 29281,
              35251: 20057,
              35252: 20474,
              35253: 21368,
              35254: 24681,
              35255: 28201,
              35256: 31311,
              35257: 38899,
              35258: 19979,
              35259: 21270,
              35260: 20206,
              35261: 20309,
              35262: 20285,
              35263: 20385,
              35264: 20339,
              35265: 21152,
              35266: 21487,
              35267: 22025,
              35268: 22799,
              35269: 23233,
              35270: 23478,
              35271: 23521,
              35272: 31185,
              35273: 26247,
              35274: 26524,
              35275: 26550,
              35276: 27468,
              35277: 27827,
              35278: 28779,
              35279: 29634,
              35280: 31117,
              35281: 31166,
              35282: 31292,
              35283: 31623,
              35284: 33457,
              35285: 33499,
              35286: 33540,
              35287: 33655,
              35288: 33775,
              35289: 33747,
              35290: 34662,
              35291: 35506,
              35292: 22057,
              35293: 36008,
              35294: 36838,
              35295: 36942,
              35296: 38686,
              35297: 34442,
              35298: 20420,
              35299: 23784,
              35300: 25105,
              35301: 29273,
              35302: 30011,
              35303: 33253,
              35304: 33469,
              35305: 34558,
              35306: 36032,
              35307: 38597,
              35308: 39187,
              35309: 39381,
              35310: 20171,
              35311: 20250,
              35312: 35299,
              35313: 22238,
              35314: 22602,
              35315: 22730,
              35316: 24315,
              35317: 24555,
              35318: 24618,
              35319: 24724,
              35320: 24674,
              35321: 25040,
              35322: 25106,
              35323: 25296,
              35324: 25913,
              35392: 39745,
              35393: 26214,
              35394: 26800,
              35395: 28023,
              35396: 28784,
              35397: 30028,
              35398: 30342,
              35399: 32117,
              35400: 33445,
              35401: 34809,
              35402: 38283,
              35403: 38542,
              35404: 35997,
              35405: 20977,
              35406: 21182,
              35407: 22806,
              35408: 21683,
              35409: 23475,
              35410: 23830,
              35411: 24936,
              35412: 27010,
              35413: 28079,
              35414: 30861,
              35415: 33995,
              35416: 34903,
              35417: 35442,
              35418: 37799,
              35419: 39608,
              35420: 28012,
              35421: 39336,
              35422: 34521,
              35423: 22435,
              35424: 26623,
              35425: 34510,
              35426: 37390,
              35427: 21123,
              35428: 22151,
              35429: 21508,
              35430: 24275,
              35431: 25313,
              35432: 25785,
              35433: 26684,
              35434: 26680,
              35435: 27579,
              35436: 29554,
              35437: 30906,
              35438: 31339,
              35439: 35226,
              35440: 35282,
              35441: 36203,
              35442: 36611,
              35443: 37101,
              35444: 38307,
              35445: 38548,
              35446: 38761,
              35447: 23398,
              35448: 23731,
              35449: 27005,
              35450: 38989,
              35451: 38990,
              35452: 25499,
              35453: 31520,
              35454: 27179,
              35456: 27263,
              35457: 26806,
              35458: 39949,
              35459: 28511,
              35460: 21106,
              35461: 21917,
              35462: 24688,
              35463: 25324,
              35464: 27963,
              35465: 28167,
              35466: 28369,
              35467: 33883,
              35468: 35088,
              35469: 36676,
              35470: 19988,
              35471: 39993,
              35472: 21494,
              35473: 26907,
              35474: 27194,
              35475: 38788,
              35476: 26666,
              35477: 20828,
              35478: 31427,
              35479: 33970,
              35480: 37340,
              35481: 37772,
              35482: 22107,
              35483: 40232,
              35484: 26658,
              35485: 33541,
              35486: 33841,
              35487: 31909,
              35488: 21e3,
              35489: 33477,
              35490: 29926,
              35491: 20094,
              35492: 20355,
              35493: 20896,
              35494: 23506,
              35495: 21002,
              35496: 21208,
              35497: 21223,
              35498: 24059,
              35499: 21914,
              35500: 22570,
              35501: 23014,
              35502: 23436,
              35503: 23448,
              35504: 23515,
              35505: 24178,
              35506: 24185,
              35507: 24739,
              35508: 24863,
              35509: 24931,
              35510: 25022,
              35511: 25563,
              35512: 25954,
              35513: 26577,
              35514: 26707,
              35515: 26874,
              35516: 27454,
              35517: 27475,
              35518: 27735,
              35519: 28450,
              35520: 28567,
              35521: 28485,
              35522: 29872,
              35523: 29976,
              35524: 30435,
              35525: 30475,
              35526: 31487,
              35527: 31649,
              35528: 31777,
              35529: 32233,
              35530: 32566,
              35531: 32752,
              35532: 32925,
              35533: 33382,
              35534: 33694,
              35535: 35251,
              35536: 35532,
              35537: 36011,
              35538: 36996,
              35539: 37969,
              35540: 38291,
              35541: 38289,
              35542: 38306,
              35543: 38501,
              35544: 38867,
              35545: 39208,
              35546: 33304,
              35547: 20024,
              35548: 21547,
              35549: 23736,
              35550: 24012,
              35551: 29609,
              35552: 30284,
              35553: 30524,
              35554: 23721,
              35555: 32747,
              35556: 36107,
              35557: 38593,
              35558: 38929,
              35559: 38996,
              35560: 39e3,
              35561: 20225,
              35562: 20238,
              35563: 21361,
              35564: 21916,
              35565: 22120,
              35566: 22522,
              35567: 22855,
              35568: 23305,
              35569: 23492,
              35570: 23696,
              35571: 24076,
              35572: 24190,
              35573: 24524,
              35574: 25582,
              35575: 26426,
              35576: 26071,
              35577: 26082,
              35578: 26399,
              35579: 26827,
              35580: 26820,
              35648: 27231,
              35649: 24112,
              35650: 27589,
              35651: 27671,
              35652: 27773,
              35653: 30079,
              35654: 31048,
              35655: 23395,
              35656: 31232,
              35657: 32e3,
              35658: 24509,
              35659: 35215,
              35660: 35352,
              35661: 36020,
              35662: 36215,
              35663: 36556,
              35664: 36637,
              35665: 39138,
              35666: 39438,
              35667: 39740,
              35668: 20096,
              35669: 20605,
              35670: 20736,
              35671: 22931,
              35672: 23452,
              35673: 25135,
              35674: 25216,
              35675: 25836,
              35676: 27450,
              35677: 29344,
              35678: 30097,
              35679: 31047,
              35680: 32681,
              35681: 34811,
              35682: 35516,
              35683: 35696,
              35684: 25516,
              35685: 33738,
              35686: 38816,
              35687: 21513,
              35688: 21507,
              35689: 21931,
              35690: 26708,
              35691: 27224,
              35692: 35440,
              35693: 30759,
              35694: 26485,
              35695: 40653,
              35696: 21364,
              35697: 23458,
              35698: 33050,
              35699: 34384,
              35700: 36870,
              35701: 19992,
              35702: 20037,
              35703: 20167,
              35704: 20241,
              35705: 21450,
              35706: 21560,
              35707: 23470,
              35708: 24339,
              35709: 24613,
              35710: 25937,
              35712: 26429,
              35713: 27714,
              35714: 27762,
              35715: 27875,
              35716: 28792,
              35717: 29699,
              35718: 31350,
              35719: 31406,
              35720: 31496,
              35721: 32026,
              35722: 31998,
              35723: 32102,
              35724: 26087,
              35725: 29275,
              35726: 21435,
              35727: 23621,
              35728: 24040,
              35729: 25298,
              35730: 25312,
              35731: 25369,
              35732: 28192,
              35733: 34394,
              35734: 35377,
              35735: 36317,
              35736: 37624,
              35737: 28417,
              35738: 31142,
              35739: 39770,
              35740: 20136,
              35741: 20139,
              35742: 20140,
              35743: 20379,
              35744: 20384,
              35745: 20689,
              35746: 20807,
              35747: 31478,
              35748: 20849,
              35749: 20982,
              35750: 21332,
              35751: 21281,
              35752: 21375,
              35753: 21483,
              35754: 21932,
              35755: 22659,
              35756: 23777,
              35757: 24375,
              35758: 24394,
              35759: 24623,
              35760: 24656,
              35761: 24685,
              35762: 25375,
              35763: 25945,
              35764: 27211,
              35765: 27841,
              35766: 29378,
              35767: 29421,
              35768: 30703,
              35769: 33016,
              35770: 33029,
              35771: 33288,
              35772: 34126,
              35773: 37111,
              35774: 37857,
              35775: 38911,
              35776: 39255,
              35777: 39514,
              35778: 20208,
              35779: 20957,
              35780: 23597,
              35781: 26241,
              35782: 26989,
              35783: 23616,
              35784: 26354,
              35785: 26997,
              35786: 29577,
              35787: 26704,
              35788: 31873,
              35789: 20677,
              35790: 21220,
              35791: 22343,
              35792: 24062,
              35793: 37670,
              35794: 26020,
              35795: 27427,
              35796: 27453,
              35797: 29748,
              35798: 31105,
              35799: 31165,
              35800: 31563,
              35801: 32202,
              35802: 33465,
              35803: 33740,
              35804: 34943,
              35805: 35167,
              35806: 35641,
              35807: 36817,
              35808: 37329,
              35809: 21535,
              35810: 37504,
              35811: 20061,
              35812: 20534,
              35813: 21477,
              35814: 21306,
              35815: 29399,
              35816: 29590,
              35817: 30697,
              35818: 33510,
              35819: 36527,
              35820: 39366,
              35821: 39368,
              35822: 39378,
              35823: 20855,
              35824: 24858,
              35825: 34398,
              35826: 21936,
              35827: 31354,
              35828: 20598,
              35829: 23507,
              35830: 36935,
              35831: 38533,
              35832: 20018,
              35833: 27355,
              35834: 37351,
              35835: 23633,
              35836: 23624,
              35904: 25496,
              35905: 31391,
              35906: 27795,
              35907: 38772,
              35908: 36705,
              35909: 31402,
              35910: 29066,
              35911: 38536,
              35912: 31874,
              35913: 26647,
              35914: 32368,
              35915: 26705,
              35916: 37740,
              35917: 21234,
              35918: 21531,
              35919: 34219,
              35920: 35347,
              35921: 32676,
              35922: 36557,
              35923: 37089,
              35924: 21350,
              35925: 34952,
              35926: 31041,
              35927: 20418,
              35928: 20670,
              35929: 21009,
              35930: 20804,
              35931: 21843,
              35932: 22317,
              35933: 29674,
              35934: 22411,
              35935: 22865,
              35936: 24418,
              35937: 24452,
              35938: 24693,
              35939: 24950,
              35940: 24935,
              35941: 25001,
              35942: 25522,
              35943: 25658,
              35944: 25964,
              35945: 26223,
              35946: 26690,
              35947: 28179,
              35948: 30054,
              35949: 31293,
              35950: 31995,
              35951: 32076,
              35952: 32153,
              35953: 32331,
              35954: 32619,
              35955: 33550,
              35956: 33610,
              35957: 34509,
              35958: 35336,
              35959: 35427,
              35960: 35686,
              35961: 36605,
              35962: 38938,
              35963: 40335,
              35964: 33464,
              35965: 36814,
              35966: 39912,
              35968: 21127,
              35969: 25119,
              35970: 25731,
              35971: 28608,
              35972: 38553,
              35973: 26689,
              35974: 20625,
              35975: 27424,
              35976: 27770,
              35977: 28500,
              35978: 31348,
              35979: 32080,
              35980: 34880,
              35981: 35363,
              35982: 26376,
              35983: 20214,
              35984: 20537,
              35985: 20518,
              35986: 20581,
              35987: 20860,
              35988: 21048,
              35989: 21091,
              35990: 21927,
              35991: 22287,
              35992: 22533,
              35993: 23244,
              35994: 24314,
              35995: 25010,
              35996: 25080,
              35997: 25331,
              35998: 25458,
              35999: 26908,
              36e3: 27177,
              36001: 29309,
              36002: 29356,
              36003: 29486,
              36004: 30740,
              36005: 30831,
              36006: 32121,
              36007: 30476,
              36008: 32937,
              36009: 35211,
              36010: 35609,
              36011: 36066,
              36012: 36562,
              36013: 36963,
              36014: 37749,
              36015: 38522,
              36016: 38997,
              36017: 39443,
              36018: 40568,
              36019: 20803,
              36020: 21407,
              36021: 21427,
              36022: 24187,
              36023: 24358,
              36024: 28187,
              36025: 28304,
              36026: 29572,
              36027: 29694,
              36028: 32067,
              36029: 33335,
              36030: 35328,
              36031: 35578,
              36032: 38480,
              36033: 20046,
              36034: 20491,
              36035: 21476,
              36036: 21628,
              36037: 22266,
              36038: 22993,
              36039: 23396,
              36040: 24049,
              36041: 24235,
              36042: 24359,
              36043: 25144,
              36044: 25925,
              36045: 26543,
              36046: 28246,
              36047: 29392,
              36048: 31946,
              36049: 34996,
              36050: 32929,
              36051: 32993,
              36052: 33776,
              36053: 34382,
              36054: 35463,
              36055: 36328,
              36056: 37431,
              36057: 38599,
              36058: 39015,
              36059: 40723,
              36060: 20116,
              36061: 20114,
              36062: 20237,
              36063: 21320,
              36064: 21577,
              36065: 21566,
              36066: 23087,
              36067: 24460,
              36068: 24481,
              36069: 24735,
              36070: 26791,
              36071: 27278,
              36072: 29786,
              36073: 30849,
              36074: 35486,
              36075: 35492,
              36076: 35703,
              36077: 37264,
              36078: 20062,
              36079: 39881,
              36080: 20132,
              36081: 20348,
              36082: 20399,
              36083: 20505,
              36084: 20502,
              36085: 20809,
              36086: 20844,
              36087: 21151,
              36088: 21177,
              36089: 21246,
              36090: 21402,
              36091: 21475,
              36092: 21521,
              36160: 21518,
              36161: 21897,
              36162: 22353,
              36163: 22434,
              36164: 22909,
              36165: 23380,
              36166: 23389,
              36167: 23439,
              36168: 24037,
              36169: 24039,
              36170: 24055,
              36171: 24184,
              36172: 24195,
              36173: 24218,
              36174: 24247,
              36175: 24344,
              36176: 24658,
              36177: 24908,
              36178: 25239,
              36179: 25304,
              36180: 25511,
              36181: 25915,
              36182: 26114,
              36183: 26179,
              36184: 26356,
              36185: 26477,
              36186: 26657,
              36187: 26775,
              36188: 27083,
              36189: 27743,
              36190: 27946,
              36191: 28009,
              36192: 28207,
              36193: 28317,
              36194: 30002,
              36195: 30343,
              36196: 30828,
              36197: 31295,
              36198: 31968,
              36199: 32005,
              36200: 32024,
              36201: 32094,
              36202: 32177,
              36203: 32789,
              36204: 32771,
              36205: 32943,
              36206: 32945,
              36207: 33108,
              36208: 33167,
              36209: 33322,
              36210: 33618,
              36211: 34892,
              36212: 34913,
              36213: 35611,
              36214: 36002,
              36215: 36092,
              36216: 37066,
              36217: 37237,
              36218: 37489,
              36219: 30783,
              36220: 37628,
              36221: 38308,
              36222: 38477,
              36224: 38917,
              36225: 39321,
              36226: 39640,
              36227: 40251,
              36228: 21083,
              36229: 21163,
              36230: 21495,
              36231: 21512,
              36232: 22741,
              36233: 25335,
              36234: 28640,
              36235: 35946,
              36236: 36703,
              36237: 40633,
              36238: 20811,
              36239: 21051,
              36240: 21578,
              36241: 22269,
              36242: 31296,
              36243: 37239,
              36244: 40288,
              36245: 40658,
              36246: 29508,
              36247: 28425,
              36248: 33136,
              36249: 29969,
              36250: 24573,
              36251: 24794,
              36252: 39592,
              36253: 29403,
              36254: 36796,
              36255: 27492,
              36256: 38915,
              36257: 20170,
              36258: 22256,
              36259: 22372,
              36260: 22718,
              36261: 23130,
              36262: 24680,
              36263: 25031,
              36264: 26127,
              36265: 26118,
              36266: 26681,
              36267: 26801,
              36268: 28151,
              36269: 30165,
              36270: 32058,
              36271: 33390,
              36272: 39746,
              36273: 20123,
              36274: 20304,
              36275: 21449,
              36276: 21766,
              36277: 23919,
              36278: 24038,
              36279: 24046,
              36280: 26619,
              36281: 27801,
              36282: 29811,
              36283: 30722,
              36284: 35408,
              36285: 37782,
              36286: 35039,
              36287: 22352,
              36288: 24231,
              36289: 25387,
              36290: 20661,
              36291: 20652,
              36292: 20877,
              36293: 26368,
              36294: 21705,
              36295: 22622,
              36296: 22971,
              36297: 23472,
              36298: 24425,
              36299: 25165,
              36300: 25505,
              36301: 26685,
              36302: 27507,
              36303: 28168,
              36304: 28797,
              36305: 37319,
              36306: 29312,
              36307: 30741,
              36308: 30758,
              36309: 31085,
              36310: 25998,
              36311: 32048,
              36312: 33756,
              36313: 35009,
              36314: 36617,
              36315: 38555,
              36316: 21092,
              36317: 22312,
              36318: 26448,
              36319: 32618,
              36320: 36001,
              36321: 20916,
              36322: 22338,
              36323: 38442,
              36324: 22586,
              36325: 27018,
              36326: 32948,
              36327: 21682,
              36328: 23822,
              36329: 22524,
              36330: 30869,
              36331: 40442,
              36332: 20316,
              36333: 21066,
              36334: 21643,
              36335: 25662,
              36336: 26152,
              36337: 26388,
              36338: 26613,
              36339: 31364,
              36340: 31574,
              36341: 32034,
              36342: 37679,
              36343: 26716,
              36344: 39853,
              36345: 31545,
              36346: 21273,
              36347: 20874,
              36348: 21047,
              36416: 23519,
              36417: 25334,
              36418: 25774,
              36419: 25830,
              36420: 26413,
              36421: 27578,
              36422: 34217,
              36423: 38609,
              36424: 30352,
              36425: 39894,
              36426: 25420,
              36427: 37638,
              36428: 39851,
              36429: 30399,
              36430: 26194,
              36431: 19977,
              36432: 20632,
              36433: 21442,
              36434: 23665,
              36435: 24808,
              36436: 25746,
              36437: 25955,
              36438: 26719,
              36439: 29158,
              36440: 29642,
              36441: 29987,
              36442: 31639,
              36443: 32386,
              36444: 34453,
              36445: 35715,
              36446: 36059,
              36447: 37240,
              36448: 39184,
              36449: 26028,
              36450: 26283,
              36451: 27531,
              36452: 20181,
              36453: 20180,
              36454: 20282,
              36455: 20351,
              36456: 21050,
              36457: 21496,
              36458: 21490,
              36459: 21987,
              36460: 22235,
              36461: 22763,
              36462: 22987,
              36463: 22985,
              36464: 23039,
              36465: 23376,
              36466: 23629,
              36467: 24066,
              36468: 24107,
              36469: 24535,
              36470: 24605,
              36471: 25351,
              36472: 25903,
              36473: 23388,
              36474: 26031,
              36475: 26045,
              36476: 26088,
              36477: 26525,
              36478: 27490,
              36480: 27515,
              36481: 27663,
              36482: 29509,
              36483: 31049,
              36484: 31169,
              36485: 31992,
              36486: 32025,
              36487: 32043,
              36488: 32930,
              36489: 33026,
              36490: 33267,
              36491: 35222,
              36492: 35422,
              36493: 35433,
              36494: 35430,
              36495: 35468,
              36496: 35566,
              36497: 36039,
              36498: 36060,
              36499: 38604,
              36500: 39164,
              36501: 27503,
              36502: 20107,
              36503: 20284,
              36504: 20365,
              36505: 20816,
              36506: 23383,
              36507: 23546,
              36508: 24904,
              36509: 25345,
              36510: 26178,
              36511: 27425,
              36512: 28363,
              36513: 27835,
              36514: 29246,
              36515: 29885,
              36516: 30164,
              36517: 30913,
              36518: 31034,
              36519: 32780,
              36520: 32819,
              36521: 33258,
              36522: 33940,
              36523: 36766,
              36524: 27728,
              36525: 40575,
              36526: 24335,
              36527: 35672,
              36528: 40235,
              36529: 31482,
              36530: 36600,
              36531: 23437,
              36532: 38635,
              36533: 19971,
              36534: 21489,
              36535: 22519,
              36536: 22833,
              36537: 23241,
              36538: 23460,
              36539: 24713,
              36540: 28287,
              36541: 28422,
              36542: 30142,
              36543: 36074,
              36544: 23455,
              36545: 34048,
              36546: 31712,
              36547: 20594,
              36548: 26612,
              36549: 33437,
              36550: 23649,
              36551: 34122,
              36552: 32286,
              36553: 33294,
              36554: 20889,
              36555: 23556,
              36556: 25448,
              36557: 36198,
              36558: 26012,
              36559: 29038,
              36560: 31038,
              36561: 32023,
              36562: 32773,
              36563: 35613,
              36564: 36554,
              36565: 36974,
              36566: 34503,
              36567: 37034,
              36568: 20511,
              36569: 21242,
              36570: 23610,
              36571: 26451,
              36572: 28796,
              36573: 29237,
              36574: 37196,
              36575: 37320,
              36576: 37675,
              36577: 33509,
              36578: 23490,
              36579: 24369,
              36580: 24825,
              36581: 20027,
              36582: 21462,
              36583: 23432,
              36584: 25163,
              36585: 26417,
              36586: 27530,
              36587: 29417,
              36588: 29664,
              36589: 31278,
              36590: 33131,
              36591: 36259,
              36592: 37202,
              36593: 39318,
              36594: 20754,
              36595: 21463,
              36596: 21610,
              36597: 23551,
              36598: 25480,
              36599: 27193,
              36600: 32172,
              36601: 38656,
              36602: 22234,
              36603: 21454,
              36604: 21608,
              36672: 23447,
              36673: 23601,
              36674: 24030,
              36675: 20462,
              36676: 24833,
              36677: 25342,
              36678: 27954,
              36679: 31168,
              36680: 31179,
              36681: 32066,
              36682: 32333,
              36683: 32722,
              36684: 33261,
              36685: 33311,
              36686: 33936,
              36687: 34886,
              36688: 35186,
              36689: 35728,
              36690: 36468,
              36691: 36655,
              36692: 36913,
              36693: 37195,
              36694: 37228,
              36695: 38598,
              36696: 37276,
              36697: 20160,
              36698: 20303,
              36699: 20805,
              36700: 21313,
              36701: 24467,
              36702: 25102,
              36703: 26580,
              36704: 27713,
              36705: 28171,
              36706: 29539,
              36707: 32294,
              36708: 37325,
              36709: 37507,
              36710: 21460,
              36711: 22809,
              36712: 23487,
              36713: 28113,
              36714: 31069,
              36715: 32302,
              36716: 31899,
              36717: 22654,
              36718: 29087,
              36719: 20986,
              36720: 34899,
              36721: 36848,
              36722: 20426,
              36723: 23803,
              36724: 26149,
              36725: 30636,
              36726: 31459,
              36727: 33308,
              36728: 39423,
              36729: 20934,
              36730: 24490,
              36731: 26092,
              36732: 26991,
              36733: 27529,
              36734: 28147,
              36736: 28310,
              36737: 28516,
              36738: 30462,
              36739: 32020,
              36740: 24033,
              36741: 36981,
              36742: 37255,
              36743: 38918,
              36744: 20966,
              36745: 21021,
              36746: 25152,
              36747: 26257,
              36748: 26329,
              36749: 28186,
              36750: 24246,
              36751: 32210,
              36752: 32626,
              36753: 26360,
              36754: 34223,
              36755: 34295,
              36756: 35576,
              36757: 21161,
              36758: 21465,
              36759: 22899,
              36760: 24207,
              36761: 24464,
              36762: 24661,
              36763: 37604,
              36764: 38500,
              36765: 20663,
              36766: 20767,
              36767: 21213,
              36768: 21280,
              36769: 21319,
              36770: 21484,
              36771: 21736,
              36772: 21830,
              36773: 21809,
              36774: 22039,
              36775: 22888,
              36776: 22974,
              36777: 23100,
              36778: 23477,
              36779: 23558,
              36780: 23567,
              36781: 23569,
              36782: 23578,
              36783: 24196,
              36784: 24202,
              36785: 24288,
              36786: 24432,
              36787: 25215,
              36788: 25220,
              36789: 25307,
              36790: 25484,
              36791: 25463,
              36792: 26119,
              36793: 26124,
              36794: 26157,
              36795: 26230,
              36796: 26494,
              36797: 26786,
              36798: 27167,
              36799: 27189,
              36800: 27836,
              36801: 28040,
              36802: 28169,
              36803: 28248,
              36804: 28988,
              36805: 28966,
              36806: 29031,
              36807: 30151,
              36808: 30465,
              36809: 30813,
              36810: 30977,
              36811: 31077,
              36812: 31216,
              36813: 31456,
              36814: 31505,
              36815: 31911,
              36816: 32057,
              36817: 32918,
              36818: 33750,
              36819: 33931,
              36820: 34121,
              36821: 34909,
              36822: 35059,
              36823: 35359,
              36824: 35388,
              36825: 35412,
              36826: 35443,
              36827: 35937,
              36828: 36062,
              36829: 37284,
              36830: 37478,
              36831: 37758,
              36832: 37912,
              36833: 38556,
              36834: 38808,
              36835: 19978,
              36836: 19976,
              36837: 19998,
              36838: 20055,
              36839: 20887,
              36840: 21104,
              36841: 22478,
              36842: 22580,
              36843: 22732,
              36844: 23330,
              36845: 24120,
              36846: 24773,
              36847: 25854,
              36848: 26465,
              36849: 26454,
              36850: 27972,
              36851: 29366,
              36852: 30067,
              36853: 31331,
              36854: 33976,
              36855: 35698,
              36856: 37304,
              36857: 37664,
              36858: 22065,
              36859: 22516,
              36860: 39166,
              36928: 25325,
              36929: 26893,
              36930: 27542,
              36931: 29165,
              36932: 32340,
              36933: 32887,
              36934: 33394,
              36935: 35302,
              36936: 39135,
              36937: 34645,
              36938: 36785,
              36939: 23611,
              36940: 20280,
              36941: 20449,
              36942: 20405,
              36943: 21767,
              36944: 23072,
              36945: 23517,
              36946: 23529,
              36947: 24515,
              36948: 24910,
              36949: 25391,
              36950: 26032,
              36951: 26187,
              36952: 26862,
              36953: 27035,
              36954: 28024,
              36955: 28145,
              36956: 30003,
              36957: 30137,
              36958: 30495,
              36959: 31070,
              36960: 31206,
              36961: 32051,
              36962: 33251,
              36963: 33455,
              36964: 34218,
              36965: 35242,
              36966: 35386,
              36967: 36523,
              36968: 36763,
              36969: 36914,
              36970: 37341,
              36971: 38663,
              36972: 20154,
              36973: 20161,
              36974: 20995,
              36975: 22645,
              36976: 22764,
              36977: 23563,
              36978: 29978,
              36979: 23613,
              36980: 33102,
              36981: 35338,
              36982: 36805,
              36983: 38499,
              36984: 38765,
              36985: 31525,
              36986: 35535,
              36987: 38920,
              36988: 37218,
              36989: 22259,
              36990: 21416,
              36992: 36887,
              36993: 21561,
              36994: 22402,
              36995: 24101,
              36996: 25512,
              36997: 27700,
              36998: 28810,
              36999: 30561,
              37e3: 31883,
              37001: 32736,
              37002: 34928,
              37003: 36930,
              37004: 37204,
              37005: 37648,
              37006: 37656,
              37007: 38543,
              37008: 29790,
              37009: 39620,
              37010: 23815,
              37011: 23913,
              37012: 25968,
              37013: 26530,
              37014: 36264,
              37015: 38619,
              37016: 25454,
              37017: 26441,
              37018: 26905,
              37019: 33733,
              37020: 38935,
              37021: 38592,
              37022: 35070,
              37023: 28548,
              37024: 25722,
              37025: 23544,
              37026: 19990,
              37027: 28716,
              37028: 30045,
              37029: 26159,
              37030: 20932,
              37031: 21046,
              37032: 21218,
              37033: 22995,
              37034: 24449,
              37035: 24615,
              37036: 25104,
              37037: 25919,
              37038: 25972,
              37039: 26143,
              37040: 26228,
              37041: 26866,
              37042: 26646,
              37043: 27491,
              37044: 28165,
              37045: 29298,
              37046: 29983,
              37047: 30427,
              37048: 31934,
              37049: 32854,
              37050: 22768,
              37051: 35069,
              37052: 35199,
              37053: 35488,
              37054: 35475,
              37055: 35531,
              37056: 36893,
              37057: 37266,
              37058: 38738,
              37059: 38745,
              37060: 25993,
              37061: 31246,
              37062: 33030,
              37063: 38587,
              37064: 24109,
              37065: 24796,
              37066: 25114,
              37067: 26021,
              37068: 26132,
              37069: 26512,
              37070: 30707,
              37071: 31309,
              37072: 31821,
              37073: 32318,
              37074: 33034,
              37075: 36012,
              37076: 36196,
              37077: 36321,
              37078: 36447,
              37079: 30889,
              37080: 20999,
              37081: 25305,
              37082: 25509,
              37083: 25666,
              37084: 25240,
              37085: 35373,
              37086: 31363,
              37087: 31680,
              37088: 35500,
              37089: 38634,
              37090: 32118,
              37091: 33292,
              37092: 34633,
              37093: 20185,
              37094: 20808,
              37095: 21315,
              37096: 21344,
              37097: 23459,
              37098: 23554,
              37099: 23574,
              37100: 24029,
              37101: 25126,
              37102: 25159,
              37103: 25776,
              37104: 26643,
              37105: 26676,
              37106: 27849,
              37107: 27973,
              37108: 27927,
              37109: 26579,
              37110: 28508,
              37111: 29006,
              37112: 29053,
              37113: 26059,
              37114: 31359,
              37115: 31661,
              37116: 32218,
              37184: 32330,
              37185: 32680,
              37186: 33146,
              37187: 33307,
              37188: 33337,
              37189: 34214,
              37190: 35438,
              37191: 36046,
              37192: 36341,
              37193: 36984,
              37194: 36983,
              37195: 37549,
              37196: 37521,
              37197: 38275,
              37198: 39854,
              37199: 21069,
              37200: 21892,
              37201: 28472,
              37202: 28982,
              37203: 20840,
              37204: 31109,
              37205: 32341,
              37206: 33203,
              37207: 31950,
              37208: 22092,
              37209: 22609,
              37210: 23720,
              37211: 25514,
              37212: 26366,
              37213: 26365,
              37214: 26970,
              37215: 29401,
              37216: 30095,
              37217: 30094,
              37218: 30990,
              37219: 31062,
              37220: 31199,
              37221: 31895,
              37222: 32032,
              37223: 32068,
              37224: 34311,
              37225: 35380,
              37226: 38459,
              37227: 36961,
              37228: 40736,
              37229: 20711,
              37230: 21109,
              37231: 21452,
              37232: 21474,
              37233: 20489,
              37234: 21930,
              37235: 22766,
              37236: 22863,
              37237: 29245,
              37238: 23435,
              37239: 23652,
              37240: 21277,
              37241: 24803,
              37242: 24819,
              37243: 25436,
              37244: 25475,
              37245: 25407,
              37246: 25531,
              37248: 25805,
              37249: 26089,
              37250: 26361,
              37251: 24035,
              37252: 27085,
              37253: 27133,
              37254: 28437,
              37255: 29157,
              37256: 20105,
              37257: 30185,
              37258: 30456,
              37259: 31379,
              37260: 31967,
              37261: 32207,
              37262: 32156,
              37263: 32865,
              37264: 33609,
              37265: 33624,
              37266: 33900,
              37267: 33980,
              37268: 34299,
              37269: 35013,
              37270: 36208,
              37271: 36865,
              37272: 36973,
              37273: 37783,
              37274: 38684,
              37275: 39442,
              37276: 20687,
              37277: 22679,
              37278: 24974,
              37279: 33235,
              37280: 34101,
              37281: 36104,
              37282: 36896,
              37283: 20419,
              37284: 20596,
              37285: 21063,
              37286: 21363,
              37287: 24687,
              37288: 25417,
              37289: 26463,
              37290: 28204,
              37291: 36275,
              37292: 36895,
              37293: 20439,
              37294: 23646,
              37295: 36042,
              37296: 26063,
              37297: 32154,
              37298: 21330,
              37299: 34966,
              37300: 20854,
              37301: 25539,
              37302: 23384,
              37303: 23403,
              37304: 23562,
              37305: 25613,
              37306: 26449,
              37307: 36956,
              37308: 20182,
              37309: 22810,
              37310: 22826,
              37311: 27760,
              37312: 35409,
              37313: 21822,
              37314: 22549,
              37315: 22949,
              37316: 24816,
              37317: 25171,
              37318: 26561,
              37319: 33333,
              37320: 26965,
              37321: 38464,
              37322: 39364,
              37323: 39464,
              37324: 20307,
              37325: 22534,
              37326: 23550,
              37327: 32784,
              37328: 23729,
              37329: 24111,
              37330: 24453,
              37331: 24608,
              37332: 24907,
              37333: 25140,
              37334: 26367,
              37335: 27888,
              37336: 28382,
              37337: 32974,
              37338: 33151,
              37339: 33492,
              37340: 34955,
              37341: 36024,
              37342: 36864,
              37343: 36910,
              37344: 38538,
              37345: 40667,
              37346: 39899,
              37347: 20195,
              37348: 21488,
              37349: 22823,
              37350: 31532,
              37351: 37261,
              37352: 38988,
              37353: 40441,
              37354: 28381,
              37355: 28711,
              37356: 21331,
              37357: 21828,
              37358: 23429,
              37359: 25176,
              37360: 25246,
              37361: 25299,
              37362: 27810,
              37363: 28655,
              37364: 29730,
              37365: 35351,
              37366: 37944,
              37367: 28609,
              37368: 35582,
              37369: 33592,
              37370: 20967,
              37371: 34552,
              37372: 21482,
              37440: 21481,
              37441: 20294,
              37442: 36948,
              37443: 36784,
              37444: 22890,
              37445: 33073,
              37446: 24061,
              37447: 31466,
              37448: 36799,
              37449: 26842,
              37450: 35895,
              37451: 29432,
              37452: 40008,
              37453: 27197,
              37454: 35504,
              37455: 20025,
              37456: 21336,
              37457: 22022,
              37458: 22374,
              37459: 25285,
              37460: 25506,
              37461: 26086,
              37462: 27470,
              37463: 28129,
              37464: 28251,
              37465: 28845,
              37466: 30701,
              37467: 31471,
              37468: 31658,
              37469: 32187,
              37470: 32829,
              37471: 32966,
              37472: 34507,
              37473: 35477,
              37474: 37723,
              37475: 22243,
              37476: 22727,
              37477: 24382,
              37478: 26029,
              37479: 26262,
              37480: 27264,
              37481: 27573,
              37482: 30007,
              37483: 35527,
              37484: 20516,
              37485: 30693,
              37486: 22320,
              37487: 24347,
              37488: 24677,
              37489: 26234,
              37490: 27744,
              37491: 30196,
              37492: 31258,
              37493: 32622,
              37494: 33268,
              37495: 34584,
              37496: 36933,
              37497: 39347,
              37498: 31689,
              37499: 30044,
              37500: 31481,
              37501: 31569,
              37502: 33988,
              37504: 36880,
              37505: 31209,
              37506: 31378,
              37507: 33590,
              37508: 23265,
              37509: 30528,
              37510: 20013,
              37511: 20210,
              37512: 23449,
              37513: 24544,
              37514: 25277,
              37515: 26172,
              37516: 26609,
              37517: 27880,
              37518: 34411,
              37519: 34935,
              37520: 35387,
              37521: 37198,
              37522: 37619,
              37523: 39376,
              37524: 27159,
              37525: 28710,
              37526: 29482,
              37527: 33511,
              37528: 33879,
              37529: 36015,
              37530: 19969,
              37531: 20806,
              37532: 20939,
              37533: 21899,
              37534: 23541,
              37535: 24086,
              37536: 24115,
              37537: 24193,
              37538: 24340,
              37539: 24373,
              37540: 24427,
              37541: 24500,
              37542: 25074,
              37543: 25361,
              37544: 26274,
              37545: 26397,
              37546: 28526,
              37547: 29266,
              37548: 30010,
              37549: 30522,
              37550: 32884,
              37551: 33081,
              37552: 33144,
              37553: 34678,
              37554: 35519,
              37555: 35548,
              37556: 36229,
              37557: 36339,
              37558: 37530,
              37559: 38263,
              37560: 38914,
              37561: 40165,
              37562: 21189,
              37563: 25431,
              37564: 30452,
              37565: 26389,
              37566: 27784,
              37567: 29645,
              37568: 36035,
              37569: 37806,
              37570: 38515,
              37571: 27941,
              37572: 22684,
              37573: 26894,
              37574: 27084,
              37575: 36861,
              37576: 37786,
              37577: 30171,
              37578: 36890,
              37579: 22618,
              37580: 26626,
              37581: 25524,
              37582: 27131,
              37583: 20291,
              37584: 28460,
              37585: 26584,
              37586: 36795,
              37587: 34086,
              37588: 32180,
              37589: 37716,
              37590: 26943,
              37591: 28528,
              37592: 22378,
              37593: 22775,
              37594: 23340,
              37595: 32044,
              37596: 29226,
              37597: 21514,
              37598: 37347,
              37599: 40372,
              37600: 20141,
              37601: 20302,
              37602: 20572,
              37603: 20597,
              37604: 21059,
              37605: 35998,
              37606: 21576,
              37607: 22564,
              37608: 23450,
              37609: 24093,
              37610: 24213,
              37611: 24237,
              37612: 24311,
              37613: 24351,
              37614: 24716,
              37615: 25269,
              37616: 25402,
              37617: 25552,
              37618: 26799,
              37619: 27712,
              37620: 30855,
              37621: 31118,
              37622: 31243,
              37623: 32224,
              37624: 33351,
              37625: 35330,
              37626: 35558,
              37627: 36420,
              37628: 36883,
              37696: 37048,
              37697: 37165,
              37698: 37336,
              37699: 40718,
              37700: 27877,
              37701: 25688,
              37702: 25826,
              37703: 25973,
              37704: 28404,
              37705: 30340,
              37706: 31515,
              37707: 36969,
              37708: 37841,
              37709: 28346,
              37710: 21746,
              37711: 24505,
              37712: 25764,
              37713: 36685,
              37714: 36845,
              37715: 37444,
              37716: 20856,
              37717: 22635,
              37718: 22825,
              37719: 23637,
              37720: 24215,
              37721: 28155,
              37722: 32399,
              37723: 29980,
              37724: 36028,
              37725: 36578,
              37726: 39003,
              37727: 28857,
              37728: 20253,
              37729: 27583,
              37730: 28593,
              37731: 3e4,
              37732: 38651,
              37733: 20814,
              37734: 21520,
              37735: 22581,
              37736: 22615,
              37737: 22956,
              37738: 23648,
              37739: 24466,
              37740: 26007,
              37741: 26460,
              37742: 28193,
              37743: 30331,
              37744: 33759,
              37745: 36077,
              37746: 36884,
              37747: 37117,
              37748: 37709,
              37749: 30757,
              37750: 30778,
              37751: 21162,
              37752: 24230,
              37753: 22303,
              37754: 22900,
              37755: 24594,
              37756: 20498,
              37757: 20826,
              37758: 20908,
              37760: 20941,
              37761: 20992,
              37762: 21776,
              37763: 22612,
              37764: 22616,
              37765: 22871,
              37766: 23445,
              37767: 23798,
              37768: 23947,
              37769: 24764,
              37770: 25237,
              37771: 25645,
              37772: 26481,
              37773: 26691,
              37774: 26812,
              37775: 26847,
              37776: 30423,
              37777: 28120,
              37778: 28271,
              37779: 28059,
              37780: 28783,
              37781: 29128,
              37782: 24403,
              37783: 30168,
              37784: 31095,
              37785: 31561,
              37786: 31572,
              37787: 31570,
              37788: 31958,
              37789: 32113,
              37790: 21040,
              37791: 33891,
              37792: 34153,
              37793: 34276,
              37794: 35342,
              37795: 35588,
              37796: 35910,
              37797: 36367,
              37798: 36867,
              37799: 36879,
              37800: 37913,
              37801: 38518,
              37802: 38957,
              37803: 39472,
              37804: 38360,
              37805: 20685,
              37806: 21205,
              37807: 21516,
              37808: 22530,
              37809: 23566,
              37810: 24999,
              37811: 25758,
              37812: 27934,
              37813: 30643,
              37814: 31461,
              37815: 33012,
              37816: 33796,
              37817: 36947,
              37818: 37509,
              37819: 23776,
              37820: 40199,
              37821: 21311,
              37822: 24471,
              37823: 24499,
              37824: 28060,
              37825: 29305,
              37826: 30563,
              37827: 31167,
              37828: 31716,
              37829: 27602,
              37830: 29420,
              37831: 35501,
              37832: 26627,
              37833: 27233,
              37834: 20984,
              37835: 31361,
              37836: 26932,
              37837: 23626,
              37838: 40182,
              37839: 33515,
              37840: 23493,
              37841: 37193,
              37842: 28702,
              37843: 22136,
              37844: 23663,
              37845: 24775,
              37846: 25958,
              37847: 27788,
              37848: 35930,
              37849: 36929,
              37850: 38931,
              37851: 21585,
              37852: 26311,
              37853: 37389,
              37854: 22856,
              37855: 37027,
              37856: 20869,
              37857: 20045,
              37858: 20970,
              37859: 34201,
              37860: 35598,
              37861: 28760,
              37862: 25466,
              37863: 37707,
              37864: 26978,
              37865: 39348,
              37866: 32260,
              37867: 30071,
              37868: 21335,
              37869: 26976,
              37870: 36575,
              37871: 38627,
              37872: 27741,
              37873: 20108,
              37874: 23612,
              37875: 24336,
              37876: 36841,
              37877: 21250,
              37878: 36049,
              37879: 32905,
              37880: 34425,
              37881: 24319,
              37882: 26085,
              37883: 20083,
              37884: 20837,
              37952: 22914,
              37953: 23615,
              37954: 38894,
              37955: 20219,
              37956: 22922,
              37957: 24525,
              37958: 35469,
              37959: 28641,
              37960: 31152,
              37961: 31074,
              37962: 23527,
              37963: 33905,
              37964: 29483,
              37965: 29105,
              37966: 24180,
              37967: 24565,
              37968: 25467,
              37969: 25754,
              37970: 29123,
              37971: 31896,
              37972: 20035,
              37973: 24316,
              37974: 20043,
              37975: 22492,
              37976: 22178,
              37977: 24745,
              37978: 28611,
              37979: 32013,
              37980: 33021,
              37981: 33075,
              37982: 33215,
              37983: 36786,
              37984: 35223,
              37985: 34468,
              37986: 24052,
              37987: 25226,
              37988: 25773,
              37989: 35207,
              37990: 26487,
              37991: 27874,
              37992: 27966,
              37993: 29750,
              37994: 30772,
              37995: 23110,
              37996: 32629,
              37997: 33453,
              37998: 39340,
              37999: 20467,
              38e3: 24259,
              38001: 25309,
              38002: 25490,
              38003: 25943,
              38004: 26479,
              38005: 30403,
              38006: 29260,
              38007: 32972,
              38008: 32954,
              38009: 36649,
              38010: 37197,
              38011: 20493,
              38012: 22521,
              38013: 23186,
              38014: 26757,
              38016: 26995,
              38017: 29028,
              38018: 29437,
              38019: 36023,
              38020: 22770,
              38021: 36064,
              38022: 38506,
              38023: 36889,
              38024: 34687,
              38025: 31204,
              38026: 30695,
              38027: 33833,
              38028: 20271,
              38029: 21093,
              38030: 21338,
              38031: 25293,
              38032: 26575,
              38033: 27850,
              38034: 30333,
              38035: 31636,
              38036: 31893,
              38037: 33334,
              38038: 34180,
              38039: 36843,
              38040: 26333,
              38041: 28448,
              38042: 29190,
              38043: 32283,
              38044: 33707,
              38045: 39361,
              38046: 40614,
              38047: 20989,
              38048: 31665,
              38049: 30834,
              38050: 31672,
              38051: 32903,
              38052: 31560,
              38053: 27368,
              38054: 24161,
              38055: 32908,
              38056: 30033,
              38057: 30048,
              38058: 20843,
              38059: 37474,
              38060: 28300,
              38061: 30330,
              38062: 37271,
              38063: 39658,
              38064: 20240,
              38065: 32624,
              38066: 25244,
              38067: 31567,
              38068: 38309,
              38069: 40169,
              38070: 22138,
              38071: 22617,
              38072: 34532,
              38073: 38588,
              38074: 20276,
              38075: 21028,
              38076: 21322,
              38077: 21453,
              38078: 21467,
              38079: 24070,
              38080: 25644,
              38081: 26001,
              38082: 26495,
              38083: 27710,
              38084: 27726,
              38085: 29256,
              38086: 29359,
              38087: 29677,
              38088: 30036,
              38089: 32321,
              38090: 33324,
              38091: 34281,
              38092: 36009,
              38093: 31684,
              38094: 37318,
              38095: 29033,
              38096: 38930,
              38097: 39151,
              38098: 25405,
              38099: 26217,
              38100: 30058,
              38101: 30436,
              38102: 30928,
              38103: 34115,
              38104: 34542,
              38105: 21290,
              38106: 21329,
              38107: 21542,
              38108: 22915,
              38109: 24199,
              38110: 24444,
              38111: 24754,
              38112: 25161,
              38113: 25209,
              38114: 25259,
              38115: 26e3,
              38116: 27604,
              38117: 27852,
              38118: 30130,
              38119: 30382,
              38120: 30865,
              38121: 31192,
              38122: 32203,
              38123: 32631,
              38124: 32933,
              38125: 34987,
              38126: 35513,
              38127: 36027,
              38128: 36991,
              38129: 38750,
              38130: 39131,
              38131: 27147,
              38132: 31800,
              38133: 20633,
              38134: 23614,
              38135: 24494,
              38136: 26503,
              38137: 27608,
              38138: 29749,
              38139: 30473,
              38140: 32654,
              38208: 40763,
              38209: 26570,
              38210: 31255,
              38211: 21305,
              38212: 30091,
              38213: 39661,
              38214: 24422,
              38215: 33181,
              38216: 33777,
              38217: 32920,
              38218: 24380,
              38219: 24517,
              38220: 30050,
              38221: 31558,
              38222: 36924,
              38223: 26727,
              38224: 23019,
              38225: 23195,
              38226: 32016,
              38227: 30334,
              38228: 35628,
              38229: 20469,
              38230: 24426,
              38231: 27161,
              38232: 27703,
              38233: 28418,
              38234: 29922,
              38235: 31080,
              38236: 34920,
              38237: 35413,
              38238: 35961,
              38239: 24287,
              38240: 25551,
              38241: 30149,
              38242: 31186,
              38243: 33495,
              38244: 37672,
              38245: 37618,
              38246: 33948,
              38247: 34541,
              38248: 39981,
              38249: 21697,
              38250: 24428,
              38251: 25996,
              38252: 27996,
              38253: 28693,
              38254: 36007,
              38255: 36051,
              38256: 38971,
              38257: 25935,
              38258: 29942,
              38259: 19981,
              38260: 20184,
              38261: 22496,
              38262: 22827,
              38263: 23142,
              38264: 23500,
              38265: 20904,
              38266: 24067,
              38267: 24220,
              38268: 24598,
              38269: 25206,
              38270: 25975,
              38272: 26023,
              38273: 26222,
              38274: 28014,
              38275: 29238,
              38276: 31526,
              38277: 33104,
              38278: 33178,
              38279: 33433,
              38280: 35676,
              38281: 36e3,
              38282: 36070,
              38283: 36212,
              38284: 38428,
              38285: 38468,
              38286: 20398,
              38287: 25771,
              38288: 27494,
              38289: 33310,
              38290: 33889,
              38291: 34154,
              38292: 37096,
              38293: 23553,
              38294: 26963,
              38295: 39080,
              38296: 33914,
              38297: 34135,
              38298: 20239,
              38299: 21103,
              38300: 24489,
              38301: 24133,
              38302: 26381,
              38303: 31119,
              38304: 33145,
              38305: 35079,
              38306: 35206,
              38307: 28149,
              38308: 24343,
              38309: 25173,
              38310: 27832,
              38311: 20175,
              38312: 29289,
              38313: 39826,
              38314: 20998,
              38315: 21563,
              38316: 22132,
              38317: 22707,
              38318: 24996,
              38319: 25198,
              38320: 28954,
              38321: 22894,
              38322: 31881,
              38323: 31966,
              38324: 32027,
              38325: 38640,
              38326: 25991,
              38327: 32862,
              38328: 19993,
              38329: 20341,
              38330: 20853,
              38331: 22592,
              38332: 24163,
              38333: 24179,
              38334: 24330,
              38335: 26564,
              38336: 20006,
              38337: 34109,
              38338: 38281,
              38339: 38491,
              38340: 31859,
              38341: 38913,
              38342: 20731,
              38343: 22721,
              38344: 30294,
              38345: 30887,
              38346: 21029,
              38347: 30629,
              38348: 34065,
              38349: 31622,
              38350: 20559,
              38351: 22793,
              38352: 29255,
              38353: 31687,
              38354: 32232,
              38355: 36794,
              38356: 36820,
              38357: 36941,
              38358: 20415,
              38359: 21193,
              38360: 23081,
              38361: 24321,
              38362: 38829,
              38363: 20445,
              38364: 33303,
              38365: 37610,
              38366: 22275,
              38367: 25429,
              38368: 27497,
              38369: 29995,
              38370: 35036,
              38371: 36628,
              38372: 31298,
              38373: 21215,
              38374: 22675,
              38375: 24917,
              38376: 25098,
              38377: 26286,
              38378: 27597,
              38379: 31807,
              38380: 33769,
              38381: 20515,
              38382: 20472,
              38383: 21253,
              38384: 21574,
              38385: 22577,
              38386: 22857,
              38387: 23453,
              38388: 23792,
              38389: 23791,
              38390: 23849,
              38391: 24214,
              38392: 25265,
              38393: 25447,
              38394: 25918,
              38395: 26041,
              38396: 26379,
              38464: 27861,
              38465: 27873,
              38466: 28921,
              38467: 30770,
              38468: 32299,
              38469: 32990,
              38470: 33459,
              38471: 33804,
              38472: 34028,
              38473: 34562,
              38474: 35090,
              38475: 35370,
              38476: 35914,
              38477: 37030,
              38478: 37586,
              38479: 39165,
              38480: 40179,
              38481: 40300,
              38482: 20047,
              38483: 20129,
              38484: 20621,
              38485: 21078,
              38486: 22346,
              38487: 22952,
              38488: 24125,
              38489: 24536,
              38490: 24537,
              38491: 25151,
              38492: 26292,
              38493: 26395,
              38494: 26576,
              38495: 26834,
              38496: 20882,
              38497: 32033,
              38498: 32938,
              38499: 33192,
              38500: 35584,
              38501: 35980,
              38502: 36031,
              38503: 37502,
              38504: 38450,
              38505: 21536,
              38506: 38956,
              38507: 21271,
              38508: 20693,
              38509: 21340,
              38510: 22696,
              38511: 25778,
              38512: 26420,
              38513: 29287,
              38514: 30566,
              38515: 31302,
              38516: 37350,
              38517: 21187,
              38518: 27809,
              38519: 27526,
              38520: 22528,
              38521: 24140,
              38522: 22868,
              38523: 26412,
              38524: 32763,
              38525: 20961,
              38526: 30406,
              38528: 25705,
              38529: 30952,
              38530: 39764,
              38531: 40635,
              38532: 22475,
              38533: 22969,
              38534: 26151,
              38535: 26522,
              38536: 27598,
              38537: 21737,
              38538: 27097,
              38539: 24149,
              38540: 33180,
              38541: 26517,
              38542: 39850,
              38543: 26622,
              38544: 40018,
              38545: 26717,
              38546: 20134,
              38547: 20451,
              38548: 21448,
              38549: 25273,
              38550: 26411,
              38551: 27819,
              38552: 36804,
              38553: 20397,
              38554: 32365,
              38555: 40639,
              38556: 19975,
              38557: 24930,
              38558: 28288,
              38559: 28459,
              38560: 34067,
              38561: 21619,
              38562: 26410,
              38563: 39749,
              38564: 24051,
              38565: 31637,
              38566: 23724,
              38567: 23494,
              38568: 34588,
              38569: 28234,
              38570: 34001,
              38571: 31252,
              38572: 33032,
              38573: 22937,
              38574: 31885,
              38575: 27665,
              38576: 30496,
              38577: 21209,
              38578: 22818,
              38579: 28961,
              38580: 29279,
              38581: 30683,
              38582: 38695,
              38583: 40289,
              38584: 26891,
              38585: 23167,
              38586: 23064,
              38587: 20901,
              38588: 21517,
              38589: 21629,
              38590: 26126,
              38591: 30431,
              38592: 36855,
              38593: 37528,
              38594: 40180,
              38595: 23018,
              38596: 29277,
              38597: 28357,
              38598: 20813,
              38599: 26825,
              38600: 32191,
              38601: 32236,
              38602: 38754,
              38603: 40634,
              38604: 25720,
              38605: 27169,
              38606: 33538,
              38607: 22916,
              38608: 23391,
              38609: 27611,
              38610: 29467,
              38611: 30450,
              38612: 32178,
              38613: 32791,
              38614: 33945,
              38615: 20786,
              38616: 26408,
              38617: 40665,
              38618: 30446,
              38619: 26466,
              38620: 21247,
              38621: 39173,
              38622: 23588,
              38623: 25147,
              38624: 31870,
              38625: 36016,
              38626: 21839,
              38627: 24758,
              38628: 32011,
              38629: 38272,
              38630: 21249,
              38631: 20063,
              38632: 20918,
              38633: 22812,
              38634: 29242,
              38635: 32822,
              38636: 37326,
              38637: 24357,
              38638: 30690,
              38639: 21380,
              38640: 24441,
              38641: 32004,
              38642: 34220,
              38643: 35379,
              38644: 36493,
              38645: 38742,
              38646: 26611,
              38647: 34222,
              38648: 37971,
              38649: 24841,
              38650: 24840,
              38651: 27833,
              38652: 30290,
              38720: 35565,
              38721: 36664,
              38722: 21807,
              38723: 20305,
              38724: 20778,
              38725: 21191,
              38726: 21451,
              38727: 23461,
              38728: 24189,
              38729: 24736,
              38730: 24962,
              38731: 25558,
              38732: 26377,
              38733: 26586,
              38734: 28263,
              38735: 28044,
              38736: 29494,
              38737: 29495,
              38738: 30001,
              38739: 31056,
              38740: 35029,
              38741: 35480,
              38742: 36938,
              38743: 37009,
              38744: 37109,
              38745: 38596,
              38746: 34701,
              38747: 22805,
              38748: 20104,
              38749: 20313,
              38750: 19982,
              38751: 35465,
              38752: 36671,
              38753: 38928,
              38754: 20653,
              38755: 24188,
              38756: 22934,
              38757: 23481,
              38758: 24248,
              38759: 25562,
              38760: 25594,
              38761: 25793,
              38762: 26332,
              38763: 26954,
              38764: 27096,
              38765: 27915,
              38766: 28342,
              38767: 29076,
              38768: 29992,
              38769: 31407,
              38770: 32650,
              38771: 32768,
              38772: 33865,
              38773: 33993,
              38774: 35201,
              38775: 35617,
              38776: 36362,
              38777: 36965,
              38778: 38525,
              38779: 39178,
              38780: 24958,
              38781: 25233,
              38782: 27442,
              38784: 27779,
              38785: 28020,
              38786: 32716,
              38787: 32764,
              38788: 28096,
              38789: 32645,
              38790: 34746,
              38791: 35064,
              38792: 26469,
              38793: 33713,
              38794: 38972,
              38795: 38647,
              38796: 27931,
              38797: 32097,
              38798: 33853,
              38799: 37226,
              38800: 20081,
              38801: 21365,
              38802: 23888,
              38803: 27396,
              38804: 28651,
              38805: 34253,
              38806: 34349,
              38807: 35239,
              38808: 21033,
              38809: 21519,
              38810: 23653,
              38811: 26446,
              38812: 26792,
              38813: 29702,
              38814: 29827,
              38815: 30178,
              38816: 35023,
              38817: 35041,
              38818: 37324,
              38819: 38626,
              38820: 38520,
              38821: 24459,
              38822: 29575,
              38823: 31435,
              38824: 33870,
              38825: 25504,
              38826: 30053,
              38827: 21129,
              38828: 27969,
              38829: 28316,
              38830: 29705,
              38831: 30041,
              38832: 30827,
              38833: 31890,
              38834: 38534,
              38835: 31452,
              38836: 40845,
              38837: 20406,
              38838: 24942,
              38839: 26053,
              38840: 34396,
              38841: 20102,
              38842: 20142,
              38843: 20698,
              38844: 20001,
              38845: 20940,
              38846: 23534,
              38847: 26009,
              38848: 26753,
              38849: 28092,
              38850: 29471,
              38851: 30274,
              38852: 30637,
              38853: 31260,
              38854: 31975,
              38855: 33391,
              38856: 35538,
              38857: 36988,
              38858: 37327,
              38859: 38517,
              38860: 38936,
              38861: 21147,
              38862: 32209,
              38863: 20523,
              38864: 21400,
              38865: 26519,
              38866: 28107,
              38867: 29136,
              38868: 29747,
              38869: 33256,
              38870: 36650,
              38871: 38563,
              38872: 40023,
              38873: 40607,
              38874: 29792,
              38875: 22593,
              38876: 28057,
              38877: 32047,
              38878: 39006,
              38879: 20196,
              38880: 20278,
              38881: 20363,
              38882: 20919,
              38883: 21169,
              38884: 23994,
              38885: 24604,
              38886: 29618,
              38887: 31036,
              38888: 33491,
              38889: 37428,
              38890: 38583,
              38891: 38646,
              38892: 38666,
              38893: 40599,
              38894: 40802,
              38895: 26278,
              38896: 27508,
              38897: 21015,
              38898: 21155,
              38899: 28872,
              38900: 35010,
              38901: 24265,
              38902: 24651,
              38903: 24976,
              38904: 28451,
              38905: 29001,
              38906: 31806,
              38907: 32244,
              38908: 32879,
              38976: 34030,
              38977: 36899,
              38978: 37676,
              38979: 21570,
              38980: 39791,
              38981: 27347,
              38982: 28809,
              38983: 36034,
              38984: 36335,
              38985: 38706,
              38986: 21172,
              38987: 23105,
              38988: 24266,
              38989: 24324,
              38990: 26391,
              38991: 27004,
              38992: 27028,
              38993: 28010,
              38994: 28431,
              38995: 29282,
              38996: 29436,
              38997: 31725,
              38998: 32769,
              38999: 32894,
              39e3: 34635,
              39001: 37070,
              39002: 20845,
              39003: 40595,
              39004: 31108,
              39005: 32907,
              39006: 37682,
              39007: 35542,
              39008: 20525,
              39009: 21644,
              39010: 35441,
              39011: 27498,
              39012: 36036,
              39013: 33031,
              39014: 24785,
              39015: 26528,
              39016: 40434,
              39017: 20121,
              39018: 20120,
              39019: 39952,
              39020: 35435,
              39021: 34241,
              39022: 34152,
              39023: 26880,
              39024: 28286,
              39025: 30871,
              39026: 33109,
              39071: 24332,
              39072: 19984,
              39073: 19989,
              39074: 20010,
              39075: 20017,
              39076: 20022,
              39077: 20028,
              39078: 20031,
              39079: 20034,
              39080: 20054,
              39081: 20056,
              39082: 20098,
              39083: 20101,
              39084: 35947,
              39085: 20106,
              39086: 33298,
              39087: 24333,
              39088: 20110,
              39089: 20126,
              39090: 20127,
              39091: 20128,
              39092: 20130,
              39093: 20144,
              39094: 20147,
              39095: 20150,
              39096: 20174,
              39097: 20173,
              39098: 20164,
              39099: 20166,
              39100: 20162,
              39101: 20183,
              39102: 20190,
              39103: 20205,
              39104: 20191,
              39105: 20215,
              39106: 20233,
              39107: 20314,
              39108: 20272,
              39109: 20315,
              39110: 20317,
              39111: 20311,
              39112: 20295,
              39113: 20342,
              39114: 20360,
              39115: 20367,
              39116: 20376,
              39117: 20347,
              39118: 20329,
              39119: 20336,
              39120: 20369,
              39121: 20335,
              39122: 20358,
              39123: 20374,
              39124: 20760,
              39125: 20436,
              39126: 20447,
              39127: 20430,
              39128: 20440,
              39129: 20443,
              39130: 20433,
              39131: 20442,
              39132: 20432,
              39133: 20452,
              39134: 20453,
              39135: 20506,
              39136: 20520,
              39137: 20500,
              39138: 20522,
              39139: 20517,
              39140: 20485,
              39141: 20252,
              39142: 20470,
              39143: 20513,
              39144: 20521,
              39145: 20524,
              39146: 20478,
              39147: 20463,
              39148: 20497,
              39149: 20486,
              39150: 20547,
              39151: 20551,
              39152: 26371,
              39153: 20565,
              39154: 20560,
              39155: 20552,
              39156: 20570,
              39157: 20566,
              39158: 20588,
              39159: 20600,
              39160: 20608,
              39161: 20634,
              39162: 20613,
              39163: 20660,
              39164: 20658,
              39232: 20681,
              39233: 20682,
              39234: 20659,
              39235: 20674,
              39236: 20694,
              39237: 20702,
              39238: 20709,
              39239: 20717,
              39240: 20707,
              39241: 20718,
              39242: 20729,
              39243: 20725,
              39244: 20745,
              39245: 20737,
              39246: 20738,
              39247: 20758,
              39248: 20757,
              39249: 20756,
              39250: 20762,
              39251: 20769,
              39252: 20794,
              39253: 20791,
              39254: 20796,
              39255: 20795,
              39256: 20799,
              39257: 20800,
              39258: 20818,
              39259: 20812,
              39260: 20820,
              39261: 20834,
              39262: 31480,
              39263: 20841,
              39264: 20842,
              39265: 20846,
              39266: 20864,
              39267: 20866,
              39268: 22232,
              39269: 20876,
              39270: 20873,
              39271: 20879,
              39272: 20881,
              39273: 20883,
              39274: 20885,
              39275: 20886,
              39276: 20900,
              39277: 20902,
              39278: 20898,
              39279: 20905,
              39280: 20906,
              39281: 20907,
              39282: 20915,
              39283: 20913,
              39284: 20914,
              39285: 20912,
              39286: 20917,
              39287: 20925,
              39288: 20933,
              39289: 20937,
              39290: 20955,
              39291: 20960,
              39292: 34389,
              39293: 20969,
              39294: 20973,
              39296: 20976,
              39297: 20981,
              39298: 20990,
              39299: 20996,
              39300: 21003,
              39301: 21012,
              39302: 21006,
              39303: 21031,
              39304: 21034,
              39305: 21038,
              39306: 21043,
              39307: 21049,
              39308: 21071,
              39309: 21060,
              39310: 21067,
              39311: 21068,
              39312: 21086,
              39313: 21076,
              39314: 21098,
              39315: 21108,
              39316: 21097,
              39317: 21107,
              39318: 21119,
              39319: 21117,
              39320: 21133,
              39321: 21140,
              39322: 21138,
              39323: 21105,
              39324: 21128,
              39325: 21137,
              39326: 36776,
              39327: 36775,
              39328: 21164,
              39329: 21165,
              39330: 21180,
              39331: 21173,
              39332: 21185,
              39333: 21197,
              39334: 21207,
              39335: 21214,
              39336: 21219,
              39337: 21222,
              39338: 39149,
              39339: 21216,
              39340: 21235,
              39341: 21237,
              39342: 21240,
              39343: 21241,
              39344: 21254,
              39345: 21256,
              39346: 30008,
              39347: 21261,
              39348: 21264,
              39349: 21263,
              39350: 21269,
              39351: 21274,
              39352: 21283,
              39353: 21295,
              39354: 21297,
              39355: 21299,
              39356: 21304,
              39357: 21312,
              39358: 21318,
              39359: 21317,
              39360: 19991,
              39361: 21321,
              39362: 21325,
              39363: 20950,
              39364: 21342,
              39365: 21353,
              39366: 21358,
              39367: 22808,
              39368: 21371,
              39369: 21367,
              39370: 21378,
              39371: 21398,
              39372: 21408,
              39373: 21414,
              39374: 21413,
              39375: 21422,
              39376: 21424,
              39377: 21430,
              39378: 21443,
              39379: 31762,
              39380: 38617,
              39381: 21471,
              39382: 26364,
              39383: 29166,
              39384: 21486,
              39385: 21480,
              39386: 21485,
              39387: 21498,
              39388: 21505,
              39389: 21565,
              39390: 21568,
              39391: 21548,
              39392: 21549,
              39393: 21564,
              39394: 21550,
              39395: 21558,
              39396: 21545,
              39397: 21533,
              39398: 21582,
              39399: 21647,
              39400: 21621,
              39401: 21646,
              39402: 21599,
              39403: 21617,
              39404: 21623,
              39405: 21616,
              39406: 21650,
              39407: 21627,
              39408: 21632,
              39409: 21622,
              39410: 21636,
              39411: 21648,
              39412: 21638,
              39413: 21703,
              39414: 21666,
              39415: 21688,
              39416: 21669,
              39417: 21676,
              39418: 21700,
              39419: 21704,
              39420: 21672,
              39488: 21675,
              39489: 21698,
              39490: 21668,
              39491: 21694,
              39492: 21692,
              39493: 21720,
              39494: 21733,
              39495: 21734,
              39496: 21775,
              39497: 21780,
              39498: 21757,
              39499: 21742,
              39500: 21741,
              39501: 21754,
              39502: 21730,
              39503: 21817,
              39504: 21824,
              39505: 21859,
              39506: 21836,
              39507: 21806,
              39508: 21852,
              39509: 21829,
              39510: 21846,
              39511: 21847,
              39512: 21816,
              39513: 21811,
              39514: 21853,
              39515: 21913,
              39516: 21888,
              39517: 21679,
              39518: 21898,
              39519: 21919,
              39520: 21883,
              39521: 21886,
              39522: 21912,
              39523: 21918,
              39524: 21934,
              39525: 21884,
              39526: 21891,
              39527: 21929,
              39528: 21895,
              39529: 21928,
              39530: 21978,
              39531: 21957,
              39532: 21983,
              39533: 21956,
              39534: 21980,
              39535: 21988,
              39536: 21972,
              39537: 22036,
              39538: 22007,
              39539: 22038,
              39540: 22014,
              39541: 22013,
              39542: 22043,
              39543: 22009,
              39544: 22094,
              39545: 22096,
              39546: 29151,
              39547: 22068,
              39548: 22070,
              39549: 22066,
              39550: 22072,
              39552: 22123,
              39553: 22116,
              39554: 22063,
              39555: 22124,
              39556: 22122,
              39557: 22150,
              39558: 22144,
              39559: 22154,
              39560: 22176,
              39561: 22164,
              39562: 22159,
              39563: 22181,
              39564: 22190,
              39565: 22198,
              39566: 22196,
              39567: 22210,
              39568: 22204,
              39569: 22209,
              39570: 22211,
              39571: 22208,
              39572: 22216,
              39573: 22222,
              39574: 22225,
              39575: 22227,
              39576: 22231,
              39577: 22254,
              39578: 22265,
              39579: 22272,
              39580: 22271,
              39581: 22276,
              39582: 22281,
              39583: 22280,
              39584: 22283,
              39585: 22285,
              39586: 22291,
              39587: 22296,
              39588: 22294,
              39589: 21959,
              39590: 22300,
              39591: 22310,
              39592: 22327,
              39593: 22328,
              39594: 22350,
              39595: 22331,
              39596: 22336,
              39597: 22351,
              39598: 22377,
              39599: 22464,
              39600: 22408,
              39601: 22369,
              39602: 22399,
              39603: 22409,
              39604: 22419,
              39605: 22432,
              39606: 22451,
              39607: 22436,
              39608: 22442,
              39609: 22448,
              39610: 22467,
              39611: 22470,
              39612: 22484,
              39613: 22482,
              39614: 22483,
              39615: 22538,
              39616: 22486,
              39617: 22499,
              39618: 22539,
              39619: 22553,
              39620: 22557,
              39621: 22642,
              39622: 22561,
              39623: 22626,
              39624: 22603,
              39625: 22640,
              39626: 27584,
              39627: 22610,
              39628: 22589,
              39629: 22649,
              39630: 22661,
              39631: 22713,
              39632: 22687,
              39633: 22699,
              39634: 22714,
              39635: 22750,
              39636: 22715,
              39637: 22712,
              39638: 22702,
              39639: 22725,
              39640: 22739,
              39641: 22737,
              39642: 22743,
              39643: 22745,
              39644: 22744,
              39645: 22757,
              39646: 22748,
              39647: 22756,
              39648: 22751,
              39649: 22767,
              39650: 22778,
              39651: 22777,
              39652: 22779,
              39653: 22780,
              39654: 22781,
              39655: 22786,
              39656: 22794,
              39657: 22800,
              39658: 22811,
              39659: 26790,
              39660: 22821,
              39661: 22828,
              39662: 22829,
              39663: 22834,
              39664: 22840,
              39665: 22846,
              39666: 31442,
              39667: 22869,
              39668: 22864,
              39669: 22862,
              39670: 22874,
              39671: 22872,
              39672: 22882,
              39673: 22880,
              39674: 22887,
              39675: 22892,
              39676: 22889,
              39744: 22904,
              39745: 22913,
              39746: 22941,
              39747: 20318,
              39748: 20395,
              39749: 22947,
              39750: 22962,
              39751: 22982,
              39752: 23016,
              39753: 23004,
              39754: 22925,
              39755: 23001,
              39756: 23002,
              39757: 23077,
              39758: 23071,
              39759: 23057,
              39760: 23068,
              39761: 23049,
              39762: 23066,
              39763: 23104,
              39764: 23148,
              39765: 23113,
              39766: 23093,
              39767: 23094,
              39768: 23138,
              39769: 23146,
              39770: 23194,
              39771: 23228,
              39772: 23230,
              39773: 23243,
              39774: 23234,
              39775: 23229,
              39776: 23267,
              39777: 23255,
              39778: 23270,
              39779: 23273,
              39780: 23254,
              39781: 23290,
              39782: 23291,
              39783: 23308,
              39784: 23307,
              39785: 23318,
              39786: 23346,
              39787: 23248,
              39788: 23338,
              39789: 23350,
              39790: 23358,
              39791: 23363,
              39792: 23365,
              39793: 23360,
              39794: 23377,
              39795: 23381,
              39796: 23386,
              39797: 23387,
              39798: 23397,
              39799: 23401,
              39800: 23408,
              39801: 23411,
              39802: 23413,
              39803: 23416,
              39804: 25992,
              39805: 23418,
              39806: 23424,
              39808: 23427,
              39809: 23462,
              39810: 23480,
              39811: 23491,
              39812: 23495,
              39813: 23497,
              39814: 23508,
              39815: 23504,
              39816: 23524,
              39817: 23526,
              39818: 23522,
              39819: 23518,
              39820: 23525,
              39821: 23531,
              39822: 23536,
              39823: 23542,
              39824: 23539,
              39825: 23557,
              39826: 23559,
              39827: 23560,
              39828: 23565,
              39829: 23571,
              39830: 23584,
              39831: 23586,
              39832: 23592,
              39833: 23608,
              39834: 23609,
              39835: 23617,
              39836: 23622,
              39837: 23630,
              39838: 23635,
              39839: 23632,
              39840: 23631,
              39841: 23409,
              39842: 23660,
              39843: 23662,
              39844: 20066,
              39845: 23670,
              39846: 23673,
              39847: 23692,
              39848: 23697,
              39849: 23700,
              39850: 22939,
              39851: 23723,
              39852: 23739,
              39853: 23734,
              39854: 23740,
              39855: 23735,
              39856: 23749,
              39857: 23742,
              39858: 23751,
              39859: 23769,
              39860: 23785,
              39861: 23805,
              39862: 23802,
              39863: 23789,
              39864: 23948,
              39865: 23786,
              39866: 23819,
              39867: 23829,
              39868: 23831,
              39869: 23900,
              39870: 23839,
              39871: 23835,
              39872: 23825,
              39873: 23828,
              39874: 23842,
              39875: 23834,
              39876: 23833,
              39877: 23832,
              39878: 23884,
              39879: 23890,
              39880: 23886,
              39881: 23883,
              39882: 23916,
              39883: 23923,
              39884: 23926,
              39885: 23943,
              39886: 23940,
              39887: 23938,
              39888: 23970,
              39889: 23965,
              39890: 23980,
              39891: 23982,
              39892: 23997,
              39893: 23952,
              39894: 23991,
              39895: 23996,
              39896: 24009,
              39897: 24013,
              39898: 24019,
              39899: 24018,
              39900: 24022,
              39901: 24027,
              39902: 24043,
              39903: 24050,
              39904: 24053,
              39905: 24075,
              39906: 24090,
              39907: 24089,
              39908: 24081,
              39909: 24091,
              39910: 24118,
              39911: 24119,
              39912: 24132,
              39913: 24131,
              39914: 24128,
              39915: 24142,
              39916: 24151,
              39917: 24148,
              39918: 24159,
              39919: 24162,
              39920: 24164,
              39921: 24135,
              39922: 24181,
              39923: 24182,
              39924: 24186,
              39925: 40636,
              39926: 24191,
              39927: 24224,
              39928: 24257,
              39929: 24258,
              39930: 24264,
              39931: 24272,
              39932: 24271,
              4e4: 24278,
              40001: 24291,
              40002: 24285,
              40003: 24282,
              40004: 24283,
              40005: 24290,
              40006: 24289,
              40007: 24296,
              40008: 24297,
              40009: 24300,
              40010: 24305,
              40011: 24307,
              40012: 24304,
              40013: 24308,
              40014: 24312,
              40015: 24318,
              40016: 24323,
              40017: 24329,
              40018: 24413,
              40019: 24412,
              40020: 24331,
              40021: 24337,
              40022: 24342,
              40023: 24361,
              40024: 24365,
              40025: 24376,
              40026: 24385,
              40027: 24392,
              40028: 24396,
              40029: 24398,
              40030: 24367,
              40031: 24401,
              40032: 24406,
              40033: 24407,
              40034: 24409,
              40035: 24417,
              40036: 24429,
              40037: 24435,
              40038: 24439,
              40039: 24451,
              40040: 24450,
              40041: 24447,
              40042: 24458,
              40043: 24456,
              40044: 24465,
              40045: 24455,
              40046: 24478,
              40047: 24473,
              40048: 24472,
              40049: 24480,
              40050: 24488,
              40051: 24493,
              40052: 24508,
              40053: 24534,
              40054: 24571,
              40055: 24548,
              40056: 24568,
              40057: 24561,
              40058: 24541,
              40059: 24755,
              40060: 24575,
              40061: 24609,
              40062: 24672,
              40064: 24601,
              40065: 24592,
              40066: 24617,
              40067: 24590,
              40068: 24625,
              40069: 24603,
              40070: 24597,
              40071: 24619,
              40072: 24614,
              40073: 24591,
              40074: 24634,
              40075: 24666,
              40076: 24641,
              40077: 24682,
              40078: 24695,
              40079: 24671,
              40080: 24650,
              40081: 24646,
              40082: 24653,
              40083: 24675,
              40084: 24643,
              40085: 24676,
              40086: 24642,
              40087: 24684,
              40088: 24683,
              40089: 24665,
              40090: 24705,
              40091: 24717,
              40092: 24807,
              40093: 24707,
              40094: 24730,
              40095: 24708,
              40096: 24731,
              40097: 24726,
              40098: 24727,
              40099: 24722,
              40100: 24743,
              40101: 24715,
              40102: 24801,
              40103: 24760,
              40104: 24800,
              40105: 24787,
              40106: 24756,
              40107: 24560,
              40108: 24765,
              40109: 24774,
              40110: 24757,
              40111: 24792,
              40112: 24909,
              40113: 24853,
              40114: 24838,
              40115: 24822,
              40116: 24823,
              40117: 24832,
              40118: 24820,
              40119: 24826,
              40120: 24835,
              40121: 24865,
              40122: 24827,
              40123: 24817,
              40124: 24845,
              40125: 24846,
              40126: 24903,
              40127: 24894,
              40128: 24872,
              40129: 24871,
              40130: 24906,
              40131: 24895,
              40132: 24892,
              40133: 24876,
              40134: 24884,
              40135: 24893,
              40136: 24898,
              40137: 24900,
              40138: 24947,
              40139: 24951,
              40140: 24920,
              40141: 24921,
              40142: 24922,
              40143: 24939,
              40144: 24948,
              40145: 24943,
              40146: 24933,
              40147: 24945,
              40148: 24927,
              40149: 24925,
              40150: 24915,
              40151: 24949,
              40152: 24985,
              40153: 24982,
              40154: 24967,
              40155: 25004,
              40156: 24980,
              40157: 24986,
              40158: 24970,
              40159: 24977,
              40160: 25003,
              40161: 25006,
              40162: 25036,
              40163: 25034,
              40164: 25033,
              40165: 25079,
              40166: 25032,
              40167: 25027,
              40168: 25030,
              40169: 25018,
              40170: 25035,
              40171: 32633,
              40172: 25037,
              40173: 25062,
              40174: 25059,
              40175: 25078,
              40176: 25082,
              40177: 25076,
              40178: 25087,
              40179: 25085,
              40180: 25084,
              40181: 25086,
              40182: 25088,
              40183: 25096,
              40184: 25097,
              40185: 25101,
              40186: 25100,
              40187: 25108,
              40188: 25115,
              40256: 25118,
              40257: 25121,
              40258: 25130,
              40259: 25134,
              40260: 25136,
              40261: 25138,
              40262: 25139,
              40263: 25153,
              40264: 25166,
              40265: 25182,
              40266: 25187,
              40267: 25179,
              40268: 25184,
              40269: 25192,
              40270: 25212,
              40271: 25218,
              40272: 25225,
              40273: 25214,
              40274: 25234,
              40275: 25235,
              40276: 25238,
              40277: 25300,
              40278: 25219,
              40279: 25236,
              40280: 25303,
              40281: 25297,
              40282: 25275,
              40283: 25295,
              40284: 25343,
              40285: 25286,
              40286: 25812,
              40287: 25288,
              40288: 25308,
              40289: 25292,
              40290: 25290,
              40291: 25282,
              40292: 25287,
              40293: 25243,
              40294: 25289,
              40295: 25356,
              40296: 25326,
              40297: 25329,
              40298: 25383,
              40299: 25346,
              40300: 25352,
              40301: 25327,
              40302: 25333,
              40303: 25424,
              40304: 25406,
              40305: 25421,
              40306: 25628,
              40307: 25423,
              40308: 25494,
              40309: 25486,
              40310: 25472,
              40311: 25515,
              40312: 25462,
              40313: 25507,
              40314: 25487,
              40315: 25481,
              40316: 25503,
              40317: 25525,
              40318: 25451,
              40320: 25449,
              40321: 25534,
              40322: 25577,
              40323: 25536,
              40324: 25542,
              40325: 25571,
              40326: 25545,
              40327: 25554,
              40328: 25590,
              40329: 25540,
              40330: 25622,
              40331: 25652,
              40332: 25606,
              40333: 25619,
              40334: 25638,
              40335: 25654,
              40336: 25885,
              40337: 25623,
              40338: 25640,
              40339: 25615,
              40340: 25703,
              40341: 25711,
              40342: 25718,
              40343: 25678,
              40344: 25898,
              40345: 25749,
              40346: 25747,
              40347: 25765,
              40348: 25769,
              40349: 25736,
              40350: 25788,
              40351: 25818,
              40352: 25810,
              40353: 25797,
              40354: 25799,
              40355: 25787,
              40356: 25816,
              40357: 25794,
              40358: 25841,
              40359: 25831,
              40360: 33289,
              40361: 25824,
              40362: 25825,
              40363: 25260,
              40364: 25827,
              40365: 25839,
              40366: 25900,
              40367: 25846,
              40368: 25844,
              40369: 25842,
              40370: 25850,
              40371: 25856,
              40372: 25853,
              40373: 25880,
              40374: 25884,
              40375: 25861,
              40376: 25892,
              40377: 25891,
              40378: 25899,
              40379: 25908,
              40380: 25909,
              40381: 25911,
              40382: 25910,
              40383: 25912,
              40384: 30027,
              40385: 25928,
              40386: 25942,
              40387: 25941,
              40388: 25933,
              40389: 25944,
              40390: 25950,
              40391: 25949,
              40392: 25970,
              40393: 25976,
              40394: 25986,
              40395: 25987,
              40396: 35722,
              40397: 26011,
              40398: 26015,
              40399: 26027,
              40400: 26039,
              40401: 26051,
              40402: 26054,
              40403: 26049,
              40404: 26052,
              40405: 26060,
              40406: 26066,
              40407: 26075,
              40408: 26073,
              40409: 26080,
              40410: 26081,
              40411: 26097,
              40412: 26482,
              40413: 26122,
              40414: 26115,
              40415: 26107,
              40416: 26483,
              40417: 26165,
              40418: 26166,
              40419: 26164,
              40420: 26140,
              40421: 26191,
              40422: 26180,
              40423: 26185,
              40424: 26177,
              40425: 26206,
              40426: 26205,
              40427: 26212,
              40428: 26215,
              40429: 26216,
              40430: 26207,
              40431: 26210,
              40432: 26224,
              40433: 26243,
              40434: 26248,
              40435: 26254,
              40436: 26249,
              40437: 26244,
              40438: 26264,
              40439: 26269,
              40440: 26305,
              40441: 26297,
              40442: 26313,
              40443: 26302,
              40444: 26300,
              40512: 26308,
              40513: 26296,
              40514: 26326,
              40515: 26330,
              40516: 26336,
              40517: 26175,
              40518: 26342,
              40519: 26345,
              40520: 26352,
              40521: 26357,
              40522: 26359,
              40523: 26383,
              40524: 26390,
              40525: 26398,
              40526: 26406,
              40527: 26407,
              40528: 38712,
              40529: 26414,
              40530: 26431,
              40531: 26422,
              40532: 26433,
              40533: 26424,
              40534: 26423,
              40535: 26438,
              40536: 26462,
              40537: 26464,
              40538: 26457,
              40539: 26467,
              40540: 26468,
              40541: 26505,
              40542: 26480,
              40543: 26537,
              40544: 26492,
              40545: 26474,
              40546: 26508,
              40547: 26507,
              40548: 26534,
              40549: 26529,
              40550: 26501,
              40551: 26551,
              40552: 26607,
              40553: 26548,
              40554: 26604,
              40555: 26547,
              40556: 26601,
              40557: 26552,
              40558: 26596,
              40559: 26590,
              40560: 26589,
              40561: 26594,
              40562: 26606,
              40563: 26553,
              40564: 26574,
              40565: 26566,
              40566: 26599,
              40567: 27292,
              40568: 26654,
              40569: 26694,
              40570: 26665,
              40571: 26688,
              40572: 26701,
              40573: 26674,
              40574: 26702,
              40576: 26803,
              40577: 26667,
              40578: 26713,
              40579: 26723,
              40580: 26743,
              40581: 26751,
              40582: 26783,
              40583: 26767,
              40584: 26797,
              40585: 26772,
              40586: 26781,
              40587: 26779,
              40588: 26755,
              40589: 27310,
              40590: 26809,
              40591: 26740,
              40592: 26805,
              40593: 26784,
              40594: 26810,
              40595: 26895,
              40596: 26765,
              40597: 26750,
              40598: 26881,
              40599: 26826,
              40600: 26888,
              40601: 26840,
              40602: 26914,
              40603: 26918,
              40604: 26849,
              40605: 26892,
              40606: 26829,
              40607: 26836,
              40608: 26855,
              40609: 26837,
              40610: 26934,
              40611: 26898,
              40612: 26884,
              40613: 26839,
              40614: 26851,
              40615: 26917,
              40616: 26873,
              40617: 26848,
              40618: 26863,
              40619: 26920,
              40620: 26922,
              40621: 26906,
              40622: 26915,
              40623: 26913,
              40624: 26822,
              40625: 27001,
              40626: 26999,
              40627: 26972,
              40628: 27e3,
              40629: 26987,
              40630: 26964,
              40631: 27006,
              40632: 26990,
              40633: 26937,
              40634: 26996,
              40635: 26941,
              40636: 26969,
              40637: 26928,
              40638: 26977,
              40639: 26974,
              40640: 26973,
              40641: 27009,
              40642: 26986,
              40643: 27058,
              40644: 27054,
              40645: 27088,
              40646: 27071,
              40647: 27073,
              40648: 27091,
              40649: 27070,
              40650: 27086,
              40651: 23528,
              40652: 27082,
              40653: 27101,
              40654: 27067,
              40655: 27075,
              40656: 27047,
              40657: 27182,
              40658: 27025,
              40659: 27040,
              40660: 27036,
              40661: 27029,
              40662: 27060,
              40663: 27102,
              40664: 27112,
              40665: 27138,
              40666: 27163,
              40667: 27135,
              40668: 27402,
              40669: 27129,
              40670: 27122,
              40671: 27111,
              40672: 27141,
              40673: 27057,
              40674: 27166,
              40675: 27117,
              40676: 27156,
              40677: 27115,
              40678: 27146,
              40679: 27154,
              40680: 27329,
              40681: 27171,
              40682: 27155,
              40683: 27204,
              40684: 27148,
              40685: 27250,
              40686: 27190,
              40687: 27256,
              40688: 27207,
              40689: 27234,
              40690: 27225,
              40691: 27238,
              40692: 27208,
              40693: 27192,
              40694: 27170,
              40695: 27280,
              40696: 27277,
              40697: 27296,
              40698: 27268,
              40699: 27298,
              40700: 27299,
              40768: 27287,
              40769: 34327,
              40770: 27323,
              40771: 27331,
              40772: 27330,
              40773: 27320,
              40774: 27315,
              40775: 27308,
              40776: 27358,
              40777: 27345,
              40778: 27359,
              40779: 27306,
              40780: 27354,
              40781: 27370,
              40782: 27387,
              40783: 27397,
              40784: 34326,
              40785: 27386,
              40786: 27410,
              40787: 27414,
              40788: 39729,
              40789: 27423,
              40790: 27448,
              40791: 27447,
              40792: 30428,
              40793: 27449,
              40794: 39150,
              40795: 27463,
              40796: 27459,
              40797: 27465,
              40798: 27472,
              40799: 27481,
              40800: 27476,
              40801: 27483,
              40802: 27487,
              40803: 27489,
              40804: 27512,
              40805: 27513,
              40806: 27519,
              40807: 27520,
              40808: 27524,
              40809: 27523,
              40810: 27533,
              40811: 27544,
              40812: 27541,
              40813: 27550,
              40814: 27556,
              40815: 27562,
              40816: 27563,
              40817: 27567,
              40818: 27570,
              40819: 27569,
              40820: 27571,
              40821: 27575,
              40822: 27580,
              40823: 27590,
              40824: 27595,
              40825: 27603,
              40826: 27615,
              40827: 27628,
              40828: 27627,
              40829: 27635,
              40830: 27631,
              40832: 40638,
              40833: 27656,
              40834: 27667,
              40835: 27668,
              40836: 27675,
              40837: 27684,
              40838: 27683,
              40839: 27742,
              40840: 27733,
              40841: 27746,
              40842: 27754,
              40843: 27778,
              40844: 27789,
              40845: 27802,
              40846: 27777,
              40847: 27803,
              40848: 27774,
              40849: 27752,
              40850: 27763,
              40851: 27794,
              40852: 27792,
              40853: 27844,
              40854: 27889,
              40855: 27859,
              40856: 27837,
              40857: 27863,
              40858: 27845,
              40859: 27869,
              40860: 27822,
              40861: 27825,
              40862: 27838,
              40863: 27834,
              40864: 27867,
              40865: 27887,
              40866: 27865,
              40867: 27882,
              40868: 27935,
              40869: 34893,
              40870: 27958,
              40871: 27947,
              40872: 27965,
              40873: 27960,
              40874: 27929,
              40875: 27957,
              40876: 27955,
              40877: 27922,
              40878: 27916,
              40879: 28003,
              40880: 28051,
              40881: 28004,
              40882: 27994,
              40883: 28025,
              40884: 27993,
              40885: 28046,
              40886: 28053,
              40887: 28644,
              40888: 28037,
              40889: 28153,
              40890: 28181,
              40891: 28170,
              40892: 28085,
              40893: 28103,
              40894: 28134,
              40895: 28088,
              40896: 28102,
              40897: 28140,
              40898: 28126,
              40899: 28108,
              40900: 28136,
              40901: 28114,
              40902: 28101,
              40903: 28154,
              40904: 28121,
              40905: 28132,
              40906: 28117,
              40907: 28138,
              40908: 28142,
              40909: 28205,
              40910: 28270,
              40911: 28206,
              40912: 28185,
              40913: 28274,
              40914: 28255,
              40915: 28222,
              40916: 28195,
              40917: 28267,
              40918: 28203,
              40919: 28278,
              40920: 28237,
              40921: 28191,
              40922: 28227,
              40923: 28218,
              40924: 28238,
              40925: 28196,
              40926: 28415,
              40927: 28189,
              40928: 28216,
              40929: 28290,
              40930: 28330,
              40931: 28312,
              40932: 28361,
              40933: 28343,
              40934: 28371,
              40935: 28349,
              40936: 28335,
              40937: 28356,
              40938: 28338,
              40939: 28372,
              40940: 28373,
              40941: 28303,
              40942: 28325,
              40943: 28354,
              40944: 28319,
              40945: 28481,
              40946: 28433,
              40947: 28748,
              40948: 28396,
              40949: 28408,
              40950: 28414,
              40951: 28479,
              40952: 28402,
              40953: 28465,
              40954: 28399,
              40955: 28466,
              40956: 28364,
              161: 65377,
              162: 65378,
              163: 65379,
              164: 65380,
              165: 65381,
              166: 65382,
              167: 65383,
              168: 65384,
              169: 65385,
              170: 65386,
              171: 65387,
              172: 65388,
              173: 65389,
              174: 65390,
              175: 65391,
              176: 65392,
              177: 65393,
              178: 65394,
              179: 65395,
              180: 65396,
              181: 65397,
              182: 65398,
              183: 65399,
              184: 65400,
              185: 65401,
              186: 65402,
              187: 65403,
              188: 65404,
              189: 65405,
              190: 65406,
              191: 65407,
              192: 65408,
              193: 65409,
              194: 65410,
              195: 65411,
              196: 65412,
              197: 65413,
              198: 65414,
              199: 65415,
              200: 65416,
              201: 65417,
              202: 65418,
              203: 65419,
              204: 65420,
              205: 65421,
              206: 65422,
              207: 65423,
              208: 65424,
              209: 65425,
              210: 65426,
              211: 65427,
              212: 65428,
              213: 65429,
              214: 65430,
              215: 65431,
              216: 65432,
              217: 65433,
              218: 65434,
              219: 65435,
              220: 65436,
              221: 65437,
              222: 65438,
              223: 65439,
              57408: 28478,
              57409: 28435,
              57410: 28407,
              57411: 28550,
              57412: 28538,
              57413: 28536,
              57414: 28545,
              57415: 28544,
              57416: 28527,
              57417: 28507,
              57418: 28659,
              57419: 28525,
              57420: 28546,
              57421: 28540,
              57422: 28504,
              57423: 28558,
              57424: 28561,
              57425: 28610,
              57426: 28518,
              57427: 28595,
              57428: 28579,
              57429: 28577,
              57430: 28580,
              57431: 28601,
              57432: 28614,
              57433: 28586,
              57434: 28639,
              57435: 28629,
              57436: 28652,
              57437: 28628,
              57438: 28632,
              57439: 28657,
              57440: 28654,
              57441: 28635,
              57442: 28681,
              57443: 28683,
              57444: 28666,
              57445: 28689,
              57446: 28673,
              57447: 28687,
              57448: 28670,
              57449: 28699,
              57450: 28698,
              57451: 28532,
              57452: 28701,
              57453: 28696,
              57454: 28703,
              57455: 28720,
              57456: 28734,
              57457: 28722,
              57458: 28753,
              57459: 28771,
              57460: 28825,
              57461: 28818,
              57462: 28847,
              57463: 28913,
              57464: 28844,
              57465: 28856,
              57466: 28851,
              57467: 28846,
              57468: 28895,
              57469: 28875,
              57470: 28893,
              57472: 28889,
              57473: 28937,
              57474: 28925,
              57475: 28956,
              57476: 28953,
              57477: 29029,
              57478: 29013,
              57479: 29064,
              57480: 29030,
              57481: 29026,
              57482: 29004,
              57483: 29014,
              57484: 29036,
              57485: 29071,
              57486: 29179,
              57487: 29060,
              57488: 29077,
              57489: 29096,
              57490: 29100,
              57491: 29143,
              57492: 29113,
              57493: 29118,
              57494: 29138,
              57495: 29129,
              57496: 29140,
              57497: 29134,
              57498: 29152,
              57499: 29164,
              57500: 29159,
              57501: 29173,
              57502: 29180,
              57503: 29177,
              57504: 29183,
              57505: 29197,
              57506: 29200,
              57507: 29211,
              57508: 29224,
              57509: 29229,
              57510: 29228,
              57511: 29232,
              57512: 29234,
              57513: 29243,
              57514: 29244,
              57515: 29247,
              57516: 29248,
              57517: 29254,
              57518: 29259,
              57519: 29272,
              57520: 29300,
              57521: 29310,
              57522: 29314,
              57523: 29313,
              57524: 29319,
              57525: 29330,
              57526: 29334,
              57527: 29346,
              57528: 29351,
              57529: 29369,
              57530: 29362,
              57531: 29379,
              57532: 29382,
              57533: 29380,
              57534: 29390,
              57535: 29394,
              57536: 29410,
              57537: 29408,
              57538: 29409,
              57539: 29433,
              57540: 29431,
              57541: 20495,
              57542: 29463,
              57543: 29450,
              57544: 29468,
              57545: 29462,
              57546: 29469,
              57547: 29492,
              57548: 29487,
              57549: 29481,
              57550: 29477,
              57551: 29502,
              57552: 29518,
              57553: 29519,
              57554: 40664,
              57555: 29527,
              57556: 29546,
              57557: 29544,
              57558: 29552,
              57559: 29560,
              57560: 29557,
              57561: 29563,
              57562: 29562,
              57563: 29640,
              57564: 29619,
              57565: 29646,
              57566: 29627,
              57567: 29632,
              57568: 29669,
              57569: 29678,
              57570: 29662,
              57571: 29858,
              57572: 29701,
              57573: 29807,
              57574: 29733,
              57575: 29688,
              57576: 29746,
              57577: 29754,
              57578: 29781,
              57579: 29759,
              57580: 29791,
              57581: 29785,
              57582: 29761,
              57583: 29788,
              57584: 29801,
              57585: 29808,
              57586: 29795,
              57587: 29802,
              57588: 29814,
              57589: 29822,
              57590: 29835,
              57591: 29854,
              57592: 29863,
              57593: 29898,
              57594: 29903,
              57595: 29908,
              57596: 29681,
              57664: 29920,
              57665: 29923,
              57666: 29927,
              57667: 29929,
              57668: 29934,
              57669: 29938,
              57670: 29936,
              57671: 29937,
              57672: 29944,
              57673: 29943,
              57674: 29956,
              57675: 29955,
              57676: 29957,
              57677: 29964,
              57678: 29966,
              57679: 29965,
              57680: 29973,
              57681: 29971,
              57682: 29982,
              57683: 29990,
              57684: 29996,
              57685: 30012,
              57686: 30020,
              57687: 30029,
              57688: 30026,
              57689: 30025,
              57690: 30043,
              57691: 30022,
              57692: 30042,
              57693: 30057,
              57694: 30052,
              57695: 30055,
              57696: 30059,
              57697: 30061,
              57698: 30072,
              57699: 30070,
              57700: 30086,
              57701: 30087,
              57702: 30068,
              57703: 30090,
              57704: 30089,
              57705: 30082,
              57706: 30100,
              57707: 30106,
              57708: 30109,
              57709: 30117,
              57710: 30115,
              57711: 30146,
              57712: 30131,
              57713: 30147,
              57714: 30133,
              57715: 30141,
              57716: 30136,
              57717: 30140,
              57718: 30129,
              57719: 30157,
              57720: 30154,
              57721: 30162,
              57722: 30169,
              57723: 30179,
              57724: 30174,
              57725: 30206,
              57726: 30207,
              57728: 30204,
              57729: 30209,
              57730: 30192,
              57731: 30202,
              57732: 30194,
              57733: 30195,
              57734: 30219,
              57735: 30221,
              57736: 30217,
              57737: 30239,
              57738: 30247,
              57739: 30240,
              57740: 30241,
              57741: 30242,
              57742: 30244,
              57743: 30260,
              57744: 30256,
              57745: 30267,
              57746: 30279,
              57747: 30280,
              57748: 30278,
              57749: 30300,
              57750: 30296,
              57751: 30305,
              57752: 30306,
              57753: 30312,
              57754: 30313,
              57755: 30314,
              57756: 30311,
              57757: 30316,
              57758: 30320,
              57759: 30322,
              57760: 30326,
              57761: 30328,
              57762: 30332,
              57763: 30336,
              57764: 30339,
              57765: 30344,
              57766: 30347,
              57767: 30350,
              57768: 30358,
              57769: 30355,
              57770: 30361,
              57771: 30362,
              57772: 30384,
              57773: 30388,
              57774: 30392,
              57775: 30393,
              57776: 30394,
              57777: 30402,
              57778: 30413,
              57779: 30422,
              57780: 30418,
              57781: 30430,
              57782: 30433,
              57783: 30437,
              57784: 30439,
              57785: 30442,
              57786: 34351,
              57787: 30459,
              57788: 30472,
              57789: 30471,
              57790: 30468,
              57791: 30505,
              57792: 30500,
              57793: 30494,
              57794: 30501,
              57795: 30502,
              57796: 30491,
              57797: 30519,
              57798: 30520,
              57799: 30535,
              57800: 30554,
              57801: 30568,
              57802: 30571,
              57803: 30555,
              57804: 30565,
              57805: 30591,
              57806: 30590,
              57807: 30585,
              57808: 30606,
              57809: 30603,
              57810: 30609,
              57811: 30624,
              57812: 30622,
              57813: 30640,
              57814: 30646,
              57815: 30649,
              57816: 30655,
              57817: 30652,
              57818: 30653,
              57819: 30651,
              57820: 30663,
              57821: 30669,
              57822: 30679,
              57823: 30682,
              57824: 30684,
              57825: 30691,
              57826: 30702,
              57827: 30716,
              57828: 30732,
              57829: 30738,
              57830: 31014,
              57831: 30752,
              57832: 31018,
              57833: 30789,
              57834: 30862,
              57835: 30836,
              57836: 30854,
              57837: 30844,
              57838: 30874,
              57839: 30860,
              57840: 30883,
              57841: 30901,
              57842: 30890,
              57843: 30895,
              57844: 30929,
              57845: 30918,
              57846: 30923,
              57847: 30932,
              57848: 30910,
              57849: 30908,
              57850: 30917,
              57851: 30922,
              57852: 30956,
              57920: 30951,
              57921: 30938,
              57922: 30973,
              57923: 30964,
              57924: 30983,
              57925: 30994,
              57926: 30993,
              57927: 31001,
              57928: 31020,
              57929: 31019,
              57930: 31040,
              57931: 31072,
              57932: 31063,
              57933: 31071,
              57934: 31066,
              57935: 31061,
              57936: 31059,
              57937: 31098,
              57938: 31103,
              57939: 31114,
              57940: 31133,
              57941: 31143,
              57942: 40779,
              57943: 31146,
              57944: 31150,
              57945: 31155,
              57946: 31161,
              57947: 31162,
              57948: 31177,
              57949: 31189,
              57950: 31207,
              57951: 31212,
              57952: 31201,
              57953: 31203,
              57954: 31240,
              57955: 31245,
              57956: 31256,
              57957: 31257,
              57958: 31264,
              57959: 31263,
              57960: 31104,
              57961: 31281,
              57962: 31291,
              57963: 31294,
              57964: 31287,
              57965: 31299,
              57966: 31319,
              57967: 31305,
              57968: 31329,
              57969: 31330,
              57970: 31337,
              57971: 40861,
              57972: 31344,
              57973: 31353,
              57974: 31357,
              57975: 31368,
              57976: 31383,
              57977: 31381,
              57978: 31384,
              57979: 31382,
              57980: 31401,
              57981: 31432,
              57982: 31408,
              57984: 31414,
              57985: 31429,
              57986: 31428,
              57987: 31423,
              57988: 36995,
              57989: 31431,
              57990: 31434,
              57991: 31437,
              57992: 31439,
              57993: 31445,
              57994: 31443,
              57995: 31449,
              57996: 31450,
              57997: 31453,
              57998: 31457,
              57999: 31458,
              58e3: 31462,
              58001: 31469,
              58002: 31472,
              58003: 31490,
              58004: 31503,
              58005: 31498,
              58006: 31494,
              58007: 31539,
              58008: 31512,
              58009: 31513,
              58010: 31518,
              58011: 31541,
              58012: 31528,
              58013: 31542,
              58014: 31568,
              58015: 31610,
              58016: 31492,
              58017: 31565,
              58018: 31499,
              58019: 31564,
              58020: 31557,
              58021: 31605,
              58022: 31589,
              58023: 31604,
              58024: 31591,
              58025: 31600,
              58026: 31601,
              58027: 31596,
              58028: 31598,
              58029: 31645,
              58030: 31640,
              58031: 31647,
              58032: 31629,
              58033: 31644,
              58034: 31642,
              58035: 31627,
              58036: 31634,
              58037: 31631,
              58038: 31581,
              58039: 31641,
              58040: 31691,
              58041: 31681,
              58042: 31692,
              58043: 31695,
              58044: 31668,
              58045: 31686,
              58046: 31709,
              58047: 31721,
              58048: 31761,
              58049: 31764,
              58050: 31718,
              58051: 31717,
              58052: 31840,
              58053: 31744,
              58054: 31751,
              58055: 31763,
              58056: 31731,
              58057: 31735,
              58058: 31767,
              58059: 31757,
              58060: 31734,
              58061: 31779,
              58062: 31783,
              58063: 31786,
              58064: 31775,
              58065: 31799,
              58066: 31787,
              58067: 31805,
              58068: 31820,
              58069: 31811,
              58070: 31828,
              58071: 31823,
              58072: 31808,
              58073: 31824,
              58074: 31832,
              58075: 31839,
              58076: 31844,
              58077: 31830,
              58078: 31845,
              58079: 31852,
              58080: 31861,
              58081: 31875,
              58082: 31888,
              58083: 31908,
              58084: 31917,
              58085: 31906,
              58086: 31915,
              58087: 31905,
              58088: 31912,
              58089: 31923,
              58090: 31922,
              58091: 31921,
              58092: 31918,
              58093: 31929,
              58094: 31933,
              58095: 31936,
              58096: 31941,
              58097: 31938,
              58098: 31960,
              58099: 31954,
              58100: 31964,
              58101: 31970,
              58102: 39739,
              58103: 31983,
              58104: 31986,
              58105: 31988,
              58106: 31990,
              58107: 31994,
              58108: 32006,
              58176: 32002,
              58177: 32028,
              58178: 32021,
              58179: 32010,
              58180: 32069,
              58181: 32075,
              58182: 32046,
              58183: 32050,
              58184: 32063,
              58185: 32053,
              58186: 32070,
              58187: 32115,
              58188: 32086,
              58189: 32078,
              58190: 32114,
              58191: 32104,
              58192: 32110,
              58193: 32079,
              58194: 32099,
              58195: 32147,
              58196: 32137,
              58197: 32091,
              58198: 32143,
              58199: 32125,
              58200: 32155,
              58201: 32186,
              58202: 32174,
              58203: 32163,
              58204: 32181,
              58205: 32199,
              58206: 32189,
              58207: 32171,
              58208: 32317,
              58209: 32162,
              58210: 32175,
              58211: 32220,
              58212: 32184,
              58213: 32159,
              58214: 32176,
              58215: 32216,
              58216: 32221,
              58217: 32228,
              58218: 32222,
              58219: 32251,
              58220: 32242,
              58221: 32225,
              58222: 32261,
              58223: 32266,
              58224: 32291,
              58225: 32289,
              58226: 32274,
              58227: 32305,
              58228: 32287,
              58229: 32265,
              58230: 32267,
              58231: 32290,
              58232: 32326,
              58233: 32358,
              58234: 32315,
              58235: 32309,
              58236: 32313,
              58237: 32323,
              58238: 32311,
              58240: 32306,
              58241: 32314,
              58242: 32359,
              58243: 32349,
              58244: 32342,
              58245: 32350,
              58246: 32345,
              58247: 32346,
              58248: 32377,
              58249: 32362,
              58250: 32361,
              58251: 32380,
              58252: 32379,
              58253: 32387,
              58254: 32213,
              58255: 32381,
              58256: 36782,
              58257: 32383,
              58258: 32392,
              58259: 32393,
              58260: 32396,
              58261: 32402,
              58262: 32400,
              58263: 32403,
              58264: 32404,
              58265: 32406,
              58266: 32398,
              58267: 32411,
              58268: 32412,
              58269: 32568,
              58270: 32570,
              58271: 32581,
              58272: 32588,
              58273: 32589,
              58274: 32590,
              58275: 32592,
              58276: 32593,
              58277: 32597,
              58278: 32596,
              58279: 32600,
              58280: 32607,
              58281: 32608,
              58282: 32616,
              58283: 32617,
              58284: 32615,
              58285: 32632,
              58286: 32642,
              58287: 32646,
              58288: 32643,
              58289: 32648,
              58290: 32647,
              58291: 32652,
              58292: 32660,
              58293: 32670,
              58294: 32669,
              58295: 32666,
              58296: 32675,
              58297: 32687,
              58298: 32690,
              58299: 32697,
              58300: 32686,
              58301: 32694,
              58302: 32696,
              58303: 35697,
              58304: 32709,
              58305: 32710,
              58306: 32714,
              58307: 32725,
              58308: 32724,
              58309: 32737,
              58310: 32742,
              58311: 32745,
              58312: 32755,
              58313: 32761,
              58314: 39132,
              58315: 32774,
              58316: 32772,
              58317: 32779,
              58318: 32786,
              58319: 32792,
              58320: 32793,
              58321: 32796,
              58322: 32801,
              58323: 32808,
              58324: 32831,
              58325: 32827,
              58326: 32842,
              58327: 32838,
              58328: 32850,
              58329: 32856,
              58330: 32858,
              58331: 32863,
              58332: 32866,
              58333: 32872,
              58334: 32883,
              58335: 32882,
              58336: 32880,
              58337: 32886,
              58338: 32889,
              58339: 32893,
              58340: 32895,
              58341: 32900,
              58342: 32902,
              58343: 32901,
              58344: 32923,
              58345: 32915,
              58346: 32922,
              58347: 32941,
              58348: 20880,
              58349: 32940,
              58350: 32987,
              58351: 32997,
              58352: 32985,
              58353: 32989,
              58354: 32964,
              58355: 32986,
              58356: 32982,
              58357: 33033,
              58358: 33007,
              58359: 33009,
              58360: 33051,
              58361: 33065,
              58362: 33059,
              58363: 33071,
              58364: 33099,
              58432: 38539,
              58433: 33094,
              58434: 33086,
              58435: 33107,
              58436: 33105,
              58437: 33020,
              58438: 33137,
              58439: 33134,
              58440: 33125,
              58441: 33126,
              58442: 33140,
              58443: 33155,
              58444: 33160,
              58445: 33162,
              58446: 33152,
              58447: 33154,
              58448: 33184,
              58449: 33173,
              58450: 33188,
              58451: 33187,
              58452: 33119,
              58453: 33171,
              58454: 33193,
              58455: 33200,
              58456: 33205,
              58457: 33214,
              58458: 33208,
              58459: 33213,
              58460: 33216,
              58461: 33218,
              58462: 33210,
              58463: 33225,
              58464: 33229,
              58465: 33233,
              58466: 33241,
              58467: 33240,
              58468: 33224,
              58469: 33242,
              58470: 33247,
              58471: 33248,
              58472: 33255,
              58473: 33274,
              58474: 33275,
              58475: 33278,
              58476: 33281,
              58477: 33282,
              58478: 33285,
              58479: 33287,
              58480: 33290,
              58481: 33293,
              58482: 33296,
              58483: 33302,
              58484: 33321,
              58485: 33323,
              58486: 33336,
              58487: 33331,
              58488: 33344,
              58489: 33369,
              58490: 33368,
              58491: 33373,
              58492: 33370,
              58493: 33375,
              58494: 33380,
              58496: 33378,
              58497: 33384,
              58498: 33386,
              58499: 33387,
              58500: 33326,
              58501: 33393,
              58502: 33399,
              58503: 33400,
              58504: 33406,
              58505: 33421,
              58506: 33426,
              58507: 33451,
              58508: 33439,
              58509: 33467,
              58510: 33452,
              58511: 33505,
              58512: 33507,
              58513: 33503,
              58514: 33490,
              58515: 33524,
              58516: 33523,
              58517: 33530,
              58518: 33683,
              58519: 33539,
              58520: 33531,
              58521: 33529,
              58522: 33502,
              58523: 33542,
              58524: 33500,
              58525: 33545,
              58526: 33497,
              58527: 33589,
              58528: 33588,
              58529: 33558,
              58530: 33586,
              58531: 33585,
              58532: 33600,
              58533: 33593,
              58534: 33616,
              58535: 33605,
              58536: 33583,
              58537: 33579,
              58538: 33559,
              58539: 33560,
              58540: 33669,
              58541: 33690,
              58542: 33706,
              58543: 33695,
              58544: 33698,
              58545: 33686,
              58546: 33571,
              58547: 33678,
              58548: 33671,
              58549: 33674,
              58550: 33660,
              58551: 33717,
              58552: 33651,
              58553: 33653,
              58554: 33696,
              58555: 33673,
              58556: 33704,
              58557: 33780,
              58558: 33811,
              58559: 33771,
              58560: 33742,
              58561: 33789,
              58562: 33795,
              58563: 33752,
              58564: 33803,
              58565: 33729,
              58566: 33783,
              58567: 33799,
              58568: 33760,
              58569: 33778,
              58570: 33805,
              58571: 33826,
              58572: 33824,
              58573: 33725,
              58574: 33848,
              58575: 34054,
              58576: 33787,
              58577: 33901,
              58578: 33834,
              58579: 33852,
              58580: 34138,
              58581: 33924,
              58582: 33911,
              58583: 33899,
              58584: 33965,
              58585: 33902,
              58586: 33922,
              58587: 33897,
              58588: 33862,
              58589: 33836,
              58590: 33903,
              58591: 33913,
              58592: 33845,
              58593: 33994,
              58594: 33890,
              58595: 33977,
              58596: 33983,
              58597: 33951,
              58598: 34009,
              58599: 33997,
              58600: 33979,
              58601: 34010,
              58602: 34e3,
              58603: 33985,
              58604: 33990,
              58605: 34006,
              58606: 33953,
              58607: 34081,
              58608: 34047,
              58609: 34036,
              58610: 34071,
              58611: 34072,
              58612: 34092,
              58613: 34079,
              58614: 34069,
              58615: 34068,
              58616: 34044,
              58617: 34112,
              58618: 34147,
              58619: 34136,
              58620: 34120,
              58688: 34113,
              58689: 34306,
              58690: 34123,
              58691: 34133,
              58692: 34176,
              58693: 34212,
              58694: 34184,
              58695: 34193,
              58696: 34186,
              58697: 34216,
              58698: 34157,
              58699: 34196,
              58700: 34203,
              58701: 34282,
              58702: 34183,
              58703: 34204,
              58704: 34167,
              58705: 34174,
              58706: 34192,
              58707: 34249,
              58708: 34234,
              58709: 34255,
              58710: 34233,
              58711: 34256,
              58712: 34261,
              58713: 34269,
              58714: 34277,
              58715: 34268,
              58716: 34297,
              58717: 34314,
              58718: 34323,
              58719: 34315,
              58720: 34302,
              58721: 34298,
              58722: 34310,
              58723: 34338,
              58724: 34330,
              58725: 34352,
              58726: 34367,
              58727: 34381,
              58728: 20053,
              58729: 34388,
              58730: 34399,
              58731: 34407,
              58732: 34417,
              58733: 34451,
              58734: 34467,
              58735: 34473,
              58736: 34474,
              58737: 34443,
              58738: 34444,
              58739: 34486,
              58740: 34479,
              58741: 34500,
              58742: 34502,
              58743: 34480,
              58744: 34505,
              58745: 34851,
              58746: 34475,
              58747: 34516,
              58748: 34526,
              58749: 34537,
              58750: 34540,
              58752: 34527,
              58753: 34523,
              58754: 34543,
              58755: 34578,
              58756: 34566,
              58757: 34568,
              58758: 34560,
              58759: 34563,
              58760: 34555,
              58761: 34577,
              58762: 34569,
              58763: 34573,
              58764: 34553,
              58765: 34570,
              58766: 34612,
              58767: 34623,
              58768: 34615,
              58769: 34619,
              58770: 34597,
              58771: 34601,
              58772: 34586,
              58773: 34656,
              58774: 34655,
              58775: 34680,
              58776: 34636,
              58777: 34638,
              58778: 34676,
              58779: 34647,
              58780: 34664,
              58781: 34670,
              58782: 34649,
              58783: 34643,
              58784: 34659,
              58785: 34666,
              58786: 34821,
              58787: 34722,
              58788: 34719,
              58789: 34690,
              58790: 34735,
              58791: 34763,
              58792: 34749,
              58793: 34752,
              58794: 34768,
              58795: 38614,
              58796: 34731,
              58797: 34756,
              58798: 34739,
              58799: 34759,
              58800: 34758,
              58801: 34747,
              58802: 34799,
              58803: 34802,
              58804: 34784,
              58805: 34831,
              58806: 34829,
              58807: 34814,
              58808: 34806,
              58809: 34807,
              58810: 34830,
              58811: 34770,
              58812: 34833,
              58813: 34838,
              58814: 34837,
              58815: 34850,
              58816: 34849,
              58817: 34865,
              58818: 34870,
              58819: 34873,
              58820: 34855,
              58821: 34875,
              58822: 34884,
              58823: 34882,
              58824: 34898,
              58825: 34905,
              58826: 34910,
              58827: 34914,
              58828: 34923,
              58829: 34945,
              58830: 34942,
              58831: 34974,
              58832: 34933,
              58833: 34941,
              58834: 34997,
              58835: 34930,
              58836: 34946,
              58837: 34967,
              58838: 34962,
              58839: 34990,
              58840: 34969,
              58841: 34978,
              58842: 34957,
              58843: 34980,
              58844: 34992,
              58845: 35007,
              58846: 34993,
              58847: 35011,
              58848: 35012,
              58849: 35028,
              58850: 35032,
              58851: 35033,
              58852: 35037,
              58853: 35065,
              58854: 35074,
              58855: 35068,
              58856: 35060,
              58857: 35048,
              58858: 35058,
              58859: 35076,
              58860: 35084,
              58861: 35082,
              58862: 35091,
              58863: 35139,
              58864: 35102,
              58865: 35109,
              58866: 35114,
              58867: 35115,
              58868: 35137,
              58869: 35140,
              58870: 35131,
              58871: 35126,
              58872: 35128,
              58873: 35148,
              58874: 35101,
              58875: 35168,
              58876: 35166,
              58944: 35174,
              58945: 35172,
              58946: 35181,
              58947: 35178,
              58948: 35183,
              58949: 35188,
              58950: 35191,
              58951: 35198,
              58952: 35203,
              58953: 35208,
              58954: 35210,
              58955: 35219,
              58956: 35224,
              58957: 35233,
              58958: 35241,
              58959: 35238,
              58960: 35244,
              58961: 35247,
              58962: 35250,
              58963: 35258,
              58964: 35261,
              58965: 35263,
              58966: 35264,
              58967: 35290,
              58968: 35292,
              58969: 35293,
              58970: 35303,
              58971: 35316,
              58972: 35320,
              58973: 35331,
              58974: 35350,
              58975: 35344,
              58976: 35340,
              58977: 35355,
              58978: 35357,
              58979: 35365,
              58980: 35382,
              58981: 35393,
              58982: 35419,
              58983: 35410,
              58984: 35398,
              58985: 35400,
              58986: 35452,
              58987: 35437,
              58988: 35436,
              58989: 35426,
              58990: 35461,
              58991: 35458,
              58992: 35460,
              58993: 35496,
              58994: 35489,
              58995: 35473,
              58996: 35493,
              58997: 35494,
              58998: 35482,
              58999: 35491,
              59e3: 35524,
              59001: 35533,
              59002: 35522,
              59003: 35546,
              59004: 35563,
              59005: 35571,
              59006: 35559,
              59008: 35556,
              59009: 35569,
              59010: 35604,
              59011: 35552,
              59012: 35554,
              59013: 35575,
              59014: 35550,
              59015: 35547,
              59016: 35596,
              59017: 35591,
              59018: 35610,
              59019: 35553,
              59020: 35606,
              59021: 35600,
              59022: 35607,
              59023: 35616,
              59024: 35635,
              59025: 38827,
              59026: 35622,
              59027: 35627,
              59028: 35646,
              59029: 35624,
              59030: 35649,
              59031: 35660,
              59032: 35663,
              59033: 35662,
              59034: 35657,
              59035: 35670,
              59036: 35675,
              59037: 35674,
              59038: 35691,
              59039: 35679,
              59040: 35692,
              59041: 35695,
              59042: 35700,
              59043: 35709,
              59044: 35712,
              59045: 35724,
              59046: 35726,
              59047: 35730,
              59048: 35731,
              59049: 35734,
              59050: 35737,
              59051: 35738,
              59052: 35898,
              59053: 35905,
              59054: 35903,
              59055: 35912,
              59056: 35916,
              59057: 35918,
              59058: 35920,
              59059: 35925,
              59060: 35938,
              59061: 35948,
              59062: 35960,
              59063: 35962,
              59064: 35970,
              59065: 35977,
              59066: 35973,
              59067: 35978,
              59068: 35981,
              59069: 35982,
              59070: 35988,
              59071: 35964,
              59072: 35992,
              59073: 25117,
              59074: 36013,
              59075: 36010,
              59076: 36029,
              59077: 36018,
              59078: 36019,
              59079: 36014,
              59080: 36022,
              59081: 36040,
              59082: 36033,
              59083: 36068,
              59084: 36067,
              59085: 36058,
              59086: 36093,
              59087: 36090,
              59088: 36091,
              59089: 36100,
              59090: 36101,
              59091: 36106,
              59092: 36103,
              59093: 36111,
              59094: 36109,
              59095: 36112,
              59096: 40782,
              59097: 36115,
              59098: 36045,
              59099: 36116,
              59100: 36118,
              59101: 36199,
              59102: 36205,
              59103: 36209,
              59104: 36211,
              59105: 36225,
              59106: 36249,
              59107: 36290,
              59108: 36286,
              59109: 36282,
              59110: 36303,
              59111: 36314,
              59112: 36310,
              59113: 36300,
              59114: 36315,
              59115: 36299,
              59116: 36330,
              59117: 36331,
              59118: 36319,
              59119: 36323,
              59120: 36348,
              59121: 36360,
              59122: 36361,
              59123: 36351,
              59124: 36381,
              59125: 36382,
              59126: 36368,
              59127: 36383,
              59128: 36418,
              59129: 36405,
              59130: 36400,
              59131: 36404,
              59132: 36426,
              59200: 36423,
              59201: 36425,
              59202: 36428,
              59203: 36432,
              59204: 36424,
              59205: 36441,
              59206: 36452,
              59207: 36448,
              59208: 36394,
              59209: 36451,
              59210: 36437,
              59211: 36470,
              59212: 36466,
              59213: 36476,
              59214: 36481,
              59215: 36487,
              59216: 36485,
              59217: 36484,
              59218: 36491,
              59219: 36490,
              59220: 36499,
              59221: 36497,
              59222: 36500,
              59223: 36505,
              59224: 36522,
              59225: 36513,
              59226: 36524,
              59227: 36528,
              59228: 36550,
              59229: 36529,
              59230: 36542,
              59231: 36549,
              59232: 36552,
              59233: 36555,
              59234: 36571,
              59235: 36579,
              59236: 36604,
              59237: 36603,
              59238: 36587,
              59239: 36606,
              59240: 36618,
              59241: 36613,
              59242: 36629,
              59243: 36626,
              59244: 36633,
              59245: 36627,
              59246: 36636,
              59247: 36639,
              59248: 36635,
              59249: 36620,
              59250: 36646,
              59251: 36659,
              59252: 36667,
              59253: 36665,
              59254: 36677,
              59255: 36674,
              59256: 36670,
              59257: 36684,
              59258: 36681,
              59259: 36678,
              59260: 36686,
              59261: 36695,
              59262: 36700,
              59264: 36706,
              59265: 36707,
              59266: 36708,
              59267: 36764,
              59268: 36767,
              59269: 36771,
              59270: 36781,
              59271: 36783,
              59272: 36791,
              59273: 36826,
              59274: 36837,
              59275: 36834,
              59276: 36842,
              59277: 36847,
              59278: 36999,
              59279: 36852,
              59280: 36869,
              59281: 36857,
              59282: 36858,
              59283: 36881,
              59284: 36885,
              59285: 36897,
              59286: 36877,
              59287: 36894,
              59288: 36886,
              59289: 36875,
              59290: 36903,
              59291: 36918,
              59292: 36917,
              59293: 36921,
              59294: 36856,
              59295: 36943,
              59296: 36944,
              59297: 36945,
              59298: 36946,
              59299: 36878,
              59300: 36937,
              59301: 36926,
              59302: 36950,
              59303: 36952,
              59304: 36958,
              59305: 36968,
              59306: 36975,
              59307: 36982,
              59308: 38568,
              59309: 36978,
              59310: 36994,
              59311: 36989,
              59312: 36993,
              59313: 36992,
              59314: 37002,
              59315: 37001,
              59316: 37007,
              59317: 37032,
              59318: 37039,
              59319: 37041,
              59320: 37045,
              59321: 37090,
              59322: 37092,
              59323: 25160,
              59324: 37083,
              59325: 37122,
              59326: 37138,
              59327: 37145,
              59328: 37170,
              59329: 37168,
              59330: 37194,
              59331: 37206,
              59332: 37208,
              59333: 37219,
              59334: 37221,
              59335: 37225,
              59336: 37235,
              59337: 37234,
              59338: 37259,
              59339: 37257,
              59340: 37250,
              59341: 37282,
              59342: 37291,
              59343: 37295,
              59344: 37290,
              59345: 37301,
              59346: 37300,
              59347: 37306,
              59348: 37312,
              59349: 37313,
              59350: 37321,
              59351: 37323,
              59352: 37328,
              59353: 37334,
              59354: 37343,
              59355: 37345,
              59356: 37339,
              59357: 37372,
              59358: 37365,
              59359: 37366,
              59360: 37406,
              59361: 37375,
              59362: 37396,
              59363: 37420,
              59364: 37397,
              59365: 37393,
              59366: 37470,
              59367: 37463,
              59368: 37445,
              59369: 37449,
              59370: 37476,
              59371: 37448,
              59372: 37525,
              59373: 37439,
              59374: 37451,
              59375: 37456,
              59376: 37532,
              59377: 37526,
              59378: 37523,
              59379: 37531,
              59380: 37466,
              59381: 37583,
              59382: 37561,
              59383: 37559,
              59384: 37609,
              59385: 37647,
              59386: 37626,
              59387: 37700,
              59388: 37678,
              59456: 37657,
              59457: 37666,
              59458: 37658,
              59459: 37667,
              59460: 37690,
              59461: 37685,
              59462: 37691,
              59463: 37724,
              59464: 37728,
              59465: 37756,
              59466: 37742,
              59467: 37718,
              59468: 37808,
              59469: 37804,
              59470: 37805,
              59471: 37780,
              59472: 37817,
              59473: 37846,
              59474: 37847,
              59475: 37864,
              59476: 37861,
              59477: 37848,
              59478: 37827,
              59479: 37853,
              59480: 37840,
              59481: 37832,
              59482: 37860,
              59483: 37914,
              59484: 37908,
              59485: 37907,
              59486: 37891,
              59487: 37895,
              59488: 37904,
              59489: 37942,
              59490: 37931,
              59491: 37941,
              59492: 37921,
              59493: 37946,
              59494: 37953,
              59495: 37970,
              59496: 37956,
              59497: 37979,
              59498: 37984,
              59499: 37986,
              59500: 37982,
              59501: 37994,
              59502: 37417,
              59503: 38e3,
              59504: 38005,
              59505: 38007,
              59506: 38013,
              59507: 37978,
              59508: 38012,
              59509: 38014,
              59510: 38017,
              59511: 38015,
              59512: 38274,
              59513: 38279,
              59514: 38282,
              59515: 38292,
              59516: 38294,
              59517: 38296,
              59518: 38297,
              59520: 38304,
              59521: 38312,
              59522: 38311,
              59523: 38317,
              59524: 38332,
              59525: 38331,
              59526: 38329,
              59527: 38334,
              59528: 38346,
              59529: 28662,
              59530: 38339,
              59531: 38349,
              59532: 38348,
              59533: 38357,
              59534: 38356,
              59535: 38358,
              59536: 38364,
              59537: 38369,
              59538: 38373,
              59539: 38370,
              59540: 38433,
              59541: 38440,
              59542: 38446,
              59543: 38447,
              59544: 38466,
              59545: 38476,
              59546: 38479,
              59547: 38475,
              59548: 38519,
              59549: 38492,
              59550: 38494,
              59551: 38493,
              59552: 38495,
              59553: 38502,
              59554: 38514,
              59555: 38508,
              59556: 38541,
              59557: 38552,
              59558: 38549,
              59559: 38551,
              59560: 38570,
              59561: 38567,
              59562: 38577,
              59563: 38578,
              59564: 38576,
              59565: 38580,
              59566: 38582,
              59567: 38584,
              59568: 38585,
              59569: 38606,
              59570: 38603,
              59571: 38601,
              59572: 38605,
              59573: 35149,
              59574: 38620,
              59575: 38669,
              59576: 38613,
              59577: 38649,
              59578: 38660,
              59579: 38662,
              59580: 38664,
              59581: 38675,
              59582: 38670,
              59583: 38673,
              59584: 38671,
              59585: 38678,
              59586: 38681,
              59587: 38692,
              59588: 38698,
              59589: 38704,
              59590: 38713,
              59591: 38717,
              59592: 38718,
              59593: 38724,
              59594: 38726,
              59595: 38728,
              59596: 38722,
              59597: 38729,
              59598: 38748,
              59599: 38752,
              59600: 38756,
              59601: 38758,
              59602: 38760,
              59603: 21202,
              59604: 38763,
              59605: 38769,
              59606: 38777,
              59607: 38789,
              59608: 38780,
              59609: 38785,
              59610: 38778,
              59611: 38790,
              59612: 38795,
              59613: 38799,
              59614: 38800,
              59615: 38812,
              59616: 38824,
              59617: 38822,
              59618: 38819,
              59619: 38835,
              59620: 38836,
              59621: 38851,
              59622: 38854,
              59623: 38856,
              59624: 38859,
              59625: 38876,
              59626: 38893,
              59627: 40783,
              59628: 38898,
              59629: 31455,
              59630: 38902,
              59631: 38901,
              59632: 38927,
              59633: 38924,
              59634: 38968,
              59635: 38948,
              59636: 38945,
              59637: 38967,
              59638: 38973,
              59639: 38982,
              59640: 38991,
              59641: 38987,
              59642: 39019,
              59643: 39023,
              59644: 39024,
              59712: 39025,
              59713: 39028,
              59714: 39027,
              59715: 39082,
              59716: 39087,
              59717: 39089,
              59718: 39094,
              59719: 39108,
              59720: 39107,
              59721: 39110,
              59722: 39145,
              59723: 39147,
              59724: 39171,
              59725: 39177,
              59726: 39186,
              59727: 39188,
              59728: 39192,
              59729: 39201,
              59730: 39197,
              59731: 39198,
              59732: 39204,
              59733: 39200,
              59734: 39212,
              59735: 39214,
              59736: 39229,
              59737: 39230,
              59738: 39234,
              59739: 39241,
              59740: 39237,
              59741: 39248,
              59742: 39243,
              59743: 39249,
              59744: 39250,
              59745: 39244,
              59746: 39253,
              59747: 39319,
              59748: 39320,
              59749: 39333,
              59750: 39341,
              59751: 39342,
              59752: 39356,
              59753: 39391,
              59754: 39387,
              59755: 39389,
              59756: 39384,
              59757: 39377,
              59758: 39405,
              59759: 39406,
              59760: 39409,
              59761: 39410,
              59762: 39419,
              59763: 39416,
              59764: 39425,
              59765: 39439,
              59766: 39429,
              59767: 39394,
              59768: 39449,
              59769: 39467,
              59770: 39479,
              59771: 39493,
              59772: 39490,
              59773: 39488,
              59774: 39491,
              59776: 39486,
              59777: 39509,
              59778: 39501,
              59779: 39515,
              59780: 39511,
              59781: 39519,
              59782: 39522,
              59783: 39525,
              59784: 39524,
              59785: 39529,
              59786: 39531,
              59787: 39530,
              59788: 39597,
              59789: 39600,
              59790: 39612,
              59791: 39616,
              59792: 39631,
              59793: 39633,
              59794: 39635,
              59795: 39636,
              59796: 39646,
              59797: 39647,
              59798: 39650,
              59799: 39651,
              59800: 39654,
              59801: 39663,
              59802: 39659,
              59803: 39662,
              59804: 39668,
              59805: 39665,
              59806: 39671,
              59807: 39675,
              59808: 39686,
              59809: 39704,
              59810: 39706,
              59811: 39711,
              59812: 39714,
              59813: 39715,
              59814: 39717,
              59815: 39719,
              59816: 39720,
              59817: 39721,
              59818: 39722,
              59819: 39726,
              59820: 39727,
              59821: 39730,
              59822: 39748,
              59823: 39747,
              59824: 39759,
              59825: 39757,
              59826: 39758,
              59827: 39761,
              59828: 39768,
              59829: 39796,
              59830: 39827,
              59831: 39811,
              59832: 39825,
              59833: 39830,
              59834: 39831,
              59835: 39839,
              59836: 39840,
              59837: 39848,
              59838: 39860,
              59839: 39872,
              59840: 39882,
              59841: 39865,
              59842: 39878,
              59843: 39887,
              59844: 39889,
              59845: 39890,
              59846: 39907,
              59847: 39906,
              59848: 39908,
              59849: 39892,
              59850: 39905,
              59851: 39994,
              59852: 39922,
              59853: 39921,
              59854: 39920,
              59855: 39957,
              59856: 39956,
              59857: 39945,
              59858: 39955,
              59859: 39948,
              59860: 39942,
              59861: 39944,
              59862: 39954,
              59863: 39946,
              59864: 39940,
              59865: 39982,
              59866: 39963,
              59867: 39973,
              59868: 39972,
              59869: 39969,
              59870: 39984,
              59871: 40007,
              59872: 39986,
              59873: 40006,
              59874: 39998,
              59875: 40026,
              59876: 40032,
              59877: 40039,
              59878: 40054,
              59879: 40056,
              59880: 40167,
              59881: 40172,
              59882: 40176,
              59883: 40201,
              59884: 40200,
              59885: 40171,
              59886: 40195,
              59887: 40198,
              59888: 40234,
              59889: 40230,
              59890: 40367,
              59891: 40227,
              59892: 40223,
              59893: 40260,
              59894: 40213,
              59895: 40210,
              59896: 40257,
              59897: 40255,
              59898: 40254,
              59899: 40262,
              59900: 40264,
              59968: 40285,
              59969: 40286,
              59970: 40292,
              59971: 40273,
              59972: 40272,
              59973: 40281,
              59974: 40306,
              59975: 40329,
              59976: 40327,
              59977: 40363,
              59978: 40303,
              59979: 40314,
              59980: 40346,
              59981: 40356,
              59982: 40361,
              59983: 40370,
              59984: 40388,
              59985: 40385,
              59986: 40379,
              59987: 40376,
              59988: 40378,
              59989: 40390,
              59990: 40399,
              59991: 40386,
              59992: 40409,
              59993: 40403,
              59994: 40440,
              59995: 40422,
              59996: 40429,
              59997: 40431,
              59998: 40445,
              59999: 40474,
              6e4: 40475,
              60001: 40478,
              60002: 40565,
              60003: 40569,
              60004: 40573,
              60005: 40577,
              60006: 40584,
              60007: 40587,
              60008: 40588,
              60009: 40594,
              60010: 40597,
              60011: 40593,
              60012: 40605,
              60013: 40613,
              60014: 40617,
              60015: 40632,
              60016: 40618,
              60017: 40621,
              60018: 38753,
              60019: 40652,
              60020: 40654,
              60021: 40655,
              60022: 40656,
              60023: 40660,
              60024: 40668,
              60025: 40670,
              60026: 40669,
              60027: 40672,
              60028: 40677,
              60029: 40680,
              60030: 40687,
              60032: 40692,
              60033: 40694,
              60034: 40695,
              60035: 40697,
              60036: 40699,
              60037: 40700,
              60038: 40701,
              60039: 40711,
              60040: 40712,
              60041: 30391,
              60042: 40725,
              60043: 40737,
              60044: 40748,
              60045: 40766,
              60046: 40778,
              60047: 40786,
              60048: 40788,
              60049: 40803,
              60050: 40799,
              60051: 40800,
              60052: 40801,
              60053: 40806,
              60054: 40807,
              60055: 40812,
              60056: 40810,
              60057: 40823,
              60058: 40818,
              60059: 40822,
              60060: 40853,
              60061: 40860,
              60062: 40864,
              60063: 22575,
              60064: 27079,
              60065: 36953,
              60066: 29796,
              60067: 20956,
              60068: 29081
            };
          }),
          /* 9 */
          /***/
          (function(module2, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var GenericGF_1 = __webpack_require__(1);
            var GenericGFPoly_1 = __webpack_require__(2);
            function runEuclideanAlgorithm(field, a, b, R) {
              var _a;
              if (a.degree() < b.degree()) {
                _a = [b, a], a = _a[0], b = _a[1];
              }
              var rLast = a;
              var r = b;
              var tLast = field.zero;
              var t = field.one;
              while (r.degree() >= R / 2) {
                var rLastLast = rLast;
                var tLastLast = tLast;
                rLast = r;
                tLast = t;
                if (rLast.isZero()) {
                  return null;
                }
                r = rLastLast;
                var q = field.zero;
                var denominatorLeadingTerm = rLast.getCoefficient(rLast.degree());
                var dltInverse = field.inverse(denominatorLeadingTerm);
                while (r.degree() >= rLast.degree() && !r.isZero()) {
                  var degreeDiff = r.degree() - rLast.degree();
                  var scale = field.multiply(r.getCoefficient(r.degree()), dltInverse);
                  q = q.addOrSubtract(field.buildMonomial(degreeDiff, scale));
                  r = r.addOrSubtract(rLast.multiplyByMonomial(degreeDiff, scale));
                }
                t = q.multiplyPoly(tLast).addOrSubtract(tLastLast);
                if (r.degree() >= rLast.degree()) {
                  return null;
                }
              }
              var sigmaTildeAtZero = t.getCoefficient(0);
              if (sigmaTildeAtZero === 0) {
                return null;
              }
              var inverse = field.inverse(sigmaTildeAtZero);
              return [t.multiply(inverse), r.multiply(inverse)];
            }
            function findErrorLocations(field, errorLocator) {
              var numErrors = errorLocator.degree();
              if (numErrors === 1) {
                return [errorLocator.getCoefficient(1)];
              }
              var result = new Array(numErrors);
              var errorCount = 0;
              for (var i = 1; i < field.size && errorCount < numErrors; i++) {
                if (errorLocator.evaluateAt(i) === 0) {
                  result[errorCount] = field.inverse(i);
                  errorCount++;
                }
              }
              if (errorCount !== numErrors) {
                return null;
              }
              return result;
            }
            function findErrorMagnitudes(field, errorEvaluator, errorLocations) {
              var s = errorLocations.length;
              var result = new Array(s);
              for (var i = 0; i < s; i++) {
                var xiInverse = field.inverse(errorLocations[i]);
                var denominator = 1;
                for (var j = 0; j < s; j++) {
                  if (i !== j) {
                    denominator = field.multiply(denominator, GenericGF_1.addOrSubtractGF(1, field.multiply(errorLocations[j], xiInverse)));
                  }
                }
                result[i] = field.multiply(errorEvaluator.evaluateAt(xiInverse), field.inverse(denominator));
                if (field.generatorBase !== 0) {
                  result[i] = field.multiply(result[i], xiInverse);
                }
              }
              return result;
            }
            function decode(bytes, twoS) {
              var outputBytes = new Uint8ClampedArray(bytes.length);
              outputBytes.set(bytes);
              var field = new GenericGF_1.default(285, 256, 0);
              var poly = new GenericGFPoly_1.default(field, outputBytes);
              var syndromeCoefficients = new Uint8ClampedArray(twoS);
              var error = false;
              for (var s = 0; s < twoS; s++) {
                var evaluation = poly.evaluateAt(field.exp(s + field.generatorBase));
                syndromeCoefficients[syndromeCoefficients.length - 1 - s] = evaluation;
                if (evaluation !== 0) {
                  error = true;
                }
              }
              if (!error) {
                return outputBytes;
              }
              var syndrome = new GenericGFPoly_1.default(field, syndromeCoefficients);
              var sigmaOmega = runEuclideanAlgorithm(field, field.buildMonomial(twoS, 1), syndrome, twoS);
              if (sigmaOmega === null) {
                return null;
              }
              var errorLocations = findErrorLocations(field, sigmaOmega[0]);
              if (errorLocations == null) {
                return null;
              }
              var errorMagnitudes = findErrorMagnitudes(field, sigmaOmega[1], errorLocations);
              for (var i = 0; i < errorLocations.length; i++) {
                var position = outputBytes.length - 1 - field.log(errorLocations[i]);
                if (position < 0) {
                  return null;
                }
                outputBytes[position] = GenericGF_1.addOrSubtractGF(outputBytes[position], errorMagnitudes[i]);
              }
              return outputBytes;
            }
            exports2.decode = decode;
          }),
          /* 10 */
          /***/
          (function(module2, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            exports2.VERSIONS = [
              {
                infoBits: null,
                versionNumber: 1,
                alignmentPatternCenters: [],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 7,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 19 }]
                  },
                  {
                    ecCodewordsPerBlock: 10,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 16 }]
                  },
                  {
                    ecCodewordsPerBlock: 13,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 13 }]
                  },
                  {
                    ecCodewordsPerBlock: 17,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 9 }]
                  }
                ]
              },
              {
                infoBits: null,
                versionNumber: 2,
                alignmentPatternCenters: [6, 18],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 10,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 34 }]
                  },
                  {
                    ecCodewordsPerBlock: 16,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 28 }]
                  },
                  {
                    ecCodewordsPerBlock: 22,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 22 }]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 16 }]
                  }
                ]
              },
              {
                infoBits: null,
                versionNumber: 3,
                alignmentPatternCenters: [6, 22],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 15,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 55 }]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 44 }]
                  },
                  {
                    ecCodewordsPerBlock: 18,
                    ecBlocks: [{ numBlocks: 2, dataCodewordsPerBlock: 17 }]
                  },
                  {
                    ecCodewordsPerBlock: 22,
                    ecBlocks: [{ numBlocks: 2, dataCodewordsPerBlock: 13 }]
                  }
                ]
              },
              {
                infoBits: null,
                versionNumber: 4,
                alignmentPatternCenters: [6, 26],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 20,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 80 }]
                  },
                  {
                    ecCodewordsPerBlock: 18,
                    ecBlocks: [{ numBlocks: 2, dataCodewordsPerBlock: 32 }]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [{ numBlocks: 2, dataCodewordsPerBlock: 24 }]
                  },
                  {
                    ecCodewordsPerBlock: 16,
                    ecBlocks: [{ numBlocks: 4, dataCodewordsPerBlock: 9 }]
                  }
                ]
              },
              {
                infoBits: null,
                versionNumber: 5,
                alignmentPatternCenters: [6, 30],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 108 }]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [{ numBlocks: 2, dataCodewordsPerBlock: 43 }]
                  },
                  {
                    ecCodewordsPerBlock: 18,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 15 },
                      { numBlocks: 2, dataCodewordsPerBlock: 16 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 22,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 11 },
                      { numBlocks: 2, dataCodewordsPerBlock: 12 }
                    ]
                  }
                ]
              },
              {
                infoBits: null,
                versionNumber: 6,
                alignmentPatternCenters: [6, 34],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 18,
                    ecBlocks: [{ numBlocks: 2, dataCodewordsPerBlock: 68 }]
                  },
                  {
                    ecCodewordsPerBlock: 16,
                    ecBlocks: [{ numBlocks: 4, dataCodewordsPerBlock: 27 }]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [{ numBlocks: 4, dataCodewordsPerBlock: 19 }]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [{ numBlocks: 4, dataCodewordsPerBlock: 15 }]
                  }
                ]
              },
              {
                infoBits: 31892,
                versionNumber: 7,
                alignmentPatternCenters: [6, 22, 38],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 20,
                    ecBlocks: [{ numBlocks: 2, dataCodewordsPerBlock: 78 }]
                  },
                  {
                    ecCodewordsPerBlock: 18,
                    ecBlocks: [{ numBlocks: 4, dataCodewordsPerBlock: 31 }]
                  },
                  {
                    ecCodewordsPerBlock: 18,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 14 },
                      { numBlocks: 4, dataCodewordsPerBlock: 15 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 13 },
                      { numBlocks: 1, dataCodewordsPerBlock: 14 }
                    ]
                  }
                ]
              },
              {
                infoBits: 34236,
                versionNumber: 8,
                alignmentPatternCenters: [6, 24, 42],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [{ numBlocks: 2, dataCodewordsPerBlock: 97 }]
                  },
                  {
                    ecCodewordsPerBlock: 22,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 38 },
                      { numBlocks: 2, dataCodewordsPerBlock: 39 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 22,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 18 },
                      { numBlocks: 2, dataCodewordsPerBlock: 19 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 14 },
                      { numBlocks: 2, dataCodewordsPerBlock: 15 }
                    ]
                  }
                ]
              },
              {
                infoBits: 39577,
                versionNumber: 9,
                alignmentPatternCenters: [6, 26, 46],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [{ numBlocks: 2, dataCodewordsPerBlock: 116 }]
                  },
                  {
                    ecCodewordsPerBlock: 22,
                    ecBlocks: [
                      { numBlocks: 3, dataCodewordsPerBlock: 36 },
                      { numBlocks: 2, dataCodewordsPerBlock: 37 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 20,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 16 },
                      { numBlocks: 4, dataCodewordsPerBlock: 17 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 12 },
                      { numBlocks: 4, dataCodewordsPerBlock: 13 }
                    ]
                  }
                ]
              },
              {
                infoBits: 42195,
                versionNumber: 10,
                alignmentPatternCenters: [6, 28, 50],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 18,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 68 },
                      { numBlocks: 2, dataCodewordsPerBlock: 69 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 43 },
                      { numBlocks: 1, dataCodewordsPerBlock: 44 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 6, dataCodewordsPerBlock: 19 },
                      { numBlocks: 2, dataCodewordsPerBlock: 20 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 6, dataCodewordsPerBlock: 15 },
                      { numBlocks: 2, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 48118,
                versionNumber: 11,
                alignmentPatternCenters: [6, 30, 54],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 20,
                    ecBlocks: [{ numBlocks: 4, dataCodewordsPerBlock: 81 }]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 1, dataCodewordsPerBlock: 50 },
                      { numBlocks: 4, dataCodewordsPerBlock: 51 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 22 },
                      { numBlocks: 4, dataCodewordsPerBlock: 23 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 3, dataCodewordsPerBlock: 12 },
                      { numBlocks: 8, dataCodewordsPerBlock: 13 }
                    ]
                  }
                ]
              },
              {
                infoBits: 51042,
                versionNumber: 12,
                alignmentPatternCenters: [6, 32, 58],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 92 },
                      { numBlocks: 2, dataCodewordsPerBlock: 93 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 22,
                    ecBlocks: [
                      { numBlocks: 6, dataCodewordsPerBlock: 36 },
                      { numBlocks: 2, dataCodewordsPerBlock: 37 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 20 },
                      { numBlocks: 6, dataCodewordsPerBlock: 21 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 7, dataCodewordsPerBlock: 14 },
                      { numBlocks: 4, dataCodewordsPerBlock: 15 }
                    ]
                  }
                ]
              },
              {
                infoBits: 55367,
                versionNumber: 13,
                alignmentPatternCenters: [6, 34, 62],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [{ numBlocks: 4, dataCodewordsPerBlock: 107 }]
                  },
                  {
                    ecCodewordsPerBlock: 22,
                    ecBlocks: [
                      { numBlocks: 8, dataCodewordsPerBlock: 37 },
                      { numBlocks: 1, dataCodewordsPerBlock: 38 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 8, dataCodewordsPerBlock: 20 },
                      { numBlocks: 4, dataCodewordsPerBlock: 21 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 22,
                    ecBlocks: [
                      { numBlocks: 12, dataCodewordsPerBlock: 11 },
                      { numBlocks: 4, dataCodewordsPerBlock: 12 }
                    ]
                  }
                ]
              },
              {
                infoBits: 58893,
                versionNumber: 14,
                alignmentPatternCenters: [6, 26, 46, 66],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 3, dataCodewordsPerBlock: 115 },
                      { numBlocks: 1, dataCodewordsPerBlock: 116 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 40 },
                      { numBlocks: 5, dataCodewordsPerBlock: 41 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 20,
                    ecBlocks: [
                      { numBlocks: 11, dataCodewordsPerBlock: 16 },
                      { numBlocks: 5, dataCodewordsPerBlock: 17 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 11, dataCodewordsPerBlock: 12 },
                      { numBlocks: 5, dataCodewordsPerBlock: 13 }
                    ]
                  }
                ]
              },
              {
                infoBits: 63784,
                versionNumber: 15,
                alignmentPatternCenters: [6, 26, 48, 70],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 22,
                    ecBlocks: [
                      { numBlocks: 5, dataCodewordsPerBlock: 87 },
                      { numBlocks: 1, dataCodewordsPerBlock: 88 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 5, dataCodewordsPerBlock: 41 },
                      { numBlocks: 5, dataCodewordsPerBlock: 42 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 5, dataCodewordsPerBlock: 24 },
                      { numBlocks: 7, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 11, dataCodewordsPerBlock: 12 },
                      { numBlocks: 7, dataCodewordsPerBlock: 13 }
                    ]
                  }
                ]
              },
              {
                infoBits: 68472,
                versionNumber: 16,
                alignmentPatternCenters: [6, 26, 50, 74],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 5, dataCodewordsPerBlock: 98 },
                      { numBlocks: 1, dataCodewordsPerBlock: 99 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 7, dataCodewordsPerBlock: 45 },
                      { numBlocks: 3, dataCodewordsPerBlock: 46 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 15, dataCodewordsPerBlock: 19 },
                      { numBlocks: 2, dataCodewordsPerBlock: 20 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 3, dataCodewordsPerBlock: 15 },
                      { numBlocks: 13, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 70749,
                versionNumber: 17,
                alignmentPatternCenters: [6, 30, 54, 78],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 1, dataCodewordsPerBlock: 107 },
                      { numBlocks: 5, dataCodewordsPerBlock: 108 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 10, dataCodewordsPerBlock: 46 },
                      { numBlocks: 1, dataCodewordsPerBlock: 47 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 1, dataCodewordsPerBlock: 22 },
                      { numBlocks: 15, dataCodewordsPerBlock: 23 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 14 },
                      { numBlocks: 17, dataCodewordsPerBlock: 15 }
                    ]
                  }
                ]
              },
              {
                infoBits: 76311,
                versionNumber: 18,
                alignmentPatternCenters: [6, 30, 56, 82],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 5, dataCodewordsPerBlock: 120 },
                      { numBlocks: 1, dataCodewordsPerBlock: 121 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [
                      { numBlocks: 9, dataCodewordsPerBlock: 43 },
                      { numBlocks: 4, dataCodewordsPerBlock: 44 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 17, dataCodewordsPerBlock: 22 },
                      { numBlocks: 1, dataCodewordsPerBlock: 23 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 14 },
                      { numBlocks: 19, dataCodewordsPerBlock: 15 }
                    ]
                  }
                ]
              },
              {
                infoBits: 79154,
                versionNumber: 19,
                alignmentPatternCenters: [6, 30, 58, 86],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 3, dataCodewordsPerBlock: 113 },
                      { numBlocks: 4, dataCodewordsPerBlock: 114 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [
                      { numBlocks: 3, dataCodewordsPerBlock: 44 },
                      { numBlocks: 11, dataCodewordsPerBlock: 45 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [
                      { numBlocks: 17, dataCodewordsPerBlock: 21 },
                      { numBlocks: 4, dataCodewordsPerBlock: 22 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [
                      { numBlocks: 9, dataCodewordsPerBlock: 13 },
                      { numBlocks: 16, dataCodewordsPerBlock: 14 }
                    ]
                  }
                ]
              },
              {
                infoBits: 84390,
                versionNumber: 20,
                alignmentPatternCenters: [6, 34, 62, 90],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 3, dataCodewordsPerBlock: 107 },
                      { numBlocks: 5, dataCodewordsPerBlock: 108 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [
                      { numBlocks: 3, dataCodewordsPerBlock: 41 },
                      { numBlocks: 13, dataCodewordsPerBlock: 42 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 15, dataCodewordsPerBlock: 24 },
                      { numBlocks: 5, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 15, dataCodewordsPerBlock: 15 },
                      { numBlocks: 10, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 87683,
                versionNumber: 21,
                alignmentPatternCenters: [6, 28, 50, 72, 94],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 116 },
                      { numBlocks: 4, dataCodewordsPerBlock: 117 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [{ numBlocks: 17, dataCodewordsPerBlock: 42 }]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 17, dataCodewordsPerBlock: 22 },
                      { numBlocks: 6, dataCodewordsPerBlock: 23 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 19, dataCodewordsPerBlock: 16 },
                      { numBlocks: 6, dataCodewordsPerBlock: 17 }
                    ]
                  }
                ]
              },
              {
                infoBits: 92361,
                versionNumber: 22,
                alignmentPatternCenters: [6, 26, 50, 74, 98],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 111 },
                      { numBlocks: 7, dataCodewordsPerBlock: 112 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [{ numBlocks: 17, dataCodewordsPerBlock: 46 }]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 7, dataCodewordsPerBlock: 24 },
                      { numBlocks: 16, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [{ numBlocks: 34, dataCodewordsPerBlock: 13 }]
                  }
                ]
              },
              {
                infoBits: 96236,
                versionNumber: 23,
                alignmentPatternCenters: [6, 30, 54, 74, 102],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 121 },
                      { numBlocks: 5, dataCodewordsPerBlock: 122 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 47 },
                      { numBlocks: 14, dataCodewordsPerBlock: 48 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 11, dataCodewordsPerBlock: 24 },
                      { numBlocks: 14, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 16, dataCodewordsPerBlock: 15 },
                      { numBlocks: 14, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 102084,
                versionNumber: 24,
                alignmentPatternCenters: [6, 28, 54, 80, 106],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 6, dataCodewordsPerBlock: 117 },
                      { numBlocks: 4, dataCodewordsPerBlock: 118 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 6, dataCodewordsPerBlock: 45 },
                      { numBlocks: 14, dataCodewordsPerBlock: 46 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 11, dataCodewordsPerBlock: 24 },
                      { numBlocks: 16, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 30, dataCodewordsPerBlock: 16 },
                      { numBlocks: 2, dataCodewordsPerBlock: 17 }
                    ]
                  }
                ]
              },
              {
                infoBits: 102881,
                versionNumber: 25,
                alignmentPatternCenters: [6, 32, 58, 84, 110],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [
                      { numBlocks: 8, dataCodewordsPerBlock: 106 },
                      { numBlocks: 4, dataCodewordsPerBlock: 107 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 8, dataCodewordsPerBlock: 47 },
                      { numBlocks: 13, dataCodewordsPerBlock: 48 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 7, dataCodewordsPerBlock: 24 },
                      { numBlocks: 22, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 22, dataCodewordsPerBlock: 15 },
                      { numBlocks: 13, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 110507,
                versionNumber: 26,
                alignmentPatternCenters: [6, 30, 58, 86, 114],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 10, dataCodewordsPerBlock: 114 },
                      { numBlocks: 2, dataCodewordsPerBlock: 115 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 19, dataCodewordsPerBlock: 46 },
                      { numBlocks: 4, dataCodewordsPerBlock: 47 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 28, dataCodewordsPerBlock: 22 },
                      { numBlocks: 6, dataCodewordsPerBlock: 23 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 33, dataCodewordsPerBlock: 16 },
                      { numBlocks: 4, dataCodewordsPerBlock: 17 }
                    ]
                  }
                ]
              },
              {
                infoBits: 110734,
                versionNumber: 27,
                alignmentPatternCenters: [6, 34, 62, 90, 118],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 8, dataCodewordsPerBlock: 122 },
                      { numBlocks: 4, dataCodewordsPerBlock: 123 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 22, dataCodewordsPerBlock: 45 },
                      { numBlocks: 3, dataCodewordsPerBlock: 46 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 8, dataCodewordsPerBlock: 23 },
                      { numBlocks: 26, dataCodewordsPerBlock: 24 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 12, dataCodewordsPerBlock: 15 },
                      { numBlocks: 28, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 117786,
                versionNumber: 28,
                alignmentPatternCenters: [6, 26, 50, 74, 98, 122],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 3, dataCodewordsPerBlock: 117 },
                      { numBlocks: 10, dataCodewordsPerBlock: 118 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 3, dataCodewordsPerBlock: 45 },
                      { numBlocks: 23, dataCodewordsPerBlock: 46 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 24 },
                      { numBlocks: 31, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 11, dataCodewordsPerBlock: 15 },
                      { numBlocks: 31, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 119615,
                versionNumber: 29,
                alignmentPatternCenters: [6, 30, 54, 78, 102, 126],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 7, dataCodewordsPerBlock: 116 },
                      { numBlocks: 7, dataCodewordsPerBlock: 117 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 21, dataCodewordsPerBlock: 45 },
                      { numBlocks: 7, dataCodewordsPerBlock: 46 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 1, dataCodewordsPerBlock: 23 },
                      { numBlocks: 37, dataCodewordsPerBlock: 24 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 19, dataCodewordsPerBlock: 15 },
                      { numBlocks: 26, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 126325,
                versionNumber: 30,
                alignmentPatternCenters: [6, 26, 52, 78, 104, 130],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 5, dataCodewordsPerBlock: 115 },
                      { numBlocks: 10, dataCodewordsPerBlock: 116 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 19, dataCodewordsPerBlock: 47 },
                      { numBlocks: 10, dataCodewordsPerBlock: 48 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 15, dataCodewordsPerBlock: 24 },
                      { numBlocks: 25, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 23, dataCodewordsPerBlock: 15 },
                      { numBlocks: 25, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 127568,
                versionNumber: 31,
                alignmentPatternCenters: [6, 30, 56, 82, 108, 134],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 13, dataCodewordsPerBlock: 115 },
                      { numBlocks: 3, dataCodewordsPerBlock: 116 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 46 },
                      { numBlocks: 29, dataCodewordsPerBlock: 47 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 42, dataCodewordsPerBlock: 24 },
                      { numBlocks: 1, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 23, dataCodewordsPerBlock: 15 },
                      { numBlocks: 28, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 133589,
                versionNumber: 32,
                alignmentPatternCenters: [6, 34, 60, 86, 112, 138],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [{ numBlocks: 17, dataCodewordsPerBlock: 115 }]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 10, dataCodewordsPerBlock: 46 },
                      { numBlocks: 23, dataCodewordsPerBlock: 47 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 10, dataCodewordsPerBlock: 24 },
                      { numBlocks: 35, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 19, dataCodewordsPerBlock: 15 },
                      { numBlocks: 35, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 136944,
                versionNumber: 33,
                alignmentPatternCenters: [6, 30, 58, 86, 114, 142],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 17, dataCodewordsPerBlock: 115 },
                      { numBlocks: 1, dataCodewordsPerBlock: 116 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 14, dataCodewordsPerBlock: 46 },
                      { numBlocks: 21, dataCodewordsPerBlock: 47 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 29, dataCodewordsPerBlock: 24 },
                      { numBlocks: 19, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 11, dataCodewordsPerBlock: 15 },
                      { numBlocks: 46, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 141498,
                versionNumber: 34,
                alignmentPatternCenters: [6, 34, 62, 90, 118, 146],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 13, dataCodewordsPerBlock: 115 },
                      { numBlocks: 6, dataCodewordsPerBlock: 116 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 14, dataCodewordsPerBlock: 46 },
                      { numBlocks: 23, dataCodewordsPerBlock: 47 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 44, dataCodewordsPerBlock: 24 },
                      { numBlocks: 7, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 59, dataCodewordsPerBlock: 16 },
                      { numBlocks: 1, dataCodewordsPerBlock: 17 }
                    ]
                  }
                ]
              },
              {
                infoBits: 145311,
                versionNumber: 35,
                alignmentPatternCenters: [6, 30, 54, 78, 102, 126, 150],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 12, dataCodewordsPerBlock: 121 },
                      { numBlocks: 7, dataCodewordsPerBlock: 122 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 12, dataCodewordsPerBlock: 47 },
                      { numBlocks: 26, dataCodewordsPerBlock: 48 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 39, dataCodewordsPerBlock: 24 },
                      { numBlocks: 14, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 22, dataCodewordsPerBlock: 15 },
                      { numBlocks: 41, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 150283,
                versionNumber: 36,
                alignmentPatternCenters: [6, 24, 50, 76, 102, 128, 154],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 6, dataCodewordsPerBlock: 121 },
                      { numBlocks: 14, dataCodewordsPerBlock: 122 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 6, dataCodewordsPerBlock: 47 },
                      { numBlocks: 34, dataCodewordsPerBlock: 48 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 46, dataCodewordsPerBlock: 24 },
                      { numBlocks: 10, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 15 },
                      { numBlocks: 64, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 152622,
                versionNumber: 37,
                alignmentPatternCenters: [6, 28, 54, 80, 106, 132, 158],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 17, dataCodewordsPerBlock: 122 },
                      { numBlocks: 4, dataCodewordsPerBlock: 123 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 29, dataCodewordsPerBlock: 46 },
                      { numBlocks: 14, dataCodewordsPerBlock: 47 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 49, dataCodewordsPerBlock: 24 },
                      { numBlocks: 10, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 24, dataCodewordsPerBlock: 15 },
                      { numBlocks: 46, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 158308,
                versionNumber: 38,
                alignmentPatternCenters: [6, 32, 58, 84, 110, 136, 162],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 122 },
                      { numBlocks: 18, dataCodewordsPerBlock: 123 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 13, dataCodewordsPerBlock: 46 },
                      { numBlocks: 32, dataCodewordsPerBlock: 47 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 48, dataCodewordsPerBlock: 24 },
                      { numBlocks: 14, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 42, dataCodewordsPerBlock: 15 },
                      { numBlocks: 32, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 161089,
                versionNumber: 39,
                alignmentPatternCenters: [6, 26, 54, 82, 110, 138, 166],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 20, dataCodewordsPerBlock: 117 },
                      { numBlocks: 4, dataCodewordsPerBlock: 118 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 40, dataCodewordsPerBlock: 47 },
                      { numBlocks: 7, dataCodewordsPerBlock: 48 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 43, dataCodewordsPerBlock: 24 },
                      { numBlocks: 22, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 10, dataCodewordsPerBlock: 15 },
                      { numBlocks: 67, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 167017,
                versionNumber: 40,
                alignmentPatternCenters: [6, 30, 58, 86, 114, 142, 170],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 19, dataCodewordsPerBlock: 118 },
                      { numBlocks: 6, dataCodewordsPerBlock: 119 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 18, dataCodewordsPerBlock: 47 },
                      { numBlocks: 31, dataCodewordsPerBlock: 48 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 34, dataCodewordsPerBlock: 24 },
                      { numBlocks: 34, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 20, dataCodewordsPerBlock: 15 },
                      { numBlocks: 61, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              }
            ];
          }),
          /* 11 */
          /***/
          (function(module2, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var BitMatrix_1 = __webpack_require__(0);
            function squareToQuadrilateral(p1, p2, p3, p4) {
              var dx3 = p1.x - p2.x + p3.x - p4.x;
              var dy3 = p1.y - p2.y + p3.y - p4.y;
              if (dx3 === 0 && dy3 === 0) {
                return {
                  a11: p2.x - p1.x,
                  a12: p2.y - p1.y,
                  a13: 0,
                  a21: p3.x - p2.x,
                  a22: p3.y - p2.y,
                  a23: 0,
                  a31: p1.x,
                  a32: p1.y,
                  a33: 1
                };
              } else {
                var dx1 = p2.x - p3.x;
                var dx2 = p4.x - p3.x;
                var dy1 = p2.y - p3.y;
                var dy2 = p4.y - p3.y;
                var denominator = dx1 * dy2 - dx2 * dy1;
                var a13 = (dx3 * dy2 - dx2 * dy3) / denominator;
                var a23 = (dx1 * dy3 - dx3 * dy1) / denominator;
                return {
                  a11: p2.x - p1.x + a13 * p2.x,
                  a12: p2.y - p1.y + a13 * p2.y,
                  a13,
                  a21: p4.x - p1.x + a23 * p4.x,
                  a22: p4.y - p1.y + a23 * p4.y,
                  a23,
                  a31: p1.x,
                  a32: p1.y,
                  a33: 1
                };
              }
            }
            function quadrilateralToSquare(p1, p2, p3, p4) {
              var sToQ = squareToQuadrilateral(p1, p2, p3, p4);
              return {
                a11: sToQ.a22 * sToQ.a33 - sToQ.a23 * sToQ.a32,
                a12: sToQ.a13 * sToQ.a32 - sToQ.a12 * sToQ.a33,
                a13: sToQ.a12 * sToQ.a23 - sToQ.a13 * sToQ.a22,
                a21: sToQ.a23 * sToQ.a31 - sToQ.a21 * sToQ.a33,
                a22: sToQ.a11 * sToQ.a33 - sToQ.a13 * sToQ.a31,
                a23: sToQ.a13 * sToQ.a21 - sToQ.a11 * sToQ.a23,
                a31: sToQ.a21 * sToQ.a32 - sToQ.a22 * sToQ.a31,
                a32: sToQ.a12 * sToQ.a31 - sToQ.a11 * sToQ.a32,
                a33: sToQ.a11 * sToQ.a22 - sToQ.a12 * sToQ.a21
              };
            }
            function times(a, b) {
              return {
                a11: a.a11 * b.a11 + a.a21 * b.a12 + a.a31 * b.a13,
                a12: a.a12 * b.a11 + a.a22 * b.a12 + a.a32 * b.a13,
                a13: a.a13 * b.a11 + a.a23 * b.a12 + a.a33 * b.a13,
                a21: a.a11 * b.a21 + a.a21 * b.a22 + a.a31 * b.a23,
                a22: a.a12 * b.a21 + a.a22 * b.a22 + a.a32 * b.a23,
                a23: a.a13 * b.a21 + a.a23 * b.a22 + a.a33 * b.a23,
                a31: a.a11 * b.a31 + a.a21 * b.a32 + a.a31 * b.a33,
                a32: a.a12 * b.a31 + a.a22 * b.a32 + a.a32 * b.a33,
                a33: a.a13 * b.a31 + a.a23 * b.a32 + a.a33 * b.a33
              };
            }
            function extract(image, location) {
              var qToS = quadrilateralToSquare({ x: 3.5, y: 3.5 }, { x: location.dimension - 3.5, y: 3.5 }, { x: location.dimension - 6.5, y: location.dimension - 6.5 }, { x: 3.5, y: location.dimension - 3.5 });
              var sToQ = squareToQuadrilateral(location.topLeft, location.topRight, location.alignmentPattern, location.bottomLeft);
              var transform = times(sToQ, qToS);
              var matrix = BitMatrix_1.BitMatrix.createEmpty(location.dimension, location.dimension);
              var mappingFunction = function(x2, y2) {
                var denominator = transform.a13 * x2 + transform.a23 * y2 + transform.a33;
                return {
                  x: (transform.a11 * x2 + transform.a21 * y2 + transform.a31) / denominator,
                  y: (transform.a12 * x2 + transform.a22 * y2 + transform.a32) / denominator
                };
              };
              for (var y = 0; y < location.dimension; y++) {
                for (var x = 0; x < location.dimension; x++) {
                  var xValue = x + 0.5;
                  var yValue = y + 0.5;
                  var sourcePixel = mappingFunction(xValue, yValue);
                  matrix.set(x, y, image.get(Math.floor(sourcePixel.x), Math.floor(sourcePixel.y)));
                }
              }
              return {
                matrix,
                mappingFunction
              };
            }
            exports2.extract = extract;
          }),
          /* 12 */
          /***/
          (function(module2, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var MAX_FINDERPATTERNS_TO_SEARCH = 4;
            var MIN_QUAD_RATIO = 0.5;
            var MAX_QUAD_RATIO = 1.5;
            var distance = function(a, b) {
              return Math.sqrt(Math.pow(b.x - a.x, 2) + Math.pow(b.y - a.y, 2));
            };
            function sum(values) {
              return values.reduce(function(a, b) {
                return a + b;
              });
            }
            function reorderFinderPatterns(pattern1, pattern2, pattern3) {
              var _a, _b, _c, _d;
              var oneTwoDistance = distance(pattern1, pattern2);
              var twoThreeDistance = distance(pattern2, pattern3);
              var oneThreeDistance = distance(pattern1, pattern3);
              var bottomLeft;
              var topLeft;
              var topRight;
              if (twoThreeDistance >= oneTwoDistance && twoThreeDistance >= oneThreeDistance) {
                _a = [pattern2, pattern1, pattern3], bottomLeft = _a[0], topLeft = _a[1], topRight = _a[2];
              } else if (oneThreeDistance >= twoThreeDistance && oneThreeDistance >= oneTwoDistance) {
                _b = [pattern1, pattern2, pattern3], bottomLeft = _b[0], topLeft = _b[1], topRight = _b[2];
              } else {
                _c = [pattern1, pattern3, pattern2], bottomLeft = _c[0], topLeft = _c[1], topRight = _c[2];
              }
              if ((topRight.x - topLeft.x) * (bottomLeft.y - topLeft.y) - (topRight.y - topLeft.y) * (bottomLeft.x - topLeft.x) < 0) {
                _d = [topRight, bottomLeft], bottomLeft = _d[0], topRight = _d[1];
              }
              return { bottomLeft, topLeft, topRight };
            }
            function computeDimension(topLeft, topRight, bottomLeft, matrix) {
              var moduleSize = (sum(countBlackWhiteRun(topLeft, bottomLeft, matrix, 5)) / 7 + // Divide by 7 since the ratio is 1:1:3:1:1
              sum(countBlackWhiteRun(topLeft, topRight, matrix, 5)) / 7 + sum(countBlackWhiteRun(bottomLeft, topLeft, matrix, 5)) / 7 + sum(countBlackWhiteRun(topRight, topLeft, matrix, 5)) / 7) / 4;
              if (moduleSize < 1) {
                throw new Error("Invalid module size");
              }
              var topDimension = Math.round(distance(topLeft, topRight) / moduleSize);
              var sideDimension = Math.round(distance(topLeft, bottomLeft) / moduleSize);
              var dimension = Math.floor((topDimension + sideDimension) / 2) + 7;
              switch (dimension % 4) {
                case 0:
                  dimension++;
                  break;
                case 2:
                  dimension--;
                  break;
              }
              return { dimension, moduleSize };
            }
            function countBlackWhiteRunTowardsPoint(origin, end, matrix, length) {
              var switchPoints = [{ x: Math.floor(origin.x), y: Math.floor(origin.y) }];
              var steep = Math.abs(end.y - origin.y) > Math.abs(end.x - origin.x);
              var fromX;
              var fromY;
              var toX;
              var toY;
              if (steep) {
                fromX = Math.floor(origin.y);
                fromY = Math.floor(origin.x);
                toX = Math.floor(end.y);
                toY = Math.floor(end.x);
              } else {
                fromX = Math.floor(origin.x);
                fromY = Math.floor(origin.y);
                toX = Math.floor(end.x);
                toY = Math.floor(end.y);
              }
              var dx = Math.abs(toX - fromX);
              var dy = Math.abs(toY - fromY);
              var error = Math.floor(-dx / 2);
              var xStep = fromX < toX ? 1 : -1;
              var yStep = fromY < toY ? 1 : -1;
              var currentPixel = true;
              for (var x = fromX, y = fromY; x !== toX + xStep; x += xStep) {
                var realX = steep ? y : x;
                var realY = steep ? x : y;
                if (matrix.get(realX, realY) !== currentPixel) {
                  currentPixel = !currentPixel;
                  switchPoints.push({ x: realX, y: realY });
                  if (switchPoints.length === length + 1) {
                    break;
                  }
                }
                error += dy;
                if (error > 0) {
                  if (y === toY) {
                    break;
                  }
                  y += yStep;
                  error -= dx;
                }
              }
              var distances = [];
              for (var i = 0; i < length; i++) {
                if (switchPoints[i] && switchPoints[i + 1]) {
                  distances.push(distance(switchPoints[i], switchPoints[i + 1]));
                } else {
                  distances.push(0);
                }
              }
              return distances;
            }
            function countBlackWhiteRun(origin, end, matrix, length) {
              var _a;
              var rise = end.y - origin.y;
              var run = end.x - origin.x;
              var towardsEnd = countBlackWhiteRunTowardsPoint(origin, end, matrix, Math.ceil(length / 2));
              var awayFromEnd = countBlackWhiteRunTowardsPoint(origin, { x: origin.x - run, y: origin.y - rise }, matrix, Math.ceil(length / 2));
              var middleValue = towardsEnd.shift() + awayFromEnd.shift() - 1;
              return (_a = awayFromEnd.concat(middleValue)).concat.apply(_a, towardsEnd);
            }
            function scoreBlackWhiteRun(sequence, ratios) {
              var averageSize = sum(sequence) / sum(ratios);
              var error = 0;
              ratios.forEach(function(ratio, i) {
                error += Math.pow(sequence[i] - ratio * averageSize, 2);
              });
              return { averageSize, error };
            }
            function scorePattern(point, ratios, matrix) {
              try {
                var horizontalRun = countBlackWhiteRun(point, { x: -1, y: point.y }, matrix, ratios.length);
                var verticalRun = countBlackWhiteRun(point, { x: point.x, y: -1 }, matrix, ratios.length);
                var topLeftPoint = {
                  x: Math.max(0, point.x - point.y) - 1,
                  y: Math.max(0, point.y - point.x) - 1
                };
                var topLeftBottomRightRun = countBlackWhiteRun(point, topLeftPoint, matrix, ratios.length);
                var bottomLeftPoint = {
                  x: Math.min(matrix.width, point.x + point.y) + 1,
                  y: Math.min(matrix.height, point.y + point.x) + 1
                };
                var bottomLeftTopRightRun = countBlackWhiteRun(point, bottomLeftPoint, matrix, ratios.length);
                var horzError = scoreBlackWhiteRun(horizontalRun, ratios);
                var vertError = scoreBlackWhiteRun(verticalRun, ratios);
                var diagDownError = scoreBlackWhiteRun(topLeftBottomRightRun, ratios);
                var diagUpError = scoreBlackWhiteRun(bottomLeftTopRightRun, ratios);
                var ratioError = Math.sqrt(horzError.error * horzError.error + vertError.error * vertError.error + diagDownError.error * diagDownError.error + diagUpError.error * diagUpError.error);
                var avgSize = (horzError.averageSize + vertError.averageSize + diagDownError.averageSize + diagUpError.averageSize) / 4;
                var sizeError = (Math.pow(horzError.averageSize - avgSize, 2) + Math.pow(vertError.averageSize - avgSize, 2) + Math.pow(diagDownError.averageSize - avgSize, 2) + Math.pow(diagUpError.averageSize - avgSize, 2)) / avgSize;
                return ratioError + sizeError;
              } catch (_a) {
                return Infinity;
              }
            }
            function recenterLocation(matrix, p) {
              var leftX = Math.round(p.x);
              while (matrix.get(leftX, Math.round(p.y))) {
                leftX--;
              }
              var rightX = Math.round(p.x);
              while (matrix.get(rightX, Math.round(p.y))) {
                rightX++;
              }
              var x = (leftX + rightX) / 2;
              var topY = Math.round(p.y);
              while (matrix.get(Math.round(x), topY)) {
                topY--;
              }
              var bottomY = Math.round(p.y);
              while (matrix.get(Math.round(x), bottomY)) {
                bottomY++;
              }
              var y = (topY + bottomY) / 2;
              return { x, y };
            }
            function locate(matrix) {
              var finderPatternQuads = [];
              var activeFinderPatternQuads = [];
              var alignmentPatternQuads = [];
              var activeAlignmentPatternQuads = [];
              var _loop_1 = function(y2) {
                var length_1 = 0;
                var lastBit = false;
                var scans = [0, 0, 0, 0, 0];
                var _loop_2 = function(x2) {
                  var v = matrix.get(x2, y2);
                  if (v === lastBit) {
                    length_1++;
                  } else {
                    scans = [scans[1], scans[2], scans[3], scans[4], length_1];
                    length_1 = 1;
                    lastBit = v;
                    var averageFinderPatternBlocksize = sum(scans) / 7;
                    var validFinderPattern = Math.abs(scans[0] - averageFinderPatternBlocksize) < averageFinderPatternBlocksize && Math.abs(scans[1] - averageFinderPatternBlocksize) < averageFinderPatternBlocksize && Math.abs(scans[2] - 3 * averageFinderPatternBlocksize) < 3 * averageFinderPatternBlocksize && Math.abs(scans[3] - averageFinderPatternBlocksize) < averageFinderPatternBlocksize && Math.abs(scans[4] - averageFinderPatternBlocksize) < averageFinderPatternBlocksize && !v;
                    var averageAlignmentPatternBlocksize = sum(scans.slice(-3)) / 3;
                    var validAlignmentPattern = Math.abs(scans[2] - averageAlignmentPatternBlocksize) < averageAlignmentPatternBlocksize && Math.abs(scans[3] - averageAlignmentPatternBlocksize) < averageAlignmentPatternBlocksize && Math.abs(scans[4] - averageAlignmentPatternBlocksize) < averageAlignmentPatternBlocksize && v;
                    if (validFinderPattern) {
                      var endX_1 = x2 - scans[3] - scans[4];
                      var startX_1 = endX_1 - scans[2];
                      var line = { startX: startX_1, endX: endX_1, y: y2 };
                      var matchingQuads = activeFinderPatternQuads.filter(function(q) {
                        return startX_1 >= q.bottom.startX && startX_1 <= q.bottom.endX || endX_1 >= q.bottom.startX && startX_1 <= q.bottom.endX || startX_1 <= q.bottom.startX && endX_1 >= q.bottom.endX && (scans[2] / (q.bottom.endX - q.bottom.startX) < MAX_QUAD_RATIO && scans[2] / (q.bottom.endX - q.bottom.startX) > MIN_QUAD_RATIO);
                      });
                      if (matchingQuads.length > 0) {
                        matchingQuads[0].bottom = line;
                      } else {
                        activeFinderPatternQuads.push({ top: line, bottom: line });
                      }
                    }
                    if (validAlignmentPattern) {
                      var endX_2 = x2 - scans[4];
                      var startX_2 = endX_2 - scans[3];
                      var line = { startX: startX_2, y: y2, endX: endX_2 };
                      var matchingQuads = activeAlignmentPatternQuads.filter(function(q) {
                        return startX_2 >= q.bottom.startX && startX_2 <= q.bottom.endX || endX_2 >= q.bottom.startX && startX_2 <= q.bottom.endX || startX_2 <= q.bottom.startX && endX_2 >= q.bottom.endX && (scans[2] / (q.bottom.endX - q.bottom.startX) < MAX_QUAD_RATIO && scans[2] / (q.bottom.endX - q.bottom.startX) > MIN_QUAD_RATIO);
                      });
                      if (matchingQuads.length > 0) {
                        matchingQuads[0].bottom = line;
                      } else {
                        activeAlignmentPatternQuads.push({ top: line, bottom: line });
                      }
                    }
                  }
                };
                for (var x = -1; x <= matrix.width; x++) {
                  _loop_2(x);
                }
                finderPatternQuads.push.apply(finderPatternQuads, activeFinderPatternQuads.filter(function(q) {
                  return q.bottom.y !== y2 && q.bottom.y - q.top.y >= 2;
                }));
                activeFinderPatternQuads = activeFinderPatternQuads.filter(function(q) {
                  return q.bottom.y === y2;
                });
                alignmentPatternQuads.push.apply(alignmentPatternQuads, activeAlignmentPatternQuads.filter(function(q) {
                  return q.bottom.y !== y2;
                }));
                activeAlignmentPatternQuads = activeAlignmentPatternQuads.filter(function(q) {
                  return q.bottom.y === y2;
                });
              };
              for (var y = 0; y <= matrix.height; y++) {
                _loop_1(y);
              }
              finderPatternQuads.push.apply(finderPatternQuads, activeFinderPatternQuads.filter(function(q) {
                return q.bottom.y - q.top.y >= 2;
              }));
              alignmentPatternQuads.push.apply(alignmentPatternQuads, activeAlignmentPatternQuads);
              var finderPatternGroups = finderPatternQuads.filter(function(q) {
                return q.bottom.y - q.top.y >= 2;
              }).map(function(q) {
                var x = (q.top.startX + q.top.endX + q.bottom.startX + q.bottom.endX) / 4;
                var y2 = (q.top.y + q.bottom.y + 1) / 2;
                if (!matrix.get(Math.round(x), Math.round(y2))) {
                  return;
                }
                var lengths = [q.top.endX - q.top.startX, q.bottom.endX - q.bottom.startX, q.bottom.y - q.top.y + 1];
                var size = sum(lengths) / lengths.length;
                var score = scorePattern({ x: Math.round(x), y: Math.round(y2) }, [1, 1, 3, 1, 1], matrix);
                return { score, x, y: y2, size };
              }).filter(function(q) {
                return !!q;
              }).sort(function(a, b) {
                return a.score - b.score;
              }).map(function(point, i, finderPatterns) {
                if (i > MAX_FINDERPATTERNS_TO_SEARCH) {
                  return null;
                }
                var otherPoints = finderPatterns.filter(function(p, ii) {
                  return i !== ii;
                }).map(function(p) {
                  return { x: p.x, y: p.y, score: p.score + Math.pow(p.size - point.size, 2) / point.size, size: p.size };
                }).sort(function(a, b) {
                  return a.score - b.score;
                });
                if (otherPoints.length < 2) {
                  return null;
                }
                var score = point.score + otherPoints[0].score + otherPoints[1].score;
                return { points: [point].concat(otherPoints.slice(0, 2)), score };
              }).filter(function(q) {
                return !!q;
              }).sort(function(a, b) {
                return a.score - b.score;
              });
              if (finderPatternGroups.length === 0) {
                return null;
              }
              var _a = reorderFinderPatterns(finderPatternGroups[0].points[0], finderPatternGroups[0].points[1], finderPatternGroups[0].points[2]), topRight = _a.topRight, topLeft = _a.topLeft, bottomLeft = _a.bottomLeft;
              var alignment = findAlignmentPattern(matrix, alignmentPatternQuads, topRight, topLeft, bottomLeft);
              var result = [];
              if (alignment) {
                result.push({
                  alignmentPattern: { x: alignment.alignmentPattern.x, y: alignment.alignmentPattern.y },
                  bottomLeft: { x: bottomLeft.x, y: bottomLeft.y },
                  dimension: alignment.dimension,
                  topLeft: { x: topLeft.x, y: topLeft.y },
                  topRight: { x: topRight.x, y: topRight.y }
                });
              }
              var midTopRight = recenterLocation(matrix, topRight);
              var midTopLeft = recenterLocation(matrix, topLeft);
              var midBottomLeft = recenterLocation(matrix, bottomLeft);
              var centeredAlignment = findAlignmentPattern(matrix, alignmentPatternQuads, midTopRight, midTopLeft, midBottomLeft);
              if (centeredAlignment) {
                result.push({
                  alignmentPattern: { x: centeredAlignment.alignmentPattern.x, y: centeredAlignment.alignmentPattern.y },
                  bottomLeft: { x: midBottomLeft.x, y: midBottomLeft.y },
                  topLeft: { x: midTopLeft.x, y: midTopLeft.y },
                  topRight: { x: midTopRight.x, y: midTopRight.y },
                  dimension: centeredAlignment.dimension
                });
              }
              if (result.length === 0) {
                return null;
              }
              return result;
            }
            exports2.locate = locate;
            function findAlignmentPattern(matrix, alignmentPatternQuads, topRight, topLeft, bottomLeft) {
              var _a;
              var dimension;
              var moduleSize;
              try {
                _a = computeDimension(topLeft, topRight, bottomLeft, matrix), dimension = _a.dimension, moduleSize = _a.moduleSize;
              } catch (e) {
                return null;
              }
              var bottomRightFinderPattern = {
                x: topRight.x - topLeft.x + bottomLeft.x,
                y: topRight.y - topLeft.y + bottomLeft.y
              };
              var modulesBetweenFinderPatterns = (distance(topLeft, bottomLeft) + distance(topLeft, topRight)) / 2 / moduleSize;
              var correctionToTopLeft = 1 - 3 / modulesBetweenFinderPatterns;
              var expectedAlignmentPattern = {
                x: topLeft.x + correctionToTopLeft * (bottomRightFinderPattern.x - topLeft.x),
                y: topLeft.y + correctionToTopLeft * (bottomRightFinderPattern.y - topLeft.y)
              };
              var alignmentPatterns = alignmentPatternQuads.map(function(q) {
                var x = (q.top.startX + q.top.endX + q.bottom.startX + q.bottom.endX) / 4;
                var y = (q.top.y + q.bottom.y + 1) / 2;
                if (!matrix.get(Math.floor(x), Math.floor(y))) {
                  return;
                }
                var lengths = [q.top.endX - q.top.startX, q.bottom.endX - q.bottom.startX, q.bottom.y - q.top.y + 1];
                var size = sum(lengths) / lengths.length;
                var sizeScore = scorePattern({ x: Math.floor(x), y: Math.floor(y) }, [1, 1, 1], matrix);
                var score = sizeScore + distance({ x, y }, expectedAlignmentPattern);
                return { x, y, score };
              }).filter(function(v) {
                return !!v;
              }).sort(function(a, b) {
                return a.score - b.score;
              });
              var alignmentPattern = modulesBetweenFinderPatterns >= 15 && alignmentPatterns.length ? alignmentPatterns[0] : expectedAlignmentPattern;
              return { alignmentPattern, dimension };
            }
          })
          /******/
        ])["default"]
      );
    });
  }
});

// node_modules/@unimusic/chromaprint/dist/chromaprint.js
var createChromaprintModule, chromaprint_default;
var init_chromaprint = __esm({
  "node_modules/@unimusic/chromaprint/dist/chromaprint.js"() {
    createChromaprintModule = /* @__PURE__ */ (() => {
      return (async function(moduleArg = {}) {
        var moduleRtn;
        var Module2 = moduleArg;
        var ENVIRONMENT_IS_WEB = true;
        var ENVIRONMENT_IS_WORKER = false;
        var ENVIRONMENT_IS_NODE = false;
        var ENVIRONMENT_IS_SHELL = false;
        var arguments_ = [];
        var thisProgram = "./this.program";
        var quit_ = (status, toThrow) => {
          throw toThrow;
        };
        var _scriptName = import.meta.url;
        var scriptDirectory = "";
        function locateFile(path) {
          if (Module2["locateFile"]) {
            return Module2["locateFile"](path, scriptDirectory);
          }
          return scriptDirectory + path;
        }
        var readAsync, readBinary;
        if (ENVIRONMENT_IS_SHELL) {
          const isNode = typeof process == "object" && process.versions?.node && process.type != "renderer";
          if (isNode || typeof window == "object" || typeof WorkerGlobalScope != "undefined") throw new Error("not compiled for this environment (did you build to HTML and try to run it not on the web, or set ENVIRONMENT to something - like node - and run it someplace else - like on the web?)");
        } else if (ENVIRONMENT_IS_WEB || ENVIRONMENT_IS_WORKER) {
          try {
            scriptDirectory = new URL(".", _scriptName).href;
          } catch {
          }
          if (!(typeof window == "object" || typeof WorkerGlobalScope != "undefined")) throw new Error("not compiled for this environment (did you build to HTML and try to run it not on the web, or set ENVIRONMENT to something - like node - and run it someplace else - like on the web?)");
          {
            readAsync = async (url) => {
              assert(!isFileURI(url), "readAsync does not work with file:// URLs");
              var response = await fetch(url, { credentials: "same-origin" });
              if (response.ok) {
                return response.arrayBuffer();
              }
              throw new Error(response.status + " : " + response.url);
            };
          }
        } else {
          throw new Error("environment detection error");
        }
        var out = console.log.bind(console);
        var err = console.error.bind(console);
        assert(!ENVIRONMENT_IS_WORKER, "worker environment detected but not enabled at build time.  Add `worker` to `-sENVIRONMENT` to enable.");
        assert(!ENVIRONMENT_IS_NODE, "node environment detected but not enabled at build time.  Add `node` to `-sENVIRONMENT` to enable.");
        assert(!ENVIRONMENT_IS_SHELL, "shell environment detected but not enabled at build time.  Add `shell` to `-sENVIRONMENT` to enable.");
        var wasmBinary;
        if (typeof WebAssembly != "object") {
          err("no native wasm support detected");
        }
        var ABORT = false;
        var EXITSTATUS;
        function assert(condition, text) {
          if (!condition) {
            abort("Assertion failed" + (text ? ": " + text : ""));
          }
        }
        var isFileURI = (filename) => filename.startsWith("file://");
        function writeStackCookie() {
          var max = _emscripten_stack_get_end();
          assert((max & 3) == 0);
          if (max == 0) {
            max += 4;
          }
          HEAPU32[max >> 2] = 34821223;
          HEAPU32[max + 4 >> 2] = 2310721022;
          HEAPU32[0 >> 2] = 1668509029;
        }
        function checkStackCookie() {
          if (ABORT) return;
          var max = _emscripten_stack_get_end();
          if (max == 0) {
            max += 4;
          }
          var cookie1 = HEAPU32[max >> 2];
          var cookie2 = HEAPU32[max + 4 >> 2];
          if (cookie1 != 34821223 || cookie2 != 2310721022) {
            abort(`Stack overflow! Stack cookie has been overwritten at ${ptrToString(max)}, expected hex dwords 0x89BACDFE and 0x2135467, but received ${ptrToString(cookie2)} ${ptrToString(cookie1)}`);
          }
          if (HEAPU32[0 >> 2] != 1668509029) {
            abort("Runtime error: The application has corrupted its heap memory area (address zero)!");
          }
        }
        var runtimeDebug = true;
        (() => {
          var h16 = new Int16Array(1);
          var h8 = new Int8Array(h16.buffer);
          h16[0] = 25459;
          if (h8[0] !== 115 || h8[1] !== 99) throw "Runtime error: expected the system to be little-endian! (Run with -sSUPPORT_BIG_ENDIAN to bypass)";
        })();
        function consumedModuleProp(prop) {
          if (!Object.getOwnPropertyDescriptor(Module2, prop)) {
            Object.defineProperty(Module2, prop, { configurable: true, set() {
              abort(`Attempt to set \`Module.${prop}\` after it has already been processed.  This can happen, for example, when code is injected via '--post-js' rather than '--pre-js'`);
            } });
          }
        }
        function makeInvalidEarlyAccess(name) {
          return () => assert(false, `call to '${name}' via reference taken before Wasm module initialization`);
        }
        function ignoredModuleProp(prop) {
          if (Object.getOwnPropertyDescriptor(Module2, prop)) {
            abort(`\`Module.${prop}\` was supplied but \`${prop}\` not included in INCOMING_MODULE_JS_API`);
          }
        }
        function isExportedByForceFilesystem(name) {
          return name === "FS_createPath" || name === "FS_createDataFile" || name === "FS_createPreloadedFile" || name === "FS_unlink" || name === "addRunDependency" || name === "FS_createLazyFile" || name === "FS_createDevice" || name === "removeRunDependency";
        }
        function hookGlobalSymbolAccess(sym, func) {
          if (typeof globalThis != "undefined" && !Object.getOwnPropertyDescriptor(globalThis, sym)) {
            Object.defineProperty(globalThis, sym, { configurable: true, get() {
              func();
              return void 0;
            } });
          }
        }
        function missingGlobal(sym, msg) {
          hookGlobalSymbolAccess(sym, () => {
            warnOnce(`\`${sym}\` is not longer defined by emscripten. ${msg}`);
          });
        }
        missingGlobal("buffer", "Please use HEAP8.buffer or wasmMemory.buffer");
        missingGlobal("asm", "Please use wasmExports instead");
        function missingLibrarySymbol(sym) {
          hookGlobalSymbolAccess(sym, () => {
            var msg = `\`${sym}\` is a library symbol and not included by default; add it to your library.js __deps or to DEFAULT_LIBRARY_FUNCS_TO_INCLUDE on the command line`;
            var librarySymbol = sym;
            if (!librarySymbol.startsWith("_")) {
              librarySymbol = "$" + sym;
            }
            msg += ` (e.g. -sDEFAULT_LIBRARY_FUNCS_TO_INCLUDE='${librarySymbol}')`;
            if (isExportedByForceFilesystem(sym)) {
              msg += ". Alternatively, forcing filesystem support (-sFORCE_FILESYSTEM) can export this for you";
            }
            warnOnce(msg);
          });
          unexportedRuntimeSymbol(sym);
        }
        function unexportedRuntimeSymbol(sym) {
          if (!Object.getOwnPropertyDescriptor(Module2, sym)) {
            Object.defineProperty(Module2, sym, { configurable: true, get() {
              var msg = `'${sym}' was not exported. add it to EXPORTED_RUNTIME_METHODS (see the Emscripten FAQ)`;
              if (isExportedByForceFilesystem(sym)) {
                msg += ". Alternatively, forcing filesystem support (-sFORCE_FILESYSTEM) can export this for you";
              }
              abort(msg);
            } });
          }
        }
        var readyPromiseResolve, readyPromiseReject;
        var wasmMemory;
        var HEAP8, HEAPU8, HEAP16, HEAPU16, HEAP32, HEAPU32, HEAPF32, HEAPF64;
        var HEAP64, HEAPU64;
        var runtimeInitialized = false;
        function updateMemoryViews() {
          var b = wasmMemory.buffer;
          HEAP8 = new Int8Array(b);
          Module2["HEAP16"] = HEAP16 = new Int16Array(b);
          HEAPU8 = new Uint8Array(b);
          HEAPU16 = new Uint16Array(b);
          Module2["HEAP32"] = HEAP32 = new Int32Array(b);
          HEAPU32 = new Uint32Array(b);
          HEAPF32 = new Float32Array(b);
          HEAPF64 = new Float64Array(b);
          HEAP64 = new BigInt64Array(b);
          HEAPU64 = new BigUint64Array(b);
        }
        assert(typeof Int32Array != "undefined" && typeof Float64Array !== "undefined" && Int32Array.prototype.subarray != void 0 && Int32Array.prototype.set != void 0, "JS engine does not provide full typed array support");
        function preRun() {
          if (Module2["preRun"]) {
            if (typeof Module2["preRun"] == "function") Module2["preRun"] = [Module2["preRun"]];
            while (Module2["preRun"].length) {
              addOnPreRun(Module2["preRun"].shift());
            }
          }
          consumedModuleProp("preRun");
          callRuntimeCallbacks(onPreRuns);
        }
        function initRuntime() {
          assert(!runtimeInitialized);
          runtimeInitialized = true;
          checkStackCookie();
          wasmExports["__wasm_call_ctors"]();
        }
        function postRun() {
          checkStackCookie();
          if (Module2["postRun"]) {
            if (typeof Module2["postRun"] == "function") Module2["postRun"] = [Module2["postRun"]];
            while (Module2["postRun"].length) {
              addOnPostRun(Module2["postRun"].shift());
            }
          }
          consumedModuleProp("postRun");
          callRuntimeCallbacks(onPostRuns);
        }
        var runDependencies = 0;
        var dependenciesFulfilled = null;
        var runDependencyTracking = {};
        var runDependencyWatcher = null;
        function addRunDependency(id) {
          runDependencies++;
          Module2["monitorRunDependencies"]?.(runDependencies);
          if (id) {
            assert(!runDependencyTracking[id]);
            runDependencyTracking[id] = 1;
            if (runDependencyWatcher === null && typeof setInterval != "undefined") {
              runDependencyWatcher = setInterval(() => {
                if (ABORT) {
                  clearInterval(runDependencyWatcher);
                  runDependencyWatcher = null;
                  return;
                }
                var shown = false;
                for (var dep in runDependencyTracking) {
                  if (!shown) {
                    shown = true;
                    err("still waiting on run dependencies:");
                  }
                  err(`dependency: ${dep}`);
                }
                if (shown) {
                  err("(end of list)");
                }
              }, 1e4);
            }
          } else {
            err("warning: run dependency added without ID");
          }
        }
        function removeRunDependency(id) {
          runDependencies--;
          Module2["monitorRunDependencies"]?.(runDependencies);
          if (id) {
            assert(runDependencyTracking[id]);
            delete runDependencyTracking[id];
          } else {
            err("warning: run dependency removed without ID");
          }
          if (runDependencies == 0) {
            if (runDependencyWatcher !== null) {
              clearInterval(runDependencyWatcher);
              runDependencyWatcher = null;
            }
            if (dependenciesFulfilled) {
              var callback = dependenciesFulfilled;
              dependenciesFulfilled = null;
              callback();
            }
          }
        }
        function abort(what) {
          Module2["onAbort"]?.(what);
          what = "Aborted(" + what + ")";
          err(what);
          ABORT = true;
          var e = new WebAssembly.RuntimeError(what);
          readyPromiseReject?.(e);
          throw e;
        }
        var FS = { error() {
          abort("Filesystem support (FS) was not included. The problem is that you are using files from JS, but files were not used from C/C++, so filesystem support was not auto-included. You can force-include filesystem support with -sFORCE_FILESYSTEM");
        }, init() {
          FS.error();
        }, createDataFile() {
          FS.error();
        }, createPreloadedFile() {
          FS.error();
        }, createLazyFile() {
          FS.error();
        }, open() {
          FS.error();
        }, mkdev() {
          FS.error();
        }, registerDevice() {
          FS.error();
        }, analyzePath() {
          FS.error();
        }, ErrnoError() {
          FS.error();
        } };
        function createExportWrapper(name, nargs) {
          return (...args) => {
            assert(runtimeInitialized, `native function \`${name}\` called before runtime initialization`);
            var f = wasmExports[name];
            assert(f, `exported native function \`${name}\` not found`);
            assert(args.length <= nargs, `native function \`${name}\` called with ${args.length} args but expects ${nargs}`);
            return f(...args);
          };
        }
        var wasmBinaryFile;
        function findWasmBinary() {
          if (Module2["locateFile"]) {
            return locateFile("chromaprint.wasm");
          }
          return new URL("chromaprint.wasm", import.meta.url).href;
        }
        function getBinarySync(file) {
          if (file == wasmBinaryFile && wasmBinary) {
            return new Uint8Array(wasmBinary);
          }
          if (readBinary) {
            return readBinary(file);
          }
          throw "both async and sync fetching of the wasm failed";
        }
        async function getWasmBinary(binaryFile) {
          if (!wasmBinary) {
            try {
              var response = await readAsync(binaryFile);
              return new Uint8Array(response);
            } catch {
            }
          }
          return getBinarySync(binaryFile);
        }
        async function instantiateArrayBuffer(binaryFile, imports) {
          try {
            var binary = await getWasmBinary(binaryFile);
            var instance = await WebAssembly.instantiate(binary, imports);
            return instance;
          } catch (reason) {
            err(`failed to asynchronously prepare wasm: ${reason}`);
            if (isFileURI(wasmBinaryFile)) {
              err(`warning: Loading from a file URI (${wasmBinaryFile}) is not supported in most browsers. See https://emscripten.org/docs/getting_started/FAQ.html#how-do-i-run-a-local-webserver-for-testing-why-does-my-program-stall-in-downloading-or-preparing`);
            }
            abort(reason);
          }
        }
        async function instantiateAsync(binary, binaryFile, imports) {
          if (!binary && typeof WebAssembly.instantiateStreaming == "function") {
            try {
              var response = fetch(binaryFile, { credentials: "same-origin" });
              var instantiationResult = await WebAssembly.instantiateStreaming(response, imports);
              return instantiationResult;
            } catch (reason) {
              err(`wasm streaming compile failed: ${reason}`);
              err("falling back to ArrayBuffer instantiation");
            }
          }
          return instantiateArrayBuffer(binaryFile, imports);
        }
        function getWasmImports() {
          return { env: wasmImports, wasi_snapshot_preview1: wasmImports };
        }
        async function createWasm() {
          function receiveInstance(instance, module) {
            wasmExports = instance.exports;
            wasmMemory = wasmExports["memory"];
            assert(wasmMemory, "memory not found in wasm exports");
            updateMemoryViews();
            assignWasmExports(wasmExports);
            removeRunDependency("wasm-instantiate");
            return wasmExports;
          }
          addRunDependency("wasm-instantiate");
          var trueModule = Module2;
          function receiveInstantiationResult(result2) {
            assert(Module2 === trueModule, "the Module object should not be replaced during async compilation - perhaps the order of HTML elements is wrong?");
            trueModule = null;
            return receiveInstance(result2["instance"]);
          }
          var info = getWasmImports();
          if (Module2["instantiateWasm"]) {
            return new Promise((resolve, reject) => {
              try {
                Module2["instantiateWasm"](info, (mod, inst) => {
                  resolve(receiveInstance(mod, inst));
                });
              } catch (e) {
                err(`Module.instantiateWasm callback failed with error: ${e}`);
                reject(e);
              }
            });
          }
          wasmBinaryFile ??= findWasmBinary();
          var result = await instantiateAsync(wasmBinary, wasmBinaryFile, info);
          var exports = receiveInstantiationResult(result);
          return exports;
        }
        class ExitStatus {
          name = "ExitStatus";
          constructor(status) {
            this.message = `Program terminated with exit(${status})`;
            this.status = status;
          }
        }
        var callRuntimeCallbacks = (callbacks) => {
          while (callbacks.length > 0) {
            callbacks.shift()(Module2);
          }
        };
        var onPostRuns = [];
        var addOnPostRun = (cb) => onPostRuns.push(cb);
        var onPreRuns = [];
        var addOnPreRun = (cb) => onPreRuns.push(cb);
        function getValue(ptr, type = "i8") {
          if (type.endsWith("*")) type = "*";
          switch (type) {
            case "i1":
              return HEAP8[ptr];
            case "i8":
              return HEAP8[ptr];
            case "i16":
              return HEAP16[ptr >> 1];
            case "i32":
              return HEAP32[ptr >> 2];
            case "i64":
              return HEAP64[ptr >> 3];
            case "float":
              return HEAPF32[ptr >> 2];
            case "double":
              return HEAPF64[ptr >> 3];
            case "*":
              return HEAPU32[ptr >> 2];
            default:
              abort(`invalid type for getValue: ${type}`);
          }
        }
        var noExitRuntime = true;
        var ptrToString = (ptr) => {
          assert(typeof ptr === "number");
          ptr >>>= 0;
          return "0x" + ptr.toString(16).padStart(8, "0");
        };
        var stackRestore = (val) => __emscripten_stack_restore(val);
        var stackSave = () => _emscripten_stack_get_current();
        var warnOnce = (text) => {
          warnOnce.shown ||= {};
          if (!warnOnce.shown[text]) {
            warnOnce.shown[text] = 1;
            err(text);
          }
        };
        class ExceptionInfo {
          constructor(excPtr) {
            this.excPtr = excPtr;
            this.ptr = excPtr - 24;
          }
          set_type(type) {
            HEAPU32[this.ptr + 4 >> 2] = type;
          }
          get_type() {
            return HEAPU32[this.ptr + 4 >> 2];
          }
          set_destructor(destructor) {
            HEAPU32[this.ptr + 8 >> 2] = destructor;
          }
          get_destructor() {
            return HEAPU32[this.ptr + 8 >> 2];
          }
          set_caught(caught) {
            caught = caught ? 1 : 0;
            HEAP8[this.ptr + 12] = caught;
          }
          get_caught() {
            return HEAP8[this.ptr + 12] != 0;
          }
          set_rethrown(rethrown) {
            rethrown = rethrown ? 1 : 0;
            HEAP8[this.ptr + 13] = rethrown;
          }
          get_rethrown() {
            return HEAP8[this.ptr + 13] != 0;
          }
          init(type, destructor) {
            this.set_adjusted_ptr(0);
            this.set_type(type);
            this.set_destructor(destructor);
          }
          set_adjusted_ptr(adjustedPtr) {
            HEAPU32[this.ptr + 16 >> 2] = adjustedPtr;
          }
          get_adjusted_ptr() {
            return HEAPU32[this.ptr + 16 >> 2];
          }
        }
        var exceptionLast = 0;
        var uncaughtExceptionCount = 0;
        var ___cxa_throw = (ptr, type, destructor) => {
          var info = new ExceptionInfo(ptr);
          info.init(type, destructor);
          exceptionLast = ptr;
          uncaughtExceptionCount++;
          assert(false, "Exception thrown, but exception catching is not enabled. Compile with -sNO_DISABLE_EXCEPTION_CATCHING or -sEXCEPTION_CATCHING_ALLOWED=[..] to catch.");
        };
        var __abort_js = () => abort("native code called abort()");
        var runtimeKeepaliveCounter = 0;
        var __emscripten_runtime_keepalive_clear = () => {
          noExitRuntime = false;
          runtimeKeepaliveCounter = 0;
        };
        var timers = {};
        var handleException = (e) => {
          if (e instanceof ExitStatus || e == "unwind") {
            return EXITSTATUS;
          }
          checkStackCookie();
          if (e instanceof WebAssembly.RuntimeError) {
            if (_emscripten_stack_get_current() <= 0) {
              err("Stack overflow detected.  You can try increasing -sSTACK_SIZE (currently set to 65536)");
            }
          }
          quit_(1, e);
        };
        var keepRuntimeAlive = () => noExitRuntime || runtimeKeepaliveCounter > 0;
        var _proc_exit = (code) => {
          EXITSTATUS = code;
          if (!keepRuntimeAlive()) {
            Module2["onExit"]?.(code);
            ABORT = true;
          }
          quit_(code, new ExitStatus(code));
        };
        var exitJS = (status, implicit) => {
          EXITSTATUS = status;
          checkUnflushedContent();
          if (keepRuntimeAlive() && !implicit) {
            var msg = `program exited (with status: ${status}), but keepRuntimeAlive() is set (counter=${runtimeKeepaliveCounter}) due to an async operation, so halting execution but not exiting the runtime or preventing further async execution (you can use emscripten_force_exit, if you want to force a true shutdown)`;
            readyPromiseReject?.(msg);
            err(msg);
          }
          _proc_exit(status);
        };
        var _exit = exitJS;
        var maybeExit = () => {
          if (!keepRuntimeAlive()) {
            try {
              _exit(EXITSTATUS);
            } catch (e) {
              handleException(e);
            }
          }
        };
        var callUserCallback = (func) => {
          if (ABORT) {
            err("user callback triggered after runtime exited or application aborted.  Ignoring.");
            return;
          }
          try {
            func();
            maybeExit();
          } catch (e) {
            handleException(e);
          }
        };
        var _emscripten_get_now = () => performance.now();
        var __setitimer_js = (which, timeout_ms) => {
          if (timers[which]) {
            clearTimeout(timers[which].id);
            delete timers[which];
          }
          if (!timeout_ms) return 0;
          var id = setTimeout(() => {
            assert(which in timers);
            delete timers[which];
            callUserCallback(() => __emscripten_timeout(which, _emscripten_get_now()));
          }, timeout_ms);
          timers[which] = { id, timeout_ms };
          return 0;
        };
        var _emscripten_date_now = () => Date.now();
        var UTF8Decoder = typeof TextDecoder != "undefined" ? new TextDecoder() : void 0;
        var UTF8ArrayToString = (heapOrArray, idx = 0, maxBytesToRead = NaN) => {
          var endIdx = idx + maxBytesToRead;
          var endPtr = idx;
          while (heapOrArray[endPtr] && !(endPtr >= endIdx)) ++endPtr;
          if (endPtr - idx > 16 && heapOrArray.buffer && UTF8Decoder) {
            return UTF8Decoder.decode(heapOrArray.subarray(idx, endPtr));
          }
          var str = "";
          while (idx < endPtr) {
            var u0 = heapOrArray[idx++];
            if (!(u0 & 128)) {
              str += String.fromCharCode(u0);
              continue;
            }
            var u1 = heapOrArray[idx++] & 63;
            if ((u0 & 224) == 192) {
              str += String.fromCharCode((u0 & 31) << 6 | u1);
              continue;
            }
            var u2 = heapOrArray[idx++] & 63;
            if ((u0 & 240) == 224) {
              u0 = (u0 & 15) << 12 | u1 << 6 | u2;
            } else {
              if ((u0 & 248) != 240) warnOnce("Invalid UTF-8 leading byte " + ptrToString(u0) + " encountered when deserializing a UTF-8 string in wasm memory to a JS string!");
              u0 = (u0 & 7) << 18 | u1 << 12 | u2 << 6 | heapOrArray[idx++] & 63;
            }
            if (u0 < 65536) {
              str += String.fromCharCode(u0);
            } else {
              var ch = u0 - 65536;
              str += String.fromCharCode(55296 | ch >> 10, 56320 | ch & 1023);
            }
          }
          return str;
        };
        var UTF8ToString = (ptr, maxBytesToRead) => {
          assert(typeof ptr == "number", `UTF8ToString expects a number (got ${typeof ptr})`);
          return ptr ? UTF8ArrayToString(HEAPU8, ptr, maxBytesToRead) : "";
        };
        var _emscripten_err = (str) => err(UTF8ToString(str));
        var getHeapMax = () => 2147483648;
        var alignMemory = (size, alignment) => {
          assert(alignment, "alignment argument is required");
          return Math.ceil(size / alignment) * alignment;
        };
        var growMemory = (size) => {
          var b = wasmMemory.buffer;
          var pages = (size - b.byteLength + 65535) / 65536 | 0;
          try {
            wasmMemory.grow(pages);
            updateMemoryViews();
            return 1;
          } catch (e) {
            err(`growMemory: Attempted to grow heap from ${b.byteLength} bytes to ${size} bytes, but got error: ${e}`);
          }
        };
        var _emscripten_resize_heap = (requestedSize) => {
          var oldSize = HEAPU8.length;
          requestedSize >>>= 0;
          assert(requestedSize > oldSize);
          var maxHeapSize = getHeapMax();
          if (requestedSize > maxHeapSize) {
            err(`Cannot enlarge memory, requested ${requestedSize} bytes, but the limit is ${maxHeapSize} bytes!`);
            return false;
          }
          for (var cutDown = 1; cutDown <= 4; cutDown *= 2) {
            var overGrownHeapSize = oldSize * (1 + 0.2 / cutDown);
            overGrownHeapSize = Math.min(overGrownHeapSize, requestedSize + 100663296);
            var newSize = Math.min(maxHeapSize, alignMemory(Math.max(requestedSize, overGrownHeapSize), 65536));
            var replacement = growMemory(newSize);
            if (replacement) {
              return true;
            }
          }
          err(`Failed to grow the heap from ${oldSize} bytes to ${newSize} bytes, not enough memory!`);
          return false;
        };
        var ENV = {};
        var getExecutableName = () => thisProgram || "./this.program";
        var getEnvStrings = () => {
          if (!getEnvStrings.strings) {
            var lang = (typeof navigator == "object" && navigator.language || "C").replace("-", "_") + ".UTF-8";
            var env = { USER: "web_user", LOGNAME: "web_user", PATH: "/", PWD: "/", HOME: "/home/web_user", LANG: lang, _: getExecutableName() };
            for (var x in ENV) {
              if (ENV[x] === void 0) delete env[x];
              else env[x] = ENV[x];
            }
            var strings = [];
            for (var x in env) {
              strings.push(`${x}=${env[x]}`);
            }
            getEnvStrings.strings = strings;
          }
          return getEnvStrings.strings;
        };
        var stringToUTF8Array = (str, heap, outIdx, maxBytesToWrite) => {
          assert(typeof str === "string", `stringToUTF8Array expects a string (got ${typeof str})`);
          if (!(maxBytesToWrite > 0)) return 0;
          var startIdx = outIdx;
          var endIdx = outIdx + maxBytesToWrite - 1;
          for (var i = 0; i < str.length; ++i) {
            var u = str.codePointAt(i);
            if (u <= 127) {
              if (outIdx >= endIdx) break;
              heap[outIdx++] = u;
            } else if (u <= 2047) {
              if (outIdx + 1 >= endIdx) break;
              heap[outIdx++] = 192 | u >> 6;
              heap[outIdx++] = 128 | u & 63;
            } else if (u <= 65535) {
              if (outIdx + 2 >= endIdx) break;
              heap[outIdx++] = 224 | u >> 12;
              heap[outIdx++] = 128 | u >> 6 & 63;
              heap[outIdx++] = 128 | u & 63;
            } else {
              if (outIdx + 3 >= endIdx) break;
              if (u > 1114111) warnOnce("Invalid Unicode code point " + ptrToString(u) + " encountered when serializing a JS string to a UTF-8 string in wasm memory! (Valid unicode code points should be in range 0-0x10FFFF).");
              heap[outIdx++] = 240 | u >> 18;
              heap[outIdx++] = 128 | u >> 12 & 63;
              heap[outIdx++] = 128 | u >> 6 & 63;
              heap[outIdx++] = 128 | u & 63;
              i++;
            }
          }
          heap[outIdx] = 0;
          return outIdx - startIdx;
        };
        var stringToUTF8 = (str, outPtr, maxBytesToWrite) => {
          assert(typeof maxBytesToWrite == "number", "stringToUTF8(str, outPtr, maxBytesToWrite) is missing the third parameter that specifies the length of the output buffer!");
          return stringToUTF8Array(str, HEAPU8, outPtr, maxBytesToWrite);
        };
        var _environ_get = (__environ, environ_buf) => {
          var bufSize = 0;
          var envp = 0;
          for (var string of getEnvStrings()) {
            var ptr = environ_buf + bufSize;
            HEAPU32[__environ + envp >> 2] = ptr;
            bufSize += stringToUTF8(string, ptr, Infinity) + 1;
            envp += 4;
          }
          return 0;
        };
        var lengthBytesUTF8 = (str) => {
          var len = 0;
          for (var i = 0; i < str.length; ++i) {
            var c = str.charCodeAt(i);
            if (c <= 127) {
              len++;
            } else if (c <= 2047) {
              len += 2;
            } else if (c >= 55296 && c <= 57343) {
              len += 4;
              ++i;
            } else {
              len += 3;
            }
          }
          return len;
        };
        var _environ_sizes_get = (penviron_count, penviron_buf_size) => {
          var strings = getEnvStrings();
          HEAPU32[penviron_count >> 2] = strings.length;
          var bufSize = 0;
          for (var string of strings) {
            bufSize += lengthBytesUTF8(string) + 1;
          }
          HEAPU32[penviron_buf_size >> 2] = bufSize;
          return 0;
        };
        var _fd_close = (fd) => {
          abort("fd_close called without SYSCALLS_REQUIRE_FILESYSTEM");
        };
        var INT53_MAX = 9007199254740992;
        var INT53_MIN = -9007199254740992;
        var bigintToI53Checked = (num) => num < INT53_MIN || num > INT53_MAX ? NaN : Number(num);
        function _fd_seek(fd, offset, whence, newOffset) {
          offset = bigintToI53Checked(offset);
          return 70;
        }
        var printCharBuffers = [null, [], []];
        var printChar = (stream, curr) => {
          var buffer = printCharBuffers[stream];
          assert(buffer);
          if (curr === 0 || curr === 10) {
            (stream === 1 ? out : err)(UTF8ArrayToString(buffer));
            buffer.length = 0;
          } else {
            buffer.push(curr);
          }
        };
        var flush_NO_FILESYSTEM = () => {
          _fflush(0);
          if (printCharBuffers[1].length) printChar(1, 10);
          if (printCharBuffers[2].length) printChar(2, 10);
        };
        var _fd_write = (fd, iov, iovcnt, pnum) => {
          var num = 0;
          for (var i = 0; i < iovcnt; i++) {
            var ptr = HEAPU32[iov >> 2];
            var len = HEAPU32[iov + 4 >> 2];
            iov += 8;
            for (var j = 0; j < len; j++) {
              printChar(fd, HEAPU8[ptr + j]);
            }
            num += len;
          }
          HEAPU32[pnum >> 2] = num;
          return 0;
        };
        var initRandomFill = () => (view) => crypto.getRandomValues(view);
        var randomFill = (view) => {
          (randomFill = initRandomFill())(view);
        };
        var _random_get = (buffer, size) => {
          randomFill(HEAPU8.subarray(buffer, buffer + size));
          return 0;
        };
        var getCFunc = (ident) => {
          var func = Module2["_" + ident];
          assert(func, "Cannot call unknown function " + ident + ", make sure it is exported");
          return func;
        };
        var writeArrayToMemory = (array, buffer) => {
          assert(array.length >= 0, "writeArrayToMemory array must have a length (should be an array or typed array)");
          HEAP8.set(array, buffer);
        };
        var stackAlloc = (sz) => __emscripten_stack_alloc(sz);
        var stringToUTF8OnStack = (str) => {
          var size = lengthBytesUTF8(str) + 1;
          var ret = stackAlloc(size);
          stringToUTF8(str, ret, size);
          return ret;
        };
        var ccall = (ident, returnType, argTypes, args, opts) => {
          var toC = { string: (str) => {
            var ret2 = 0;
            if (str !== null && str !== void 0 && str !== 0) {
              ret2 = stringToUTF8OnStack(str);
            }
            return ret2;
          }, array: (arr) => {
            var ret2 = stackAlloc(arr.length);
            writeArrayToMemory(arr, ret2);
            return ret2;
          } };
          function convertReturnValue(ret2) {
            if (returnType === "string") {
              return UTF8ToString(ret2);
            }
            if (returnType === "boolean") return Boolean(ret2);
            return ret2;
          }
          var func = getCFunc(ident);
          var cArgs = [];
          var stack = 0;
          assert(returnType !== "array", 'Return type should not be "array".');
          if (args) {
            for (var i = 0; i < args.length; i++) {
              var converter = toC[argTypes[i]];
              if (converter) {
                if (stack === 0) stack = stackSave();
                cArgs[i] = converter(args[i]);
              } else {
                cArgs[i] = args[i];
              }
            }
          }
          var ret = func(...cArgs);
          function onDone(ret2) {
            if (stack !== 0) stackRestore(stack);
            return convertReturnValue(ret2);
          }
          ret = onDone(ret);
          return ret;
        };
        var cwrap = (ident, returnType, argTypes, opts) => (...args) => ccall(ident, returnType, argTypes, args, opts);
        {
          if (Module2["noExitRuntime"]) noExitRuntime = Module2["noExitRuntime"];
          if (Module2["print"]) out = Module2["print"];
          if (Module2["printErr"]) err = Module2["printErr"];
          if (Module2["wasmBinary"]) wasmBinary = Module2["wasmBinary"];
          Module2["FS_createDataFile"] = FS.createDataFile;
          Module2["FS_createPreloadedFile"] = FS.createPreloadedFile;
          checkIncomingModuleAPI();
          if (Module2["arguments"]) arguments_ = Module2["arguments"];
          if (Module2["thisProgram"]) thisProgram = Module2["thisProgram"];
          assert(typeof Module2["memoryInitializerPrefixURL"] == "undefined", "Module.memoryInitializerPrefixURL option was removed, use Module.locateFile instead");
          assert(typeof Module2["pthreadMainPrefixURL"] == "undefined", "Module.pthreadMainPrefixURL option was removed, use Module.locateFile instead");
          assert(typeof Module2["cdInitializerPrefixURL"] == "undefined", "Module.cdInitializerPrefixURL option was removed, use Module.locateFile instead");
          assert(typeof Module2["filePackagePrefixURL"] == "undefined", "Module.filePackagePrefixURL option was removed, use Module.locateFile instead");
          assert(typeof Module2["read"] == "undefined", "Module.read option was removed");
          assert(typeof Module2["readAsync"] == "undefined", "Module.readAsync option was removed (modify readAsync in JS)");
          assert(typeof Module2["readBinary"] == "undefined", "Module.readBinary option was removed (modify readBinary in JS)");
          assert(typeof Module2["setWindowTitle"] == "undefined", "Module.setWindowTitle option was removed (modify emscripten_set_window_title in JS)");
          assert(typeof Module2["TOTAL_MEMORY"] == "undefined", "Module.TOTAL_MEMORY has been renamed Module.INITIAL_MEMORY");
          assert(typeof Module2["ENVIRONMENT"] == "undefined", "Module.ENVIRONMENT has been deprecated. To force the environment, use the ENVIRONMENT compile-time option (for example, -sENVIRONMENT=web or -sENVIRONMENT=node)");
          assert(typeof Module2["STACK_SIZE"] == "undefined", "STACK_SIZE can no longer be set at runtime.  Use -sSTACK_SIZE at link time");
          assert(typeof Module2["wasmMemory"] == "undefined", "Use of `wasmMemory` detected.  Use -sIMPORTED_MEMORY to define wasmMemory externally");
          assert(typeof Module2["INITIAL_MEMORY"] == "undefined", "Detected runtime INITIAL_MEMORY setting.  Use -sIMPORTED_MEMORY to define wasmMemory dynamically");
        }
        Module2["ccall"] = ccall;
        Module2["cwrap"] = cwrap;
        Module2["getValue"] = getValue;
        Module2["UTF8ToString"] = UTF8ToString;
        var missingLibrarySymbols = ["writeI53ToI64", "writeI53ToI64Clamped", "writeI53ToI64Signaling", "writeI53ToU64Clamped", "writeI53ToU64Signaling", "readI53FromI64", "readI53FromU64", "convertI32PairToI53", "convertI32PairToI53Checked", "convertU32PairToI53", "getTempRet0", "setTempRet0", "zeroMemory", "withStackSave", "strError", "inetPton4", "inetNtop4", "inetPton6", "inetNtop6", "readSockaddr", "writeSockaddr", "emscriptenLog", "readEmAsmArgs", "jstoi_q", "autoResumeAudioContext", "getDynCaller", "dynCall", "runtimeKeepalivePush", "runtimeKeepalivePop", "asmjsMangle", "asyncLoad", "mmapAlloc", "HandleAllocator", "getNativeTypeSize", "getUniqueRunDependency", "addOnInit", "addOnPostCtor", "addOnPreMain", "addOnExit", "STACK_SIZE", "STACK_ALIGN", "POINTER_SIZE", "ASSERTIONS", "uleb128Encode", "sigToWasmTypes", "generateFuncType", "convertJsFunctionToWasm", "getEmptyTableSlot", "updateTableMap", "getFunctionAddress", "addFunction", "removeFunction", "reallyNegative", "unSign", "strLen", "reSign", "formatString", "intArrayFromString", "intArrayToString", "AsciiToString", "stringToAscii", "UTF16ToString", "stringToUTF16", "lengthBytesUTF16", "UTF32ToString", "stringToUTF32", "lengthBytesUTF32", "stringToNewUTF8", "registerKeyEventCallback", "maybeCStringToJsString", "findEventTarget", "getBoundingClientRect", "fillMouseEventData", "registerMouseEventCallback", "registerWheelEventCallback", "registerUiEventCallback", "registerFocusEventCallback", "fillDeviceOrientationEventData", "registerDeviceOrientationEventCallback", "fillDeviceMotionEventData", "registerDeviceMotionEventCallback", "screenOrientation", "fillOrientationChangeEventData", "registerOrientationChangeEventCallback", "fillFullscreenChangeEventData", "registerFullscreenChangeEventCallback", "JSEvents_requestFullscreen", "JSEvents_resizeCanvasForFullscreen", "registerRestoreOldStyle", "hideEverythingExceptGivenElement", "restoreHiddenElements", "setLetterbox", "softFullscreenResizeWebGLRenderTarget", "doRequestFullscreen", "fillPointerlockChangeEventData", "registerPointerlockChangeEventCallback", "registerPointerlockErrorEventCallback", "requestPointerLock", "fillVisibilityChangeEventData", "registerVisibilityChangeEventCallback", "registerTouchEventCallback", "fillGamepadEventData", "registerGamepadEventCallback", "registerBeforeUnloadEventCallback", "fillBatteryEventData", "battery", "registerBatteryEventCallback", "setCanvasElementSize", "getCanvasElementSize", "jsStackTrace", "getCallstack", "convertPCtoSourceLocation", "checkWasiClock", "wasiRightsToMuslOFlags", "wasiOFlagsToMuslOFlags", "safeSetTimeout", "setImmediateWrapped", "safeRequestAnimationFrame", "clearImmediateWrapped", "registerPostMainLoop", "registerPreMainLoop", "getPromise", "makePromise", "idsToPromises", "makePromiseCallback", "findMatchingCatch", "Browser_asyncPrepareDataCounter", "isLeapYear", "ydayFromDate", "arraySum", "addDays", "getSocketFromFD", "getSocketAddress", "FS_createPreloadedFile", "FS_modeStringToFlags", "FS_getMode", "FS_stdin_getChar", "FS_mkdirTree", "_setNetworkCallback", "heapObjectForWebGLType", "toTypedArrayIndex", "webgl_enable_ANGLE_instanced_arrays", "webgl_enable_OES_vertex_array_object", "webgl_enable_WEBGL_draw_buffers", "webgl_enable_WEBGL_multi_draw", "webgl_enable_EXT_polygon_offset_clamp", "webgl_enable_EXT_clip_control", "webgl_enable_WEBGL_polygon_mode", "emscriptenWebGLGet", "computeUnpackAlignedImageSize", "colorChannelsInGlTextureFormat", "emscriptenWebGLGetTexPixelData", "emscriptenWebGLGetUniform", "webglGetUniformLocation", "webglPrepareUniformLocationsBeforeFirstUse", "webglGetLeftBracePos", "emscriptenWebGLGetVertexAttrib", "__glGetActiveAttribOrUniform", "writeGLArray", "registerWebGlEventCallback", "runAndAbortIfError", "ALLOC_NORMAL", "ALLOC_STACK", "allocate", "writeStringToMemory", "writeAsciiToMemory", "demangle", "stackTrace"];
        missingLibrarySymbols.forEach(missingLibrarySymbol);
        var unexportedSymbols = ["run", "addRunDependency", "removeRunDependency", "out", "err", "callMain", "abort", "wasmMemory", "wasmExports", "HEAPF32", "HEAPF64", "HEAP8", "HEAPU8", "HEAPU16", "HEAPU32", "HEAP64", "HEAPU64", "writeStackCookie", "checkStackCookie", "INT53_MAX", "INT53_MIN", "bigintToI53Checked", "stackSave", "stackRestore", "stackAlloc", "ptrToString", "exitJS", "getHeapMax", "growMemory", "ENV", "ERRNO_CODES", "DNS", "Protocols", "Sockets", "timers", "warnOnce", "readEmAsmArgsArray", "getExecutableName", "handleException", "keepRuntimeAlive", "callUserCallback", "maybeExit", "alignMemory", "wasmTable", "noExitRuntime", "addOnPreRun", "addOnPostRun", "freeTableIndexes", "functionsInTableMap", "setValue", "PATH", "PATH_FS", "UTF8Decoder", "UTF8ArrayToString", "stringToUTF8Array", "stringToUTF8", "lengthBytesUTF8", "UTF16Decoder", "stringToUTF8OnStack", "writeArrayToMemory", "JSEvents", "specialHTMLTargets", "findCanvasEventTarget", "currentFullscreenStrategy", "restoreOldWindowedStyle", "UNWIND_CACHE", "ExitStatus", "getEnvStrings", "flush_NO_FILESYSTEM", "initRandomFill", "randomFill", "emSetImmediate", "emClearImmediate_deps", "emClearImmediate", "promiseMap", "uncaughtExceptionCount", "exceptionLast", "exceptionCaught", "ExceptionInfo", "Browser", "requestFullscreen", "requestFullScreen", "setCanvasSize", "getUserMedia", "createContext", "getPreloadedImageData__data", "wget", "MONTH_DAYS_REGULAR", "MONTH_DAYS_LEAP", "MONTH_DAYS_REGULAR_CUMULATIVE", "MONTH_DAYS_LEAP_CUMULATIVE", "SYSCALLS", "preloadPlugins", "FS_stdin_getChar_buffer", "FS_unlink", "FS_createPath", "FS_createDevice", "FS_readFile", "FS", "FS_root", "FS_mounts", "FS_devices", "FS_streams", "FS_nextInode", "FS_nameTable", "FS_currentPath", "FS_initialized", "FS_ignorePermissions", "FS_filesystems", "FS_syncFSRequests", "FS_readFiles", "FS_lookupPath", "FS_getPath", "FS_hashName", "FS_hashAddNode", "FS_hashRemoveNode", "FS_lookupNode", "FS_createNode", "FS_destroyNode", "FS_isRoot", "FS_isMountpoint", "FS_isFile", "FS_isDir", "FS_isLink", "FS_isChrdev", "FS_isBlkdev", "FS_isFIFO", "FS_isSocket", "FS_flagsToPermissionString", "FS_nodePermissions", "FS_mayLookup", "FS_mayCreate", "FS_mayDelete", "FS_mayOpen", "FS_checkOpExists", "FS_nextfd", "FS_getStreamChecked", "FS_getStream", "FS_createStream", "FS_closeStream", "FS_dupStream", "FS_doSetAttr", "FS_chrdev_stream_ops", "FS_major", "FS_minor", "FS_makedev", "FS_registerDevice", "FS_getDevice", "FS_getMounts", "FS_syncfs", "FS_mount", "FS_unmount", "FS_lookup", "FS_mknod", "FS_statfs", "FS_statfsStream", "FS_statfsNode", "FS_create", "FS_mkdir", "FS_mkdev", "FS_symlink", "FS_rename", "FS_rmdir", "FS_readdir", "FS_readlink", "FS_stat", "FS_fstat", "FS_lstat", "FS_doChmod", "FS_chmod", "FS_lchmod", "FS_fchmod", "FS_doChown", "FS_chown", "FS_lchown", "FS_fchown", "FS_doTruncate", "FS_truncate", "FS_ftruncate", "FS_utime", "FS_open", "FS_close", "FS_isClosed", "FS_llseek", "FS_read", "FS_write", "FS_mmap", "FS_msync", "FS_ioctl", "FS_writeFile", "FS_cwd", "FS_chdir", "FS_createDefaultDirectories", "FS_createDefaultDevices", "FS_createSpecialDirectories", "FS_createStandardStreams", "FS_staticInit", "FS_init", "FS_quit", "FS_findObject", "FS_analyzePath", "FS_createFile", "FS_createDataFile", "FS_forceLoadFile", "FS_createLazyFile", "FS_absolutePath", "FS_createFolder", "FS_createLink", "FS_joinPath", "FS_mmapAlloc", "FS_standardizePath", "MEMFS", "TTY", "PIPEFS", "SOCKFS", "tempFixedLengthArray", "miniTempWebGLFloatBuffers", "miniTempWebGLIntBuffers", "GL", "AL", "GLUT", "EGL", "GLEW", "IDBStore", "SDL", "SDL_gfx", "allocateUTF8", "allocateUTF8OnStack", "print", "printErr", "jstoi_s"];
        unexportedSymbols.forEach(unexportedRuntimeSymbol);
        function checkIncomingModuleAPI() {
          ignoredModuleProp("fetchSettings");
        }
        var _chromaprint_new = Module2["_chromaprint_new"] = makeInvalidEarlyAccess("_chromaprint_new");
        var _chromaprint_free = Module2["_chromaprint_free"] = makeInvalidEarlyAccess("_chromaprint_free");
        var _chromaprint_get_delay = Module2["_chromaprint_get_delay"] = makeInvalidEarlyAccess("_chromaprint_get_delay");
        var _chromaprint_get_delay_ms = Module2["_chromaprint_get_delay_ms"] = makeInvalidEarlyAccess("_chromaprint_get_delay_ms");
        var _chromaprint_start = Module2["_chromaprint_start"] = makeInvalidEarlyAccess("_chromaprint_start");
        var _chromaprint_feed = Module2["_chromaprint_feed"] = makeInvalidEarlyAccess("_chromaprint_feed");
        var _chromaprint_finish = Module2["_chromaprint_finish"] = makeInvalidEarlyAccess("_chromaprint_finish");
        var _chromaprint_get_fingerprint = Module2["_chromaprint_get_fingerprint"] = makeInvalidEarlyAccess("_chromaprint_get_fingerprint");
        var _chromaprint_get_raw_fingerprint = Module2["_chromaprint_get_raw_fingerprint"] = makeInvalidEarlyAccess("_chromaprint_get_raw_fingerprint");
        var _chromaprint_get_raw_fingerprint_size = Module2["_chromaprint_get_raw_fingerprint_size"] = makeInvalidEarlyAccess("_chromaprint_get_raw_fingerprint_size");
        var _chromaprint_clear_fingerprint = Module2["_chromaprint_clear_fingerprint"] = makeInvalidEarlyAccess("_chromaprint_clear_fingerprint");
        var _fflush = makeInvalidEarlyAccess("_fflush");
        var __emscripten_timeout = makeInvalidEarlyAccess("__emscripten_timeout");
        var _strdup = Module2["_strdup"] = makeInvalidEarlyAccess("_strdup");
        var _strerror = makeInvalidEarlyAccess("_strerror");
        var _strndup = Module2["_strndup"] = makeInvalidEarlyAccess("_strndup");
        var __ZdaPv = Module2["__ZdaPv"] = makeInvalidEarlyAccess("__ZdaPv");
        var __ZdaPvm = Module2["__ZdaPvm"] = makeInvalidEarlyAccess("__ZdaPvm");
        var __ZdlPvm = Module2["__ZdlPvm"] = makeInvalidEarlyAccess("__ZdlPvm");
        var __Znaj = Module2["__Znaj"] = makeInvalidEarlyAccess("__Znaj");
        var __ZnajSt11align_val_t = Module2["__ZnajSt11align_val_t"] = makeInvalidEarlyAccess("__ZnajSt11align_val_t");
        var __Znwj = Module2["__Znwj"] = makeInvalidEarlyAccess("__Znwj");
        var __ZnwjSt11align_val_t = Module2["__ZnwjSt11align_val_t"] = makeInvalidEarlyAccess("__ZnwjSt11align_val_t");
        var ___libc_calloc = Module2["___libc_calloc"] = makeInvalidEarlyAccess("___libc_calloc");
        var ___libc_free = Module2["___libc_free"] = makeInvalidEarlyAccess("___libc_free");
        var ___libc_malloc = Module2["___libc_malloc"] = makeInvalidEarlyAccess("___libc_malloc");
        var ___libc_realloc = Module2["___libc_realloc"] = makeInvalidEarlyAccess("___libc_realloc");
        var _calloc = makeInvalidEarlyAccess("_calloc");
        var _emscripten_builtin_calloc = Module2["_emscripten_builtin_calloc"] = makeInvalidEarlyAccess("_emscripten_builtin_calloc");
        var _emscripten_builtin_free = Module2["_emscripten_builtin_free"] = makeInvalidEarlyAccess("_emscripten_builtin_free");
        var _emscripten_builtin_malloc = Module2["_emscripten_builtin_malloc"] = makeInvalidEarlyAccess("_emscripten_builtin_malloc");
        var _emscripten_builtin_realloc = Module2["_emscripten_builtin_realloc"] = makeInvalidEarlyAccess("_emscripten_builtin_realloc");
        var _free = Module2["_free"] = makeInvalidEarlyAccess("_free");
        var _malloc = Module2["_malloc"] = makeInvalidEarlyAccess("_malloc");
        var _malloc_size = Module2["_malloc_size"] = makeInvalidEarlyAccess("_malloc_size");
        var _malloc_usable_size = Module2["_malloc_usable_size"] = makeInvalidEarlyAccess("_malloc_usable_size");
        var _realloc = makeInvalidEarlyAccess("_realloc");
        var _reallocf = Module2["_reallocf"] = makeInvalidEarlyAccess("_reallocf");
        var _emscripten_stack_init = makeInvalidEarlyAccess("_emscripten_stack_init");
        var _emscripten_stack_get_free = makeInvalidEarlyAccess("_emscripten_stack_get_free");
        var _emscripten_stack_get_base = makeInvalidEarlyAccess("_emscripten_stack_get_base");
        var _emscripten_stack_get_end = makeInvalidEarlyAccess("_emscripten_stack_get_end");
        var __emscripten_stack_restore = makeInvalidEarlyAccess("__emscripten_stack_restore");
        var __emscripten_stack_alloc = makeInvalidEarlyAccess("__emscripten_stack_alloc");
        var _emscripten_stack_get_current = makeInvalidEarlyAccess("_emscripten_stack_get_current");
        var ___cxa_increment_exception_refcount = makeInvalidEarlyAccess("___cxa_increment_exception_refcount");
        function assignWasmExports(wasmExports2) {
          Module2["_chromaprint_new"] = _chromaprint_new = createExportWrapper("chromaprint_new", 1);
          Module2["_chromaprint_free"] = _chromaprint_free = createExportWrapper("chromaprint_free", 1);
          Module2["_chromaprint_get_delay"] = _chromaprint_get_delay = createExportWrapper("chromaprint_get_delay", 1);
          Module2["_chromaprint_get_delay_ms"] = _chromaprint_get_delay_ms = createExportWrapper("chromaprint_get_delay_ms", 1);
          Module2["_chromaprint_start"] = _chromaprint_start = createExportWrapper("chromaprint_start", 3);
          Module2["_chromaprint_feed"] = _chromaprint_feed = createExportWrapper("chromaprint_feed", 3);
          Module2["_chromaprint_finish"] = _chromaprint_finish = createExportWrapper("chromaprint_finish", 1);
          Module2["_chromaprint_get_fingerprint"] = _chromaprint_get_fingerprint = createExportWrapper("chromaprint_get_fingerprint", 2);
          Module2["_chromaprint_get_raw_fingerprint"] = _chromaprint_get_raw_fingerprint = createExportWrapper("chromaprint_get_raw_fingerprint", 3);
          Module2["_chromaprint_get_raw_fingerprint_size"] = _chromaprint_get_raw_fingerprint_size = createExportWrapper("chromaprint_get_raw_fingerprint_size", 2);
          Module2["_chromaprint_clear_fingerprint"] = _chromaprint_clear_fingerprint = createExportWrapper("chromaprint_clear_fingerprint", 1);
          _fflush = createExportWrapper("fflush", 1);
          __emscripten_timeout = createExportWrapper("_emscripten_timeout", 2);
          Module2["_strdup"] = _strdup = createExportWrapper("strdup", 1);
          _strerror = createExportWrapper("strerror", 1);
          Module2["_strndup"] = _strndup = createExportWrapper("strndup", 2);
          Module2["__ZdaPv"] = __ZdaPv = createExportWrapper("_ZdaPv", 1);
          Module2["__ZdaPvm"] = __ZdaPvm = createExportWrapper("_ZdaPvm", 2);
          Module2["__ZdlPvm"] = __ZdlPvm = createExportWrapper("_ZdlPvm", 2);
          Module2["__Znaj"] = __Znaj = createExportWrapper("_Znaj", 1);
          Module2["__ZnajSt11align_val_t"] = __ZnajSt11align_val_t = createExportWrapper("_ZnajSt11align_val_t", 2);
          Module2["__Znwj"] = __Znwj = createExportWrapper("_Znwj", 1);
          Module2["__ZnwjSt11align_val_t"] = __ZnwjSt11align_val_t = createExportWrapper("_ZnwjSt11align_val_t", 2);
          Module2["___libc_calloc"] = ___libc_calloc = createExportWrapper("__libc_calloc", 2);
          Module2["___libc_free"] = ___libc_free = createExportWrapper("__libc_free", 1);
          Module2["___libc_malloc"] = ___libc_malloc = createExportWrapper("__libc_malloc", 1);
          Module2["___libc_realloc"] = ___libc_realloc = createExportWrapper("__libc_realloc", 2);
          _calloc = createExportWrapper("calloc", 2);
          Module2["_emscripten_builtin_calloc"] = _emscripten_builtin_calloc = createExportWrapper("emscripten_builtin_calloc", 2);
          Module2["_emscripten_builtin_free"] = _emscripten_builtin_free = createExportWrapper("emscripten_builtin_free", 1);
          Module2["_emscripten_builtin_malloc"] = _emscripten_builtin_malloc = createExportWrapper("emscripten_builtin_malloc", 1);
          Module2["_emscripten_builtin_realloc"] = _emscripten_builtin_realloc = createExportWrapper("emscripten_builtin_realloc", 2);
          Module2["_free"] = _free = createExportWrapper("free", 1);
          Module2["_malloc"] = _malloc = createExportWrapper("malloc", 1);
          Module2["_malloc_size"] = _malloc_size = createExportWrapper("malloc_size", 1);
          Module2["_malloc_usable_size"] = _malloc_usable_size = createExportWrapper("malloc_usable_size", 1);
          _realloc = createExportWrapper("realloc", 2);
          Module2["_reallocf"] = _reallocf = createExportWrapper("reallocf", 2);
          _emscripten_stack_init = wasmExports2["emscripten_stack_init"];
          _emscripten_stack_get_free = wasmExports2["emscripten_stack_get_free"];
          _emscripten_stack_get_base = wasmExports2["emscripten_stack_get_base"];
          _emscripten_stack_get_end = wasmExports2["emscripten_stack_get_end"];
          __emscripten_stack_restore = wasmExports2["_emscripten_stack_restore"];
          __emscripten_stack_alloc = wasmExports2["_emscripten_stack_alloc"];
          _emscripten_stack_get_current = wasmExports2["emscripten_stack_get_current"];
          ___cxa_increment_exception_refcount = createExportWrapper("__cxa_increment_exception_refcount", 1);
        }
        var wasmImports = { __cxa_throw: ___cxa_throw, _abort_js: __abort_js, _emscripten_runtime_keepalive_clear: __emscripten_runtime_keepalive_clear, _setitimer_js: __setitimer_js, emscripten_date_now: _emscripten_date_now, emscripten_err: _emscripten_err, emscripten_get_now: _emscripten_get_now, emscripten_resize_heap: _emscripten_resize_heap, environ_get: _environ_get, environ_sizes_get: _environ_sizes_get, fd_close: _fd_close, fd_seek: _fd_seek, fd_write: _fd_write, proc_exit: _proc_exit, random_get: _random_get };
        var wasmExports = await createWasm();
        var calledRun;
        function stackCheckInit() {
          _emscripten_stack_init();
          writeStackCookie();
        }
        function run() {
          if (runDependencies > 0) {
            dependenciesFulfilled = run;
            return;
          }
          stackCheckInit();
          preRun();
          if (runDependencies > 0) {
            dependenciesFulfilled = run;
            return;
          }
          function doRun() {
            assert(!calledRun);
            calledRun = true;
            Module2["calledRun"] = true;
            if (ABORT) return;
            initRuntime();
            readyPromiseResolve?.(Module2);
            Module2["onRuntimeInitialized"]?.();
            consumedModuleProp("onRuntimeInitialized");
            assert(!Module2["_main"], 'compiled without a main, but one is present. if you added it from JS, use Module["onRuntimeInitialized"]');
            postRun();
          }
          if (Module2["setStatus"]) {
            Module2["setStatus"]("Running...");
            setTimeout(() => {
              setTimeout(() => Module2["setStatus"](""), 1);
              doRun();
            }, 1);
          } else {
            doRun();
          }
          checkStackCookie();
        }
        function checkUnflushedContent() {
          var oldOut = out;
          var oldErr = err;
          var has = false;
          out = err = (x) => {
            has = true;
          };
          try {
            flush_NO_FILESYSTEM();
          } catch (e) {
          }
          out = oldOut;
          err = oldErr;
          if (has) {
            warnOnce("stdio streams had content in them that was not flushed. you should set EXIT_RUNTIME to 1 (see the Emscripten FAQ), or make sure to emit a newline when you printf etc.");
            warnOnce("(this may also be due to not including full filesystem support - try building with -sFORCE_FILESYSTEM)");
          }
        }
        function preInit() {
          if (Module2["preInit"]) {
            if (typeof Module2["preInit"] == "function") Module2["preInit"] = [Module2["preInit"]];
            while (Module2["preInit"].length > 0) {
              Module2["preInit"].shift()();
            }
          }
          consumedModuleProp("preInit");
        }
        preInit();
        run();
        if (runtimeInitialized) {
          moduleRtn = Module2;
        } else {
          moduleRtn = new Promise((resolve, reject) => {
            readyPromiseResolve = resolve;
            readyPromiseReject = reject;
          });
        }
        for (const prop of Object.keys(Module2)) {
          if (!(prop in moduleArg)) {
            Object.defineProperty(moduleArg, prop, { configurable: true, get() {
              abort(`Access to module property ('${prop}') is no longer possible via the module constructor argument; Instead, use the result of the module constructor.`);
            } });
          }
        }
        return moduleRtn;
      });
    })();
    chromaprint_default = createChromaprintModule;
  }
});

// node_modules/@unimusic/chromaprint/dist/index.js
var dist_exports = {};
__export(dist_exports, {
  ChromaprintAlgorithm: () => ChromaprintAlgorithm,
  processAudioFile: () => processAudioFile
});
function getFingerprint(config, ctx) {
  if (config.rawOutput) {
    const sizePtr = Module._malloc(4);
    const dataPtr = Module._malloc(4);
    const rawDataPtr = Module.HEAP32[dataPtr / 4];
    try {
      if (!Module._chromaprint_get_raw_fingerprint_size(ctx, sizePtr)) {
        throw new Error("Could not get fingerprinting size");
      }
      const size = Module.HEAP32[sizePtr / 4];
      if (size <= 0) {
        throw new Error("Empty fingerprint");
      }
      if (!Module._chromaprint_get_raw_fingerprint(ctx, dataPtr, sizePtr)) {
        throw new Error("Could not get raw fingerprint");
      }
      const rawData = [];
      for (let i = 0; i < size; i++) {
        rawData.push(Module.HEAP32[(rawDataPtr + i * 4) / 4]);
      }
      return rawData.join(",");
    } finally {
      Module._free(sizePtr);
      Module._free(rawDataPtr);
      Module._free(dataPtr);
    }
  } else {
    const fpPtr = Module._malloc(4);
    if (!Module._chromaprint_get_fingerprint(ctx, fpPtr)) {
      throw new Error("Failed to get fingerprint");
    }
    const cStrFp = Module.HEAP32[fpPtr / 4];
    const fp = Module.UTF8ToString(cStrFp);
    Module._free(fpPtr);
    Module._free(cStrFp);
    return fp;
  }
}
async function* processAudioFile(file, config = defaultConfig) {
  try {
    const audioBuffer = await decodeAudioFile(file);
    const pcmData = convertPcmF32ToI16(config, audioBuffer);
    const ctx = Module._chromaprint_new(1);
    if (!ctx) {
      throw new Error("Failed to create Chromaprint context");
    }
    try {
      const sampleRate = audioBuffer.sampleRate;
      const channels = audioBuffer.numberOfChannels;
      if (!Module._chromaprint_start(ctx, sampleRate, channels)) {
        throw new Error("Failed to start fingerprinting");
      }
      yield* processAudioData(config, ctx, pcmData, sampleRate, channels);
    } finally {
      Module._chromaprint_free(ctx);
    }
  } catch (error) {
    throw new Error(`Failed processing file: ${error instanceof Error ? error.message : error}`);
  }
}
async function decodeAudioFile(buffer) {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  return await audioContext.decodeAudioData(buffer);
}
function convertPcmF32ToI16(config, audioBuffer) {
  const numberOfChannels = audioBuffer.numberOfChannels;
  const length = Math.min(audioBuffer.length, config.maxDuration * audioBuffer.sampleRate * audioBuffer.numberOfChannels);
  const pcmData = new Int16Array(length * numberOfChannels);
  for (let channel = 0; channel < numberOfChannels; channel++) {
    const channelData = audioBuffer.getChannelData(channel);
    for (let i = 0; i < length; i++) {
      const sample = Math.max(-1, Math.min(1, channelData[i]));
      pcmData[i * numberOfChannels + channel] = sample * 32767;
    }
  }
  return pcmData;
}
async function* processAudioData(config, ctx, pcmData, sampleRate, channels) {
  const maxSamples = config.maxDuration * sampleRate * channels;
  const chunkSamples = config.chunkDuration > 0 ? config.chunkDuration * sampleRate * channels : 0;
  let processedSamples = 0;
  let chunkCount = 0;
  const dataPtr = Module._malloc(pcmData.length * 2);
  try {
    Module.HEAP16.set(pcmData, dataPtr / 2);
    if (chunkSamples > 0) {
      while (processedSamples < Math.min(pcmData.length, maxSamples)) {
        const remainingSamples = Math.min(pcmData.length - processedSamples, maxSamples - processedSamples);
        const currentChunkSamples = Math.min(chunkSamples, remainingSamples);
        if (!Module._chromaprint_feed(ctx, dataPtr + processedSamples * 2, currentChunkSamples)) {
          throw new Error("Failed to feed audio data");
        }
        processedSamples += currentChunkSamples;
        if (!Module._chromaprint_finish(ctx)) {
          throw new Error("Failed to finish fingerprinting");
        }
        const fingerprint = getFingerprint(config, ctx);
        yield fingerprint;
        chunkCount++;
        if (processedSamples < Math.min(pcmData.length, maxSamples)) {
          if (config.overlap) {
            Module._chromaprint_clear_fingerprint(ctx);
          }
          Module._chromaprint_start(ctx, sampleRate, channels);
        }
      }
    } else {
      const samplesToProcess = Math.min(pcmData.length, maxSamples);
      if (!Module._chromaprint_feed(ctx, dataPtr, samplesToProcess)) {
        throw new Error("Failed to feed audio data");
      }
      if (!Module._chromaprint_finish(ctx)) {
        throw new Error("Failed to finish fingerprinting");
      }
      const fingerprint = getFingerprint(config, ctx);
      yield fingerprint;
    }
  } finally {
    Module._free(dataPtr);
  }
}
var Module, ChromaprintAlgorithm, defaultConfig;
var init_dist = __esm({
  async "node_modules/@unimusic/chromaprint/dist/index.js"() {
    init_chromaprint();
    Module = await chromaprint_default();
    (function(ChromaprintAlgorithm2) {
      ChromaprintAlgorithm2[ChromaprintAlgorithm2["Test1"] = 0] = "Test1";
      ChromaprintAlgorithm2[ChromaprintAlgorithm2["Test2"] = 1] = "Test2";
      ChromaprintAlgorithm2[ChromaprintAlgorithm2["Test3"] = 2] = "Test3";
      ChromaprintAlgorithm2[ChromaprintAlgorithm2["Test4"] = 3] = "Test4";
      ChromaprintAlgorithm2[ChromaprintAlgorithm2["Test5"] = 4] = "Test5";
      ChromaprintAlgorithm2[ChromaprintAlgorithm2["Default"] = 1] = "Default";
    })(ChromaprintAlgorithm || (ChromaprintAlgorithm = {}));
    defaultConfig = {
      maxDuration: 120,
      chunkDuration: 0,
      algorithm: ChromaprintAlgorithm.Default,
      rawOutput: false,
      overlap: false
    };
  }
});

// src/features/music/content.ts
var import_qrcode = __toESM(require_browser(), 1);
var import_jsqr = __toESM(require_jsQR(), 1);

// src/shared/overlayAppLayout.ts
var OVERLAY_APP_LAYOUTS_KEY = "milxdy.overlayApps.layouts.v1";
var GUIDE_ROOT_ID = "milxdy-overlay-app-guides";
var GUIDE_STYLE_ID = "milxdy-overlay-app-guides-style";
var VIEWPORT_MARGIN_PX = 8;
var HEADER_RECOVERY_PX = 48;
var RAIL_GAP_PX = 8;
var FALLBACK_RAIL_WIDTH_PX = 64;
var FALLBACK_RAIL_HEIGHT_PX = 420;
var SNAP_SHOW_PX = 24;
var SNAP_COMMIT_PX = 12;
var RAIL_SNAP_PX = 32;
var DEFAULT_Z = 2147483e3;
var STACK_Z_BASE = 2147483e3;
var STACK_Z_STEP = 20;
var loadPromise = null;
var storeCache = null;
var zCounter = DEFAULT_Z;
var stackOrder = [];
var stackRoots = /* @__PURE__ */ new Map();
function getViewportRect() {
  const visual = window.visualViewport;
  if (visual) {
    return {
      x: Math.floor(visual.offsetLeft),
      y: Math.floor(visual.offsetTop),
      width: Math.floor(visual.width),
      height: Math.floor(visual.height),
      scale: visual.scale
    };
  }
  return {
    x: 0,
    y: 0,
    width: Math.floor(window.innerWidth || document.documentElement.clientWidth || 1024),
    height: Math.floor(window.innerHeight || document.documentElement.clientHeight || 768)
  };
}
async function restoreOverlayAppLayout(options) {
  const store = await loadOverlayAppLayoutStore();
  const saved = normalizeLayoutRecord(store.apps[options.appId], options.appId);
  const viewport = getViewportRect();
  const legacy = options.legacy || {};
  const legacyWidth = finiteNumber(legacy.width);
  const legacyHeight = finiteNumber(legacy.height);
  const legacyTop = finiteNumber(legacy.topOffset);
  const base = saved || {
    appId: options.appId,
    ...defaultRectForApp({
      side: options.side,
      width: legacyWidth ?? options.defaultWidth,
      height: legacyHeight ?? options.defaultHeight,
      y: legacyTop ?? VIEWPORT_MARGIN_PX * 2,
      minWidth: options.minWidth,
      minHeight: options.minHeight,
      existingCount: Object.keys(store.apps).length
    }),
    railSide: options.side,
    viewport: viewportMeta(viewport),
    updatedAt: Date.now()
  };
  const rect = clampOverlayRectToSafeArea(base, options.minWidth, options.minHeight, options.side);
  const record = {
    ...base,
    ...rect,
    railSide: options.side,
    viewport: viewportMeta(viewport)
  };
  if (!saved) {
    store.apps[options.appId] = record;
    void saveOverlayAppLayoutStore(store);
  }
  return record;
}
async function saveOverlayAppLayout(options) {
  const store = await loadOverlayAppLayoutStore();
  const viewport = getViewportRect();
  const record = {
    appId: options.appId,
    x: Math.round(options.rect.x),
    y: Math.round(options.rect.y),
    width: Math.round(options.rect.width),
    height: Math.round(options.rect.height),
    z: nextOverlayAppZ(),
    snap: options.snap || { kind: "free" },
    viewport: viewportMeta(viewport),
    railSide: options.side,
    updatedAt: Date.now()
  };
  store.apps[options.appId] = record;
  await saveOverlayAppLayoutStore(store);
  return record;
}
function setOverlayAppStackOrder(order) {
  stackOrder = order.filter((id) => typeof id === "string");
  applyOverlayAppStackOrder();
}
function registerOverlayAppRoot(appId, root) {
  stackRoots.set(appId, root);
  root.dataset.milxdyOverlayAppId = appId;
  const z = zForOverlayApp(appId);
  if (z !== null) root.style.zIndex = String(z);
}
function bringOverlayAppToFront(root, appId) {
  if (appId) registerOverlayAppRoot(appId, root);
  const z = appId ? zForOverlayApp(appId) ?? nextOverlayAppZ() : nextOverlayAppZ();
  root.style.zIndex = String(z);
  return z;
}
function clampOverlayRectToSafeArea(rect, minWidth, minHeight, side, protectedZones = snapshotOverlayProtectedZones(side)) {
  const viewport = getViewportRect();
  const availableWidth = maxAvailableWidth(viewport, protectedZones, minWidth);
  const width = clampNumber(Math.round(rect.width), minWidth, availableWidth);
  const maxHeight = Math.max(minHeight, viewport.height - VIEWPORT_MARGIN_PX * 2);
  let height = clampNumber(Math.round(rect.height), minHeight, maxHeight);
  let candidate = shrinkRectForVerticalOverflow({
    x: Math.round(rect.x),
    y: Math.round(rect.y),
    width,
    height
  }, minHeight, viewport);
  candidate = clampRectToViewport(candidate, viewport);
  candidate = resolveProtectedZoneOverlap(candidate, protectedZones);
  candidate = shrinkRectForVerticalOverflow(candidate, minHeight, viewport);
  return clampRectToViewport(candidate, viewport);
}
function clampRectToViewport(rect, viewport = getViewportRect()) {
  const maxX = viewport.x + viewport.width - Math.min(rect.width, viewport.width - VIEWPORT_MARGIN_PX * 2) - VIEWPORT_MARGIN_PX;
  const maxY = viewport.y + viewport.height - HEADER_RECOVERY_PX;
  return {
    ...rect,
    x: clampNumber(rect.x, viewport.x + VIEWPORT_MARGIN_PX, Math.max(viewport.x + VIEWPORT_MARGIN_PX, maxX)),
    y: clampNumber(rect.y, viewport.y + VIEWPORT_MARGIN_PX, Math.max(viewport.y + VIEWPORT_MARGIN_PX, maxY))
  };
}
function resolveProtectedZoneOverlap(rect, zones) {
  let next = { ...rect };
  for (const zone of zones) {
    if (!zone.hard || !rectsOverlap(next, zone.rect)) continue;
    if (zone.kind === "milxdyRail") {
      next = resolveHardZoneOverlap(next, zone.rect);
    }
  }
  return next;
}
function shrinkRectForVerticalOverflow(rect, minHeight, viewport) {
  const topLimit = viewport.y + VIEWPORT_MARGIN_PX;
  const bottomLimit = viewport.y + viewport.height - VIEWPORT_MARGIN_PX;
  let next = { ...rect };
  if (next.y < topLimit && next.height > minHeight) {
    const shrink = Math.min(topLimit - next.y, next.height - minHeight);
    next = {
      ...next,
      y: topLimit,
      height: next.height - shrink
    };
  }
  const bottomOverflow = next.y + next.height - bottomLimit;
  if (bottomOverflow > 0 && next.height > minHeight) {
    next = {
      ...next,
      height: next.height - Math.min(bottomOverflow, next.height - minHeight)
    };
  }
  return next;
}
function snapRectToGuides(rect, zones, options = {}) {
  if (options.disabled) return { rect, guides: [] };
  const commitThreshold = options.commitThreshold ?? SNAP_COMMIT_PX;
  const showThreshold = options.showThreshold ?? SNAP_SHOW_PX;
  const viewport = getViewportRect();
  const lines = guideLinesFromZones(zones, viewport);
  const result = { rect: { ...rect }, guides: [] };
  const edges = {
    left: rect.x,
    right: rect.x + rect.width,
    centerX: rect.x + rect.width / 2,
    top: rect.y,
    bottom: rect.y + rect.height,
    centerY: rect.y + rect.height / 2
  };
  let bestX = null;
  let bestY = null;
  for (const line of lines) {
    const candidates = line.axis === "x" ? ["left", "right", "centerX"] : ["top", "bottom", "centerY"];
    for (const edge of candidates) {
      const delta = line.value - edges[edge];
      const abs = Math.abs(delta);
      const strongThreshold = line.kind === "milxdyRail" ? Math.max(showThreshold, RAIL_SNAP_PX) : showThreshold;
      if (abs > strongThreshold) continue;
      result.guides.push({ ...line, active: abs <= (line.kind === "milxdyRail" ? strongThreshold : commitThreshold) });
      if (abs > commitThreshold) continue;
      if (line.axis === "x" && (!bestX || abs < Math.abs(bestX.delta))) bestX = { line, edge, delta };
      if (line.axis === "y" && (!bestY || abs < Math.abs(bestY.delta))) bestY = { line, edge, delta };
    }
  }
  if (bestX) {
    result.rect.x += bestX.delta;
    result.snap = { kind: snapKind(bestX.line.kind), edge: bestX.edge, targetId: bestX.line.id };
  }
  if (bestY) {
    result.rect.y += bestY.delta;
    result.snap = { kind: snapKind(bestY.line.kind), edge: bestY.edge, targetId: bestY.line.id };
  }
  return result;
}
function snapshotOverlayProtectedZones(side, excludeAppId) {
  const zones = [];
  const railRect = measureMilxdyDockRect(side);
  if (railRect) {
    zones.push({
      id: "milxdyRail",
      kind: "milxdyRail",
      rect: railRect,
      hard: true,
      guideEdges: ["left", "right"]
    });
  } else {
    const viewport = getViewportRect();
    const height = Math.min(FALLBACK_RAIL_HEIGHT_PX, Math.max(120, viewport.height - 32));
    zones.push({
      id: "milxdyRailFallback",
      kind: "milxdyRail",
      rect: side === "left" ? { x: 8, y: 16, width: FALLBACK_RAIL_WIDTH_PX, height } : { x: viewport.x + viewport.width - 8 - FALLBACK_RAIL_WIDTH_PX, y: 16, width: FALLBACK_RAIL_WIDTH_PX, height },
      hard: true,
      guideEdges: ["left", "right"]
    });
  }
  zones.push(...detectHostRailZones());
  zones.push(...snapshotOpenAppGuideZones(excludeAppId));
  return zones;
}
function renderOverlayGuideLines(guides, forbiddenZones = []) {
  injectGuideStyles();
  const root = ensureGuideRoot();
  root.textContent = "";
  for (const zone of forbiddenZones.filter((zone2) => zone2.hard)) {
    const shade = document.createElement("div");
    shade.className = "milxdy-overlay-app-guide-forbidden";
    shade.style.left = `${zone.rect.x}px`;
    shade.style.top = `${zone.rect.y}px`;
    shade.style.width = `${zone.rect.width}px`;
    shade.style.height = `${zone.rect.height}px`;
    root.append(shade);
  }
  const unique = /* @__PURE__ */ new Map();
  for (const guide of guides) unique.set(`${guide.axis}:${Math.round(guide.value)}:${guide.kind}:${guide.active}`, guide);
  for (const guide of unique.values()) {
    const line = document.createElement("div");
    line.className = `milxdy-overlay-app-guide-line ${guide.active ? "is-active" : "is-passive"}`;
    line.dataset.axis = guide.axis;
    if (guide.axis === "x") line.style.left = `${Math.round(guide.value)}px`;
    else line.style.top = `${Math.round(guide.value)}px`;
    root.append(line);
  }
}
function clearOverlayGuideLines() {
  document.getElementById(GUIDE_ROOT_ID)?.remove();
}
function defaultRectForApp(options) {
  const viewport = getViewportRect();
  const width = clampNumber(options.width, options.minWidth, Math.max(options.minWidth, viewport.width - VIEWPORT_MARGIN_PX * 2));
  const height = clampNumber(options.height, options.minHeight, Math.max(options.minHeight, viewport.height - 24));
  const stagger = Math.min(96, options.existingCount * 24);
  const zones = snapshotOverlayProtectedZones(options.side);
  const rail = zones.find((zone) => zone.kind === "milxdyRail" && zone.hard);
  const x = options.side === "left" && rail ? rail.rect.x + rail.rect.width + RAIL_GAP_PX + stagger : options.side === "right" && rail ? rail.rect.x - width - RAIL_GAP_PX - stagger : options.side === "left" ? VIEWPORT_MARGIN_PX + stagger : viewport.x + viewport.width - width - VIEWPORT_MARGIN_PX - stagger;
  return clampOverlayRectToSafeArea({ x, y: options.y + stagger, width, height }, options.minWidth, options.minHeight, options.side, zones);
}
async function loadOverlayAppLayoutStore() {
  if (storeCache) return storeCache;
  if (loadPromise) return loadPromise;
  loadPromise = chrome.storage.local.get({ [OVERLAY_APP_LAYOUTS_KEY]: { version: 1, apps: {} } }).then((stored) => {
    storeCache = normalizeStore(stored[OVERLAY_APP_LAYOUTS_KEY]);
    return storeCache;
  }).catch(() => {
    storeCache = { version: 1, apps: {} };
    return storeCache;
  });
  return loadPromise;
}
async function saveOverlayAppLayoutStore(store) {
  storeCache = store;
  loadPromise = Promise.resolve(store);
  await chrome.storage.local.set({ [OVERLAY_APP_LAYOUTS_KEY]: store });
}
function normalizeStore(value) {
  const input = value && typeof value === "object" ? value : {};
  const apps = {};
  if (input.apps && typeof input.apps === "object") {
    for (const [appId, record] of Object.entries(input.apps)) {
      const normalized = normalizeLayoutRecord(record, appId);
      if (normalized) apps[appId] = normalized;
    }
  }
  return { version: 1, apps };
}
function normalizeLayoutRecord(value, appId) {
  if (!value || typeof value !== "object") return null;
  const record = value;
  const x = finiteNumber(record.x);
  const y = finiteNumber(record.y);
  const width = finiteNumber(record.width);
  const height = finiteNumber(record.height);
  if (x === null || y === null || width === null || height === null || width < 80 || height < 80) return null;
  const viewport = record.viewport && typeof record.viewport === "object" ? record.viewport : {};
  const viewportWidth = finiteNumber(viewport.width) ?? getViewportRect().width;
  const viewportHeight = finiteNumber(viewport.height) ?? getViewportRect().height;
  return {
    appId,
    x,
    y,
    width,
    height,
    z: finiteNumber(record.z) ?? void 0,
    snap: normalizeSnap(record.snap),
    viewport: {
      width: viewportWidth,
      height: viewportHeight,
      scale: finiteNumber(viewport.scale) ?? void 0
    },
    railSide: record.railSide === "left" ? "left" : "right",
    updatedAt: finiteNumber(record.updatedAt) ?? Date.now()
  };
}
function normalizeSnap(value) {
  if (!value || typeof value !== "object") return void 0;
  const record = value;
  const kind = record.kind;
  if (kind !== "free" && kind !== "milxdyRail" && kind !== "hostRail" && kind !== "viewport" && kind !== "app") return void 0;
  return {
    kind,
    edge: typeof record.edge === "string" ? record.edge : void 0,
    targetId: typeof record.targetId === "string" ? record.targetId : void 0
  };
}
function viewportMeta(viewport) {
  return { width: viewport.width, height: viewport.height, scale: viewport.scale };
}
function applyOverlayAppStackOrder() {
  for (const [appId, root] of Array.from(stackRoots.entries())) {
    if (!root.isConnected) {
      stackRoots.delete(appId);
      continue;
    }
    const z = zForOverlayApp(appId);
    if (z !== null) root.style.zIndex = String(z);
  }
}
function zForOverlayApp(appId) {
  const index = stackOrder.indexOf(appId);
  if (index < 0) return null;
  return STACK_Z_BASE + (stackOrder.length - index) * STACK_Z_STEP;
}
function maxAvailableWidth(viewport, zones, minWidth) {
  const rail = zones.find((zone) => zone.kind === "milxdyRail" && zone.hard);
  if (!rail) return Math.max(minWidth, viewport.width - VIEWPORT_MARGIN_PX * 2);
  const leftSpace = Math.max(0, rail.rect.x - viewport.x - RAIL_GAP_PX - VIEWPORT_MARGIN_PX);
  const rightSpace = Math.max(0, viewport.x + viewport.width - (rail.rect.x + rail.rect.width) - RAIL_GAP_PX - VIEWPORT_MARGIN_PX);
  return Math.max(minWidth, Math.floor(Math.max(leftSpace, rightSpace)));
}
function measureMilxdyDockRect(side) {
  const root = document.getElementById("milxdy-overlay-dock-root");
  if (!root) return null;
  const parts = Array.from(root.querySelectorAll(".milxdy-overlay-dock-rail, .milxdy-overlay-dock-settings")).map((element) => rectFromElement(element)).filter((rect) => Boolean(rect));
  if (!parts.length) return rectFromElement(root);
  return unionRects(parts, side);
}
function unionRects(rects, side) {
  const left = Math.min(...rects.map((rect2) => rect2.x));
  const top = Math.min(...rects.map((rect2) => rect2.y));
  const right = Math.max(...rects.map((rect2) => rect2.x + rect2.width));
  const bottom = Math.max(...rects.map((rect2) => rect2.y + rect2.height));
  const rect = {
    x: Math.round(left),
    y: Math.round(top),
    width: Math.round(right - left),
    height: Math.round(bottom - top)
  };
  if (rects.length > 1) return rect;
  const rail = rects[0];
  return side === "left" ? { ...rail, width: Math.max(rail.width, rect.width) } : { ...rail, x: Math.min(rail.x, rect.x), width: Math.max(rail.width, rect.width) };
}
function guideLinesFromZones(zones, viewport) {
  const lines = [
    { id: "viewportLeft", axis: "x", value: viewport.x + VIEWPORT_MARGIN_PX, kind: "viewport" },
    { id: "viewportRight", axis: "x", value: viewport.x + viewport.width - VIEWPORT_MARGIN_PX, kind: "viewport" },
    { id: "viewportTop", axis: "y", value: viewport.y + VIEWPORT_MARGIN_PX, kind: "viewport" },
    { id: "viewportBottom", axis: "y", value: viewport.y + viewport.height - VIEWPORT_MARGIN_PX, kind: "viewport" }
  ];
  for (const zone of zones) {
    if (zone.kind === "milxdyRail") {
      lines.push(
        { id: `${zone.id}:safeLeft`, axis: "x", value: zone.rect.x - RAIL_GAP_PX, kind: zone.kind },
        { id: `${zone.id}:safeRight`, axis: "x", value: zone.rect.x + zone.rect.width + RAIL_GAP_PX, kind: zone.kind }
      );
      continue;
    }
    for (const edge of zone.guideEdges) {
      const value = edge === "left" ? zone.rect.x : edge === "right" ? zone.rect.x + zone.rect.width : edge === "top" ? zone.rect.y : edge === "bottom" ? zone.rect.y + zone.rect.height : edge === "centerX" ? zone.rect.x + zone.rect.width / 2 : zone.rect.y + zone.rect.height / 2;
      lines.push({
        id: `${zone.id}:${edge}`,
        axis: edge === "top" || edge === "bottom" || edge === "centerY" ? "y" : "x",
        value,
        kind: zone.kind
      });
    }
  }
  return lines;
}
function detectHostRailZones() {
  const viewport = getViewportRect();
  const candidates = /* @__PURE__ */ new Set();
  for (const selector of [
    'header[role="banner"]',
    'aside[role="complementary"]',
    '[data-testid="sidebarColumn"]',
    '[data-testid="SideNav_AccountSwitcher_Button"]',
    '[data-testid="AppTabBar_Home_Link"]',
    '[data-testid="primaryColumn"]'
  ]) {
    for (const element of Array.from(document.querySelectorAll(selector))) {
      candidates.add(railCandidateRoot(element));
    }
  }
  let leftRail = null;
  let rightRail = null;
  for (const element of candidates) {
    const rect = clippedRectToViewport(rectFromElement(element), viewport);
    if (!rect || !looksLikeHostRail(rect, viewport)) continue;
    const centerX = rect.x + rect.width / 2;
    const nearLeft = rect.x <= viewport.x + 96 || centerX < viewport.x + viewport.width * 0.34;
    const nearRight = rect.x >= viewport.x + viewport.width * 0.56 || centerX > viewport.x + viewport.width * 0.66;
    if (nearLeft) leftRail = betterRailRect(leftRail, rect, "left", viewport);
    else if (nearRight) rightRail = betterRailRect(rightRail, rect, "right", viewport);
  }
  const zones = [];
  if (leftRail) zones.push({ id: "hostLeftRail", kind: "hostLeftRail", rect: leftRail, hard: false, guideEdges: ["left", "right", "centerX"] });
  if (rightRail) zones.push({ id: "hostRightRail", kind: "hostRightRail", rect: rightRail, hard: false, guideEdges: ["left", "right", "centerX"] });
  zones.push(...detectHostBackgroundRailZones(viewport, zones));
  return zones;
}
function snapshotOpenAppGuideZones(excludeAppId) {
  const viewport = getViewportRect();
  const zones = [];
  for (const [appId, root] of Array.from(stackRoots.entries())) {
    if (appId === excludeAppId || !root.isConnected) continue;
    const rect = clippedRectToViewport(rectFromElement(root), viewport);
    if (!rect || rect.width < 48 || rect.height < 48) continue;
    zones.push({
      id: `app:${appId}`,
      kind: "app",
      rect,
      hard: false,
      guideEdges: ["left", "right", "top", "bottom"]
    });
  }
  return zones;
}
function detectHostBackgroundRailZones(viewport, existing) {
  const primary = clippedRectToViewport(rectFromElement(document.querySelector('[data-testid="primaryColumn"]')), viewport);
  const sidebar = clippedRectToViewport(rectFromElement(document.querySelector('[data-testid="sidebarColumn"]')), viewport);
  if (!primary && !sidebar) return [];
  const zones = [];
  const greenLayer = findHostGreenBackgroundLayer(viewport, primary, sidebar);
  if (greenLayer && sidebar) {
    const left = Math.max(primary ? primary.x + primary.width : sidebar.x, greenLayer.x);
    const right = greenLayer.x + greenLayer.width;
    if (right - left >= 64 && !hasSimilarZone(existing, left, right)) {
      zones.push({
        id: "hostRightRailBackground",
        kind: "hostRightRail",
        rect: { x: left, y: greenLayer.y, width: right - left, height: greenLayer.height },
        hard: false,
        guideEdges: ["left", "right", "centerX"]
      });
    }
  }
  if (greenLayer && primary) {
    const left = greenLayer.x;
    const right = primary.x;
    if (right - left >= 64 && !hasSimilarZone(existing, left, right)) {
      zones.push({
        id: "hostLeftRailBackground",
        kind: "hostLeftRail",
        rect: { x: left, y: greenLayer.y, width: right - left, height: greenLayer.height },
        hard: false,
        guideEdges: ["left", "right", "centerX"]
      });
    }
  }
  return zones;
}
function findHostGreenBackgroundLayer(viewport, primary, sidebar) {
  const roots = Array.from(document.querySelectorAll('main, main *, [role="main"], [role="main"] *'));
  let best = null;
  let bestScore = -Infinity;
  for (const element of roots) {
    const style = getComputedStyle(element);
    if (!hasGreenishBackground(style)) continue;
    const rect = clippedRectToViewport(rectFromElement(element), viewport);
    if (!rect || rect.height < viewport.height * 0.36 || rect.width < 160) continue;
    if (rect.width > viewport.width * 0.82) continue;
    if (primary && !rectContainsHorizontal(rect, primary, 12)) continue;
    if (sidebar && !rectContainsHorizontal(rect, sidebar, 12)) continue;
    const rightEdgeBonus = sidebar ? Math.max(0, rect.x + rect.width - (sidebar.x + sidebar.width)) : 0;
    const score = rect.height * 2 + rightEdgeBonus - rect.width * 0.08;
    if (score > bestScore) {
      best = rect;
      bestScore = score;
    }
  }
  return best;
}
function hasGreenishBackground(style) {
  return isGreenishCssColor(style.backgroundColor) || isGreenishCssColor(style.backgroundImage);
}
function isGreenishCssColor(value) {
  const text = String(value);
  for (const match of text.matchAll(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)/g)) {
    const red = Number(match[1]);
    const green = Number(match[2]);
    const blue = Number(match[3]);
    const alpha = match[4] == null ? 1 : Number(match[4]);
    if (alpha > 0.08 && green >= red + 8 && green >= blue + 8 && green > 120) return true;
  }
  for (const match of text.matchAll(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\s*\)/g)) {
    const red = Number(match[1]);
    const green = Number(match[2]);
    const blue = Number(match[3]);
    const alpha = match[4] == null ? 1 : Number(match[4]);
    if (alpha > 0.08 && green >= red + 0.03 && green >= blue + 0.03 && green > 0.47) return true;
  }
  return false;
}
function rectContainsHorizontal(container, child, tolerance) {
  return container.x <= child.x + tolerance && container.x + container.width >= child.x + child.width - tolerance;
}
function hasSimilarZone(zones, left, right) {
  return zones.some((zone) => Math.abs(zone.rect.x - left) <= 12 && Math.abs(zone.rect.x + zone.rect.width - right) <= 12);
}
function railCandidateRoot(element) {
  const navRoot = element.closest('header[role="banner"], aside[role="complementary"], [data-testid="sidebarColumn"], [data-testid="primaryColumn"]');
  return navRoot || element;
}
function looksLikeHostRail(rect, viewport) {
  if (rect.height < viewport.height * 0.36) return false;
  if (rect.width < 64) return false;
  if (rect.width > Math.min(540, viewport.width * 0.48)) return false;
  return true;
}
function betterRailRect(current, next, side, viewport) {
  if (!current) return next;
  const currentScore = railRectScore(current, side, viewport);
  const nextScore = railRectScore(next, side, viewport);
  return nextScore > currentScore ? next : current;
}
function railRectScore(rect, side, viewport) {
  const edgeDistance = side === "left" ? Math.abs(rect.x - viewport.x) : Math.abs(viewport.x + viewport.width - (rect.x + rect.width));
  return rect.height * 3 + rect.width - edgeDistance * 2;
}
function clippedRectToViewport(rect, viewport) {
  if (!rect) return null;
  const left = Math.max(rect.x, viewport.x);
  const top = Math.max(rect.y, viewport.y);
  const right = Math.min(rect.x + rect.width, viewport.x + viewport.width);
  const bottom = Math.min(rect.y + rect.height, viewport.y + viewport.height);
  if (right <= left || bottom <= top) return null;
  return {
    x: Math.round(left),
    y: Math.round(top),
    width: Math.round(right - left),
    height: Math.round(bottom - top)
  };
}
function resolveHardZoneOverlap(rect, zone) {
  const candidates = [
    { ...rect, x: zone.x - rect.width - RAIL_GAP_PX },
    { ...rect, x: zone.x + zone.width + RAIL_GAP_PX },
    { ...rect, y: zone.y - rect.height - RAIL_GAP_PX },
    { ...rect, y: zone.y + zone.height + RAIL_GAP_PX }
  ];
  const viewport = getViewportRect();
  const viable = candidates.map((candidate) => clampRectToViewport(candidate, viewport)).filter((candidate) => !rectsOverlap(candidate, zone));
  const pool = viable.length ? viable : candidates.map((candidate) => clampRectToViewport(candidate, viewport));
  return pool.sort((a, b) => rectDistance(a, rect) - rectDistance(b, rect))[0] || rect;
}
function rectDistance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}
function ensureGuideRoot() {
  let root = document.getElementById(GUIDE_ROOT_ID);
  if (!root) {
    root = document.createElement("div");
    root.id = GUIDE_ROOT_ID;
    document.documentElement.append(root);
  }
  return root;
}
function injectGuideStyles() {
  if (document.getElementById(GUIDE_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = GUIDE_STYLE_ID;
  style.textContent = `
    #${GUIDE_ROOT_ID} {
      position: fixed;
      inset: 0;
      z-index: 2147483647;
      pointer-events: none;
      contain: strict;
    }
    .milxdy-overlay-app-guide-line {
      position: fixed;
      background: rgba(255, 255, 255, 0.62);
      pointer-events: none;
    }
    .milxdy-overlay-app-guide-line[data-axis="x"] {
      top: 0;
      bottom: 0;
      width: 1px;
    }
    .milxdy-overlay-app-guide-line[data-axis="y"] {
      left: 0;
      right: 0;
      height: 1px;
    }
    .milxdy-overlay-app-guide-line.is-active {
      background: #ff4b4b;
      box-shadow: 0 0 0 1px rgba(255, 75, 75, 0.28);
    }
    .milxdy-overlay-app-guide-forbidden {
      position: fixed;
      background: rgba(255, 75, 75, 0.16);
      outline: 1px solid rgba(255, 75, 75, 0.72);
    }
    html[data-milxdy-x-theme="light"] .milxdy-overlay-app-guide-line.is-passive,
    html[data-milxdy-settings-theme="light"] .milxdy-overlay-app-guide-line.is-passive {
      background: rgba(20, 24, 36, 0.45);
    }
  `;
  document.documentElement.append(style);
}
function rectFromElement(element) {
  if (!element?.isConnected) return null;
  const rect = element.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0 || rect.bottom < 0 || rect.right < 0 || rect.left > window.innerWidth || rect.top > window.innerHeight) return null;
  return {
    x: Math.round(rect.left),
    y: Math.round(rect.top),
    width: Math.round(rect.width),
    height: Math.round(rect.height)
  };
}
function rectsOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}
function snapKind(kind) {
  if (kind === "milxdyRail") return "milxdyRail";
  if (kind === "hostLeftRail" || kind === "hostRightRail") return "hostRail";
  if (kind === "viewport") return "viewport";
  return "app";
}
function finiteNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}
function clampNumber(value, min, max) {
  return Math.max(min, Math.min(max, Math.round(value)));
}
function nextOverlayAppZ() {
  zCounter += 1;
  return zCounter;
}

// src/shared/overlayDock.ts
var ROOT_ID = "milxdy-overlay-dock-root";
var STYLE_ID = "milxdy-overlay-dock-style";
var SIDE_KEY = "milxdy.overlayDock.side";
var ORDER_KEY = "milxdy.overlayDock.order";
var LONG_PRESS_MS = 520;
var globalKey = "__milxdyOverlayDock";
var sideListeners = /* @__PURE__ */ new Set();
function createDockApi() {
  const state2 = {
    root: null,
    items: /* @__PURE__ */ new Map(),
    side: "right",
    order: [],
    hiddenItems: /* @__PURE__ */ new Set(),
    settingsActions: /* @__PURE__ */ new Map(),
    translate: (text) => text,
    reorderMode: false,
    settingsOpen: false,
    loaded: false,
    loadPromise: null,
    drag: null,
    longPressTimer: null,
    suppressClick: false
  };
  function register(item) {
    state2.items.set(item.id, { ...item });
    if (!state2.order.includes(item.id)) state2.order.push(item.id);
    syncStackOrder();
    void ensureLoaded().then(() => {
      ensureRoot2();
      render2();
      item.onSideChange?.(state2.side);
    });
    return {
      update(update) {
        const current = state2.items.get(item.id);
        if (!current) return;
        if (!hasItemChanges(current, update)) return;
        state2.items.set(item.id, { ...current, ...update });
        render2();
      },
      remove() {
        state2.items.delete(item.id);
        syncStackOrder();
        render2();
      }
    };
  }
  function getSide() {
    return state2.side;
  }
  function setSide(side) {
    if (state2.side === side) return;
    state2.side = side;
    void chrome.storage.local.set({ [SIDE_KEY]: side });
    notifySide();
    render2();
  }
  function setHiddenItems(ids) {
    state2.hiddenItems = new Set(ids);
    render2();
  }
  function setSettingsAction(id, action) {
    if (action) state2.settingsActions.set(id, action);
    else state2.settingsActions.delete(id);
    render2();
  }
  function setTranslator(translator) {
    state2.translate = translator || ((text) => text);
    render2();
  }
  function subscribeSide(callback) {
    sideListeners.add(callback);
    callback(state2.side);
    return () => sideListeners.delete(callback);
  }
  function notifySide() {
    for (const listener of sideListeners) listener(state2.side);
    for (const item of state2.items.values()) item.onSideChange?.(state2.side);
  }
  async function ensureLoaded() {
    if (state2.loaded) return;
    if (state2.loadPromise) return state2.loadPromise;
    state2.loadPromise = chrome.storage.local.get({ [SIDE_KEY]: "right", [ORDER_KEY]: [] }).then((stored) => {
      state2.side = stored[SIDE_KEY] === "left" ? "left" : "right";
      state2.order = Array.isArray(stored[ORDER_KEY]) ? stored[ORDER_KEY].filter((id) => typeof id === "string") : [];
      state2.loaded = true;
      syncStackOrder();
      notifySide();
    }).catch(() => {
      state2.loaded = true;
    });
    return state2.loadPromise;
  }
  function ensureRoot2() {
    injectStyles();
    let root = document.getElementById(ROOT_ID);
    if (!root) {
      root = document.createElement("aside");
      root.id = ROOT_ID;
      root.setAttribute("aria-label", "milXdy overlay dock");
      document.documentElement.appendChild(root);
    }
    state2.root = root;
  }
  function orderedItems() {
    const ids = new Set(state2.order);
    const missing = Array.from(state2.items.keys()).filter((id) => !ids.has(id));
    if (missing.length) state2.order.push(...missing);
    const items = state2.order.map((id) => state2.items.get(id)).filter((item) => item != null && !state2.hiddenItems.has(item.id));
    applyBeforePlacements(items);
    return items;
  }
  function applyBeforePlacements(items) {
    for (const item of Array.from(items)) {
      if (!item.beforeId) continue;
      const from = items.findIndex((candidate) => candidate.id === item.id);
      const to = items.findIndex((candidate) => candidate.id === item.beforeId);
      if (from === -1 || to === -1 || from === to - 1) continue;
      items.splice(from, 1);
      const nextTo = items.findIndex((candidate) => candidate.id === item.beforeId);
      if (nextTo === -1) items.push(item);
      else items.splice(nextTo, 0, item);
    }
  }
  function stackableOrder() {
    const ordered = new Set(state2.order);
    const ids = [
      ...state2.order,
      ...Array.from(state2.items.keys()).filter((id) => !ordered.has(id))
    ];
    return ids.filter((id) => state2.items.get(id)?.stackable !== false);
  }
  function syncStackOrder() {
    setOverlayAppStackOrder(stackableOrder());
  }
  function getAppOrder() {
    return stackableOrder();
  }
  function setAppOrder(ids) {
    const requested = ids.filter((id) => typeof id === "string" && state2.items.get(id)?.stackable !== false);
    const requestedSet = new Set(requested);
    const currentStackable = stackableOrder();
    const mergedStackable = [
      ...requested.filter((id) => currentStackable.includes(id)),
      ...currentStackable.filter((id) => !requestedSet.has(id))
    ];
    const stackableSet = new Set(currentStackable);
    const next = [];
    let stackIndex = 0;
    for (const id of state2.order) {
      if (stackableSet.has(id)) {
        const replacement = mergedStackable[stackIndex++];
        if (replacement) next.push(replacement);
      } else {
        next.push(id);
      }
    }
    for (; stackIndex < mergedStackable.length; stackIndex += 1) next.push(mergedStackable[stackIndex]);
    for (const id of Array.from(state2.items.keys())) if (!next.includes(id)) next.push(id);
    state2.order = next;
    saveOrder();
    syncStackOrder();
    render2();
  }
  function hasItemChanges(current, update) {
    for (const key of Object.keys(update)) {
      if (current[key] !== update[key]) return true;
    }
    return false;
  }
  function render2() {
    const root = state2.root;
    if (!root) return;
    root.dataset.side = state2.side;
    root.dataset.reorder = String(state2.reorderMode);
    root.dataset.settingsOpen = String(state2.settingsOpen);
    let rail = root.querySelector(":scope > .milxdy-overlay-dock-rail");
    if (!rail) {
      rail = document.createElement("div");
      rail.className = "milxdy-overlay-dock-rail";
      root.prepend(rail);
    }
    const items = orderedItems();
    const renderedItemIds = new Set(items.map((item) => item.id));
    for (const button of Array.from(rail.querySelectorAll(":scope > .milxdy-overlay-dock-item[data-item-id]"))) {
      const itemId = button.dataset.itemId;
      if (!itemId || !renderedItemIds.has(itemId)) button.remove();
    }
    let nextNode = rail.firstChild;
    for (const item of items) {
      const button = findItemButton(rail, item.id) || createItemButton(item.id);
      updateItemButton(button, item);
      if (button !== nextNode) rail.insertBefore(button, nextNode);
      nextNode = button.nextSibling;
    }
    for (const extra of Array.from(rail.querySelectorAll(":scope > :not(.milxdy-overlay-dock-item)"))) {
      extra.remove();
    }
  }
  function findItemButton(rail, id) {
    for (const button of Array.from(rail.querySelectorAll(":scope > .milxdy-overlay-dock-item[data-item-id]"))) {
      if (button.dataset.itemId === id) return button;
    }
    return null;
  }
  function createItemButton(id) {
    const button = document.createElement("button");
    button.className = "milxdy-overlay-dock-item";
    button.type = "button";
    button.dataset.itemId = id;
    button.addEventListener("click", (event) => {
      if (state2.reorderMode || state2.suppressClick) {
        event.preventDefault();
        state2.suppressClick = false;
        return;
      }
      const itemId = button.dataset.itemId;
      const item = itemId ? state2.items.get(itemId) : null;
      if (!item) return;
      if (item.active && item.onDeactivate) item.onDeactivate();
      else item.onActivate();
    });
    button.addEventListener("pointerdown", (event) => {
      const itemId = button.dataset.itemId;
      if (itemId) startItemPointer(event, itemId);
    });
    attachDockHover(button);
    return button;
  }
  function updateItemButton(button, item) {
    const active = String(Boolean(item.active));
    const title = item.title || item.label;
    if (button.dataset.active !== active) button.dataset.active = active;
    if (button.title !== title) button.title = title;
    if (button.getAttribute("aria-label") !== item.label) button.setAttribute("aria-label", item.label);
    let icon = button.querySelector(":scope > .milxdy-overlay-dock-icon");
    if (!icon) {
      icon = document.createElement("span");
      icon.className = "milxdy-overlay-dock-icon";
      button.prepend(icon);
    }
    updateIcon(icon, item.icon);
    let badge = button.querySelector(":scope > .milxdy-overlay-dock-badge");
    if (item.badgeText) {
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "milxdy-overlay-dock-badge";
        button.append(badge);
      }
      if (badge.textContent !== item.badgeText) badge.textContent = item.badgeText;
    } else {
      badge?.remove();
    }
  }
  function updateIcon(icon, value) {
    if (icon.dataset.icon === value) return;
    icon.dataset.icon = value;
    icon.textContent = "";
    if (/^(https?:|chrome-extension:|moz-extension:|data:|\/)/.test(value)) {
      const image = document.createElement("img");
      image.src = value;
      image.alt = "";
      icon.append(image);
    } else {
      icon.textContent = value;
    }
  }
  function attachDockHover(button) {
    const setHovered = () => {
      if (button.dataset.hovered !== "true") button.dataset.hovered = "true";
    };
    const clearHovered = () => {
      if (button.dataset.hovered === "true") delete button.dataset.hovered;
    };
    const isOutsideBoundary = (event) => {
      return !(event.relatedTarget instanceof Node) || !button.contains(event.relatedTarget);
    };
    button.addEventListener("pointerenter", setHovered);
    button.addEventListener("pointerleave", clearHovered);
    button.addEventListener("mouseover", (event) => {
      if (isOutsideBoundary(event)) setHovered();
    });
    button.addEventListener("mouseout", (event) => {
      if (isOutsideBoundary(event)) clearHovered();
    });
  }
  function startItemPointer(event, id) {
    if (event.button !== 0) return;
    if (state2.items.get(id)?.stackable === false) return;
    const button = event.currentTarget;
    state2.drag = {
      id,
      pointerId: event.pointerId,
      startY: event.clientY,
      moved: false,
      element: button
    };
    button.setPointerCapture?.(event.pointerId);
    window.addEventListener("pointermove", moveItemPointer);
    window.addEventListener("pointerup", endItemPointer);
    window.addEventListener("pointercancel", cancelItemPointer);
    if (state2.longPressTimer !== null) window.clearTimeout(state2.longPressTimer);
    state2.longPressTimer = window.setTimeout(() => {
      state2.reorderMode = true;
      state2.longPressTimer = null;
      if (state2.root) state2.root.dataset.reorder = "true";
    }, LONG_PRESS_MS);
  }
  function moveItemPointer(event) {
    if (!state2.drag || state2.drag.pointerId !== event.pointerId) return;
    const delta = event.clientY - state2.drag.startY;
    if (Math.abs(delta) < 8) return;
    state2.drag.moved = true;
    if (state2.longPressTimer !== null) {
      window.clearTimeout(state2.longPressTimer);
      state2.longPressTimer = null;
    }
    if (!state2.reorderMode) return;
    const root = state2.root;
    const target = event.target instanceof Element ? event.target.closest("[data-item-id]") : null;
    const targetId = target?.dataset.itemId;
    if (!root || !targetId || targetId === state2.drag.id) return;
    const from = state2.order.indexOf(state2.drag.id);
    const to = state2.order.indexOf(targetId);
    if (from === -1 || to === -1) return;
    state2.order.splice(from, 1);
    state2.order.splice(to, 0, state2.drag.id);
    syncStackOrder();
    render2();
  }
  function endItemPointer(event) {
    if (!state2.drag || state2.drag.pointerId !== event.pointerId) return;
    if (state2.longPressTimer !== null) {
      window.clearTimeout(state2.longPressTimer);
      state2.longPressTimer = null;
    }
    state2.drag.element.releasePointerCapture?.(event.pointerId);
    state2.suppressClick = state2.drag.moved;
    if (state2.reorderMode && state2.drag.moved) saveOrder();
    state2.drag = null;
    window.removeEventListener("pointermove", moveItemPointer);
    window.removeEventListener("pointerup", endItemPointer);
    window.removeEventListener("pointercancel", cancelItemPointer);
  }
  function cancelItemPointer(event) {
    if (!state2.drag || state2.drag.pointerId !== event.pointerId) return;
    if (state2.longPressTimer !== null) {
      window.clearTimeout(state2.longPressTimer);
      state2.longPressTimer = null;
    }
    state2.drag = null;
    window.removeEventListener("pointermove", moveItemPointer);
    window.removeEventListener("pointerup", endItemPointer);
    window.removeEventListener("pointercancel", cancelItemPointer);
  }
  function saveOrder() {
    void chrome.storage.local.set({ [ORDER_KEY]: state2.order });
  }
  function createSettingsPanel(onUpdate) {
    const panel = document.createElement("div");
    panel.className = "milxdy-overlay-dock-settings";
    const title = document.createElement("strong");
    title.textContent = state2.translate("Dock");
    const sideGroup = document.createElement("div");
    sideGroup.className = "milxdy-overlay-dock-segment";
    sideGroup.append(
      sideButton(state2.translate("Left"), "left", onUpdate),
      sideButton(state2.translate("Right"), "right", onUpdate)
    );
    const reorder = document.createElement("button");
    reorder.type = "button";
    reorder.textContent = state2.translate(state2.reorderMode ? "Done" : "Reorder");
    reorder.addEventListener("click", () => {
      state2.reorderMode = !state2.reorderMode;
      if (!state2.reorderMode) saveOrder();
      render2();
      onUpdate?.();
    });
    const reset = document.createElement("button");
    reset.type = "button";
    reset.textContent = state2.translate("Reset order");
    reset.addEventListener("click", () => {
      state2.order = Array.from(state2.items.keys());
      saveOrder();
      syncStackOrder();
      render2();
      onUpdate?.();
    });
    const appSection = settingsSection(state2.translate("Apps"));
    for (const item of orderedItems().filter((item2) => item2.stackable !== false)) {
      appSection.append(settingsAppRow(item));
    }
    if (!appSection.querySelector(".milxdy-overlay-dock-settings-row")) {
      const empty = document.createElement("span");
      empty.className = "milxdy-overlay-dock-settings-empty";
      empty.textContent = state2.translate("No rail apps pinned.");
      appSection.append(empty);
    }
    const featureSection = settingsSection(state2.translate("Features"));
    const actions = Array.from(state2.settingsActions.entries()).sort(([left], [right]) => left.localeCompare(right)).map(([, action]) => settingsActionButton(action, onUpdate));
    featureSection.append(...actions);
    panel.append(title, sideGroup, reorder, reset, appSection, featureSection);
    return panel;
  }
  function settingsSection(label) {
    const section = document.createElement("section");
    section.className = "milxdy-overlay-dock-settings-section";
    const heading = document.createElement("strong");
    heading.textContent = label;
    section.append(heading);
    return section;
  }
  function settingsAppRow(item) {
    const row = document.createElement("div");
    row.className = "milxdy-overlay-dock-settings-row";
    const handle = document.createElement("span");
    handle.className = "milxdy-overlay-dock-settings-drag";
    handle.setAttribute("aria-hidden", "true");
    handle.textContent = "\u22EE\u22EE";
    const icon = document.createElement("span");
    icon.className = "milxdy-overlay-dock-settings-icon";
    updateIcon(icon, item.icon);
    const label = document.createElement("span");
    label.className = "milxdy-overlay-dock-settings-label";
    label.textContent = item.label;
    row.append(handle, icon, label);
    return row;
  }
  function settingsActionButton(action, onUpdate) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = action.label;
    if (action.title) button.title = action.title;
    button.addEventListener("click", () => {
      state2.settingsOpen = false;
      action.onActivate();
      render2();
      onUpdate?.();
    });
    return button;
  }
  function sideButton(label, side, onUpdate) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.dataset.active = String(state2.side === side);
    button.addEventListener("click", () => {
      setSide(side);
      onUpdate?.();
    });
    return button;
  }
  return { register, getSide, setSide, setHiddenItems, setSettingsAction, setTranslator, getAppOrder, setAppOrder, createSettingsPanel, subscribeSide };
}
function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    #${ROOT_ID} {
      --milxdy-dock-bg: #1f222a;
      --milxdy-dock-panel: #101218;
      --milxdy-dock-border: #8f7932;
      --milxdy-dock-highlight: #454953;
      --milxdy-dock-shadow: #050608;
      --milxdy-dock-scrollbar: #b68e24;
      --milxdy-dock-icon-bg: #101218;
      --milxdy-dock-icon-border: #5e5228;
      --milxdy-dock-icon-shadow: #050608;
      --milxdy-dock-active: #f0b72d;
      --milxdy-dock-top: 16px;
      --milxdy-dock-bottom-clearance: 136px;
      position: fixed;
      top: var(--milxdy-dock-top);
      z-index: 2147483646;
      color-scheme: light dark;
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      user-select: none;
    }
    html[data-milxdy-x-theme="light"] #${ROOT_ID},
    html[data-milxdy-settings-theme="light"] #${ROOT_ID},
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) #${ROOT_ID} {
      --milxdy-dock-bg: #d4d0c8;
      --milxdy-dock-panel: #ece9df;
      --milxdy-dock-border: #808080;
      --milxdy-dock-highlight: #ffffff;
      --milxdy-dock-shadow: #404040;
      --milxdy-dock-scrollbar: #808080;
      --milxdy-dock-icon-bg: #ece9df;
      --milxdy-dock-icon-border: #808080;
      --milxdy-dock-icon-shadow: #404040;
      --milxdy-dock-active: #000080;
      color-scheme: light;
    }
    html[data-milxdy-x-theme="dark"] #${ROOT_ID},
    html[data-milxdy-x-theme="dim"] #${ROOT_ID},
    html[data-milxdy-settings-theme="dark"] #${ROOT_ID},
    html:not([data-milxdy-settings-theme="light"])[style*="color-scheme: dark"] #${ROOT_ID} {
      --milxdy-dock-bg: #1f222a;
      --milxdy-dock-panel: #101218;
      --milxdy-dock-border: #8f7932;
      --milxdy-dock-highlight: #454953;
      --milxdy-dock-shadow: #050608;
      --milxdy-dock-scrollbar: #b68e24;
      --milxdy-dock-icon-bg: #101218;
      --milxdy-dock-icon-border: #5e5228;
      --milxdy-dock-icon-shadow: #050608;
      --milxdy-dock-active: #f0b72d;
      color-scheme: dark;
    }
    @media (prefers-color-scheme: light) {
      html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]):not([data-milxdy-settings-theme="dark"]):not([style*="color-scheme: dark"]) #${ROOT_ID} {
        --milxdy-dock-bg: #d4d0c8;
        --milxdy-dock-panel: #ece9df;
        --milxdy-dock-border: #808080;
        --milxdy-dock-highlight: #ffffff;
        --milxdy-dock-shadow: #404040;
        --milxdy-dock-scrollbar: #808080;
        --milxdy-dock-icon-bg: #ece9df;
        --milxdy-dock-icon-border: #808080;
        --milxdy-dock-icon-shadow: #404040;
        --milxdy-dock-active: #000080;
        color-scheme: light;
      }
    }
    #${ROOT_ID}[data-side="left"] { left: 8px; }
    #${ROOT_ID}[data-side="right"] { right: 8px; }
    html:has(body [role="dialog"] [aria-label="Close"]) #${ROOT_ID}[data-side="left"] {
      --milxdy-dock-top: 72px;
      --milxdy-dock-bottom-clearance: 80px;
    }
    .milxdy-overlay-dock-rail {
      display: grid;
      justify-items: center;
      gap: 4px;
      width: 56px;
      max-height: calc(100vh - var(--milxdy-dock-top) - var(--milxdy-dock-bottom-clearance));
      padding: 6px 4px;
      overflow-x: hidden;
      overflow-y: auto;
      border: 2px solid var(--milxdy-dock-border);
      border-radius: 0;
      background: var(--milxdy-dock-bg);
      box-shadow:
        inset 2px 2px 0 var(--milxdy-dock-highlight),
        inset -2px -2px 0 var(--milxdy-dock-shadow),
        5px 5px 0 rgba(0, 0, 0, 0.26);
      scrollbar-width: thin;
      scrollbar-color: var(--milxdy-dock-scrollbar) transparent;
      scroll-snap-type: y proximity;
    }
    .milxdy-overlay-dock-rail::-webkit-scrollbar {
      width: 5px;
    }
    .milxdy-overlay-dock-rail::-webkit-scrollbar-track {
      background: transparent;
    }
    .milxdy-overlay-dock-rail::-webkit-scrollbar-thumb {
      border-radius: 0;
      background: var(--milxdy-dock-scrollbar);
    }
    .milxdy-overlay-dock-item {
      position: relative;
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      margin: 0;
      padding: 0;
      border: 1px solid var(--milxdy-dock-icon-border);
      border-radius: 0;
      background: var(--milxdy-dock-panel);
      color: #fff4cf;
      cursor: pointer;
      font: 900 18px/1 inherit;
      scroll-snap-align: center;
      box-shadow:
        inset 2px 2px 0 var(--milxdy-dock-highlight),
        inset -2px -2px 0 var(--milxdy-dock-shadow);
      transition: none;
    }
    .milxdy-overlay-dock-item[data-hovered="true"],
    .milxdy-overlay-dock-item[data-active="true"] {
      background: var(--milxdy-dock-panel);
      filter: none;
    }
    .milxdy-overlay-dock-item[data-hovered="true"] {
      filter: none;
    }
    .milxdy-overlay-dock-item[data-active="true"]::before {
      content: "";
      position: absolute;
      top: 4px;
      bottom: 4px;
      width: 3px;
      border-radius: 0;
      background: var(--milxdy-dock-active);
      box-shadow: none;
    }
    #${ROOT_ID}[data-side="left"] .milxdy-overlay-dock-item[data-active="true"]::before { left: 0; }
    #${ROOT_ID}[data-side="right"] .milxdy-overlay-dock-item[data-active="true"]::before { right: 0; }
    .milxdy-overlay-dock-item[data-active="true"] {
      box-shadow:
        inset 2px 2px 0 var(--milxdy-dock-shadow),
        inset -2px -2px 0 var(--milxdy-dock-highlight);
    }
    .milxdy-overlay-dock-item[data-item-id="milxdyHideAll"] {
      width: 48px;
      height: 16px;
      min-height: 16px;
      border-width: 1px;
      font: 800 8px/1 var(--milxdy-font-ui, system-ui, sans-serif);
      text-transform: lowercase;
    }
    .milxdy-overlay-dock-item[data-item-id="milxdyHideAll"] .milxdy-overlay-dock-icon {
      width: 100%;
      height: 100%;
      padding: 0 2px;
      color: var(--milxdy-dock-active);
      font: inherit;
      line-height: 14px;
      text-align: center;
      white-space: nowrap;
    }
    .milxdy-overlay-dock-item[data-item-id="milxdyHideAll"]:active {
      transform: translate(1px, 1px);
      box-shadow:
        inset 2px 2px 0 var(--milxdy-dock-shadow),
        inset -1px -1px 0 var(--milxdy-dock-highlight);
    }
    .milxdy-overlay-dock-item[data-item-id="milxdyHideAll"]:active .milxdy-overlay-dock-icon {
      color: color-mix(in srgb, var(--milxdy-dock-active) 78%, var(--milxdy-dock-shadow));
    }
    #${ROOT_ID}[data-reorder="true"] .milxdy-overlay-dock-item {
      cursor: grab;
      animation: milxdy-dock-wiggle 150ms infinite alternate ease-in-out;
    }
    .milxdy-overlay-dock-icon,
    .milxdy-overlay-dock-icon img {
      display: block;
      width: 40px;
      height: 40px;
    }
    .milxdy-overlay-dock-icon {
      display: grid;
      place-items: center;
      overflow: hidden;
      border: 0;
      border-radius: 0;
      background: transparent;
      box-shadow: none;
      transform-origin: center;
      transition: none;
      will-change: transform;
      pointer-events: none;
    }
    .milxdy-overlay-dock-item[data-active="true"] .milxdy-overlay-dock-icon {
      box-shadow: none;
    }
    .milxdy-overlay-dock-item[data-hovered="true"] .milxdy-overlay-dock-icon {
      border-color: transparent;
    }
    .milxdy-overlay-dock-item[data-hovered="true"] .milxdy-overlay-dock-icon {
      transform: none;
    }
    .milxdy-overlay-dock-icon img {
      object-fit: contain;
      filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.38));
    }
    html[data-milxdy-settings-theme="light"] .milxdy-overlay-dock-icon img[src^="data:image/svg+xml"] {
      filter: saturate(0.95) drop-shadow(0 2px 3px rgba(15, 23, 42, 0.12));
    }
    .milxdy-overlay-dock-badge {
      position: absolute;
      right: -4px;
      bottom: -5px;
      max-width: 52px;
      overflow: hidden;
      padding: 2px 5px;
      border: 1px solid rgba(0, 0, 0, 0.4);
      border-radius: 0;
      background: #f8d35d;
      color: #191713;
      font: 900 10px/1.2 inherit;
      text-overflow: ellipsis;
      white-space: nowrap;
      pointer-events: none;
    }
    .milxdy-overlay-dock-item[data-item-id="beetol"] .milxdy-overlay-dock-badge {
      right: -2px;
      bottom: -3px;
      max-width: 32px;
      padding: 1px 3px;
      font-size: 8px;
      line-height: 1.15;
    }
    .milxdy-overlay-dock-item[data-item-id="music"] .milxdy-overlay-dock-badge {
      right: -2px;
      bottom: -3px;
      max-width: 32px;
      padding: 1px 3px;
      font-size: 8px;
      line-height: 1.15;
    }
    .milxdy-overlay-dock-settings {
      position: absolute;
      top: 0;
      display: grid;
      gap: 8px;
      width: 150px;
      padding: 10px;
      border: 1px solid rgba(255, 255, 255, 0.18);
      border-radius: 0;
      background: rgba(14, 15, 19, 0.94);
      color: #fff4cf;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.34);
    }
    #${ROOT_ID}[data-side="left"] .milxdy-overlay-dock-settings { left: 70px; }
    #${ROOT_ID}[data-side="right"] .milxdy-overlay-dock-settings { right: 70px; }
    .milxdy-overlay-dock-settings strong {
      font-size: 12px;
      line-height: 1.2;
    }
    .milxdy-overlay-dock-settings-section {
      display: grid;
      gap: 5px;
      padding-top: 3px;
      border-top: 1px solid rgba(250, 220, 130, 0.18);
    }
    .milxdy-overlay-dock-settings-section > strong {
      color: var(--milxdy-dock-active);
      font-size: 10px;
      text-transform: uppercase;
    }
    .milxdy-overlay-dock-settings-row {
      display: grid;
      grid-template-columns: 14px 22px minmax(0, 1fr);
      align-items: center;
      gap: 5px;
      min-height: 24px;
      color: inherit;
      font-size: 11px;
      line-height: 1.2;
    }
    .milxdy-overlay-dock-settings-drag {
      color: rgba(255, 244, 207, 0.62);
      font-size: 11px;
      line-height: 1;
    }
    .milxdy-overlay-dock-settings-icon,
    .milxdy-overlay-dock-settings-icon img {
      width: 22px;
      height: 22px;
    }
    .milxdy-overlay-dock-settings-icon {
      display: grid;
      place-items: center;
      overflow: hidden;
    }
    .milxdy-overlay-dock-settings-label {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .milxdy-overlay-dock-settings-empty {
      color: rgba(255, 244, 207, 0.62);
      font-size: 11px;
      line-height: 1.25;
    }
    .milxdy-overlay-dock-settings button {
      min-height: 28px;
      border: 1px solid rgba(250, 220, 130, 0.24);
      border-radius: 0;
      background: rgba(255, 255, 255, 0.08);
      color: #fff4cf;
      cursor: pointer;
      font: 700 11px/1 inherit;
    }
    .milxdy-overlay-dock-segment {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 5px;
    }
    .milxdy-overlay-dock-segment button[data-active="true"] {
      background: rgba(250, 220, 130, 0.22);
      border-color: rgba(250, 220, 130, 0.48);
    }
    @keyframes milxdy-dock-wiggle {
      from { transform: rotate(-1.3deg); }
      to { transform: rotate(1.3deg); }
    }
    @media (max-width: 720px) {
      #${ROOT_ID} {
        --milxdy-dock-top: 8px;
        --milxdy-dock-bottom-clearance: 96px;
      }
    }
  `;
  document.documentElement.appendChild(style);
}
function getOverlayDock() {
  const host = window;
  host[globalKey] ||= createDockApi();
  return host[globalKey];
}

// src/shared/overlayAppFrame.ts
var OVERLAY_APP_RAIL_CLEARANCE_PX = 104;
var OVERLAY_APP_RESERVED_WIDTH_PX = 128;
function createOverlayAppFrame(options) {
  const dock = getOverlayDock();
  let side = options.initialSide || dock.getSide();
  let badgeText = options.badgeText;
  let title = options.title;
  const registration = dock.register({
    id: options.id,
    label: options.label,
    icon: resolveIcon(),
    stackable: true,
    badgeText,
    title,
    active: options.isOpen(),
    onActivate: () => {
      if (options.isOpen()) options.onClose();
      else options.onOpen();
      updateDock();
    },
    onDeactivate: () => {
      options.onClose();
      updateDock();
    },
    onSideChange: (nextSide) => {
      side = nextSide;
      options.onSideChange?.(nextSide);
      updateDock();
    }
  });
  function updateDock(update = {}) {
    if (update.badgeText !== void 0) badgeText = update.badgeText;
    if (update.title !== void 0) title = update.title;
    registration.update({
      active: update.active ?? options.isOpen(),
      badgeText,
      title,
      icon: resolveIcon()
    });
  }
  function resolveIcon() {
    return typeof options.icon === "function" ? options.icon() : options.icon;
  }
  return {
    getSide: () => side,
    setSide(nextSide) {
      side = nextSide;
      options.onSideChange?.(nextSide);
      updateDock();
    },
    updateDock,
    applySideOffset(root) {
      root.style.left = side === "left" ? `${OVERLAY_APP_RAIL_CLEARANCE_PX}px` : "auto";
      root.style.right = side === "right" ? `${OVERLAY_APP_RAIL_CLEARANCE_PX}px` : "auto";
    },
    remove() {
      registration.remove();
    }
  };
}

// src/shared/overlayPanelBase.ts
var activePointerCleanup = null;
function observeOverlayPanelTheme(callback) {
  const mediaQuery = window.matchMedia?.("(prefers-color-scheme: dark)");
  mediaQuery?.addEventListener("change", callback);
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-milxdy-x-theme", "style", "class"]
  });
  return () => {
    mediaQuery?.removeEventListener("change", callback);
    observer.disconnect();
  };
}
function resolveOverlayPanelTheme() {
  const xTheme = document.documentElement.dataset.milxdyXTheme;
  if (xTheme === "dark" || xTheme === "dim") return "dark";
  if (xTheme === "light") return "light";
  const scheme = [
    document.documentElement.style.colorScheme,
    document.body?.style.colorScheme,
    getComputedStyle(document.documentElement).colorScheme,
    document.querySelector('meta[name="color-scheme"]')?.getAttribute("content") || ""
  ].join(" ").toLowerCase();
  if (/\bdark\b/.test(scheme) && !/\blight\b/.test(scheme.replace(/\bdark\b/, ""))) return "dark";
  const background = firstUsableBackgroundColor();
  if (background && colorLuminance(background) < 96) return "dark";
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
function clampOverlayPanelBox(box, options) {
  if (typeof box.x === "number") {
    const rect = clampOverlayRectToSafeArea(
      { x: box.x, y: box.topOffset, width: box.width, height: box.height },
      options.minWidth,
      options.minHeight,
      options.dockSide || "right"
    );
    return {
      x: rect.x,
      width: rect.width,
      height: rect.height,
      topOffset: rect.y
    };
  }
  const reservedWidth = options.reservedWidth ?? OVERLAY_APP_RESERVED_WIDTH_PX;
  const width = clampWidth(box.width, options.minWidth, reservedWidth);
  const topOffset = clampTopOffset(box.topOffset, box.height, options.minHeight);
  const height = clampHeight(box.height, topOffset, options.minHeight);
  return {
    width,
    height,
    topOffset: clampTopOffset(topOffset, height, options.minHeight)
  };
}
async function restoreOverlayPanelBox(appId, options) {
  const record = await restoreOverlayAppLayout({
    appId,
    side: options.side,
    minWidth: options.minWidth,
    minHeight: options.minHeight,
    defaultWidth: options.defaultWidth,
    defaultHeight: options.defaultHeight,
    legacy: options.legacy
  });
  return {
    x: record.x,
    width: record.width,
    height: record.height,
    topOffset: record.y
  };
}
function startOverlayPanelDrag(event, options) {
  if (event.button !== 0 || options.disabled?.()) return;
  if (options.appId && options.root) {
    startFreeformDrag(event, options);
    return;
  }
  const startY = event.clientY;
  const startBox = options.box();
  event.preventDefault();
  activePointerCleanup?.();
  const sessionTarget = pointerSessionTarget(event);
  const move = (moveEvent) => {
    if (moveEvent.pointerId !== event.pointerId) return;
    const next = clampOverlayPanelBox({
      ...startBox,
      topOffset: startBox.topOffset + moveEvent.clientY - startY
    }, options);
    options.setBox({ topOffset: next.topOffset });
    options.apply();
  };
  const up = (upEvent) => {
    if (eventHasPointerId(upEvent) && upEvent.pointerId !== event.pointerId) return;
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
    window.removeEventListener("mouseup", up);
    window.removeEventListener("blur", up);
    sessionTarget?.removeEventListener("lostpointercapture", up);
    releasePointerCapture(sessionTarget, event.pointerId);
    if (activePointerCleanup === up) activePointerCleanup = null;
    options.persist(clampOverlayPanelBox(options.box(), options));
  };
  activePointerCleanup = up;
  capturePointer(sessionTarget, event.pointerId);
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  window.addEventListener("mouseup", up);
  window.addEventListener("blur", up);
  sessionTarget?.addEventListener("lostpointercapture", up);
}
function startOverlayPanelResize(event, options, axis = "both") {
  if (event.button !== 0 || options.disabled?.()) return;
  if (options.appId && options.root) {
    startFreeformResize(event, options, axis);
    return;
  }
  const startX = event.clientX;
  const startY = event.clientY;
  const startBox = options.box();
  const direction = options.side() === "right" ? -1 : 1;
  event.preventDefault();
  activePointerCleanup?.();
  const sessionTarget = pointerSessionTarget(event);
  capturePointer(sessionTarget, event.pointerId);
  let latestClientX = startX;
  let latestClientY = startY;
  let raf = 0;
  let pendingResize = false;
  const applyResize = () => {
    pendingResize = false;
    const next = clampOverlayPanelBox({
      ...startBox,
      width: axis === "y" ? startBox.width : startBox.width + (latestClientX - startX) * direction,
      height: axis === "x" ? startBox.height : startBox.height + latestClientY - startY
    }, options);
    options.setBox(next);
    options.apply();
  };
  const move = (moveEvent) => {
    if (moveEvent.pointerId !== event.pointerId) return;
    latestClientX = moveEvent.clientX;
    latestClientY = moveEvent.clientY;
    pendingResize = true;
    if (raf) return;
    raf = window.requestAnimationFrame(() => {
      raf = 0;
      applyResize();
    });
  };
  const up = (upEvent) => {
    if (eventHasPointerId(upEvent) && upEvent.pointerId !== event.pointerId) return;
    if (raf) {
      window.cancelAnimationFrame(raf);
      raf = 0;
    }
    if (pendingResize) applyResize();
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
    window.removeEventListener("mouseup", up);
    window.removeEventListener("blur", up);
    sessionTarget?.removeEventListener("lostpointercapture", up);
    releasePointerCapture(sessionTarget, event.pointerId);
    if (activePointerCleanup === up) activePointerCleanup = null;
    options.persist(clampOverlayPanelBox(options.box(), options));
  };
  activePointerCleanup = up;
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  window.addEventListener("mouseup", up);
  window.addEventListener("blur", up);
  sessionTarget?.addEventListener("lostpointercapture", up);
}
function startFreeformDrag(event, options) {
  const root = options.root;
  if (!root || !options.appId) return;
  const startX = event.clientX;
  const startY = event.clientY;
  const startBox = freeformBox(options, root);
  const side = options.side();
  const zones = snapshotOverlayProtectedZones(side, options.appId);
  let current = boxToRect(startBox);
  let currentSnap;
  let raf = 0;
  event.preventDefault();
  activePointerCleanup?.();
  bringOverlayAppToFront(root, options.appId);
  const sessionTarget = pointerSessionTarget(event);
  capturePointer(sessionTarget, event.pointerId);
  const applyMove = (moveEvent) => {
    const candidate = clampOverlayRectToSafeArea({
      ...current,
      x: startBox.x + moveEvent.clientX - startX,
      y: startBox.topOffset + moveEvent.clientY - startY
    }, options.minWidth, options.minHeight, side, zones);
    const snapped = snapRectToGuides(candidate, zones, { disabled: moveEvent.altKey });
    current = clampOverlayRectToSafeArea(snapped.rect, options.minWidth, options.minHeight, side, zones);
    currentSnap = snapped.snap;
    const forbidden = zones.filter((zone) => zone.hard && rectsOverlap2(candidate, zone.rect));
    renderOverlayGuideLines(snapped.guides, forbidden);
    applyFreeformRect(current, options);
  };
  const move = (moveEvent) => {
    if (moveEvent.pointerId !== event.pointerId) return;
    if (raf) window.cancelAnimationFrame(raf);
    raf = window.requestAnimationFrame(() => {
      raf = 0;
      applyMove(moveEvent);
    });
  };
  const up = (upEvent) => {
    if (eventHasPointerId(upEvent) && upEvent.pointerId !== event.pointerId) return;
    if (raf) window.cancelAnimationFrame(raf);
    clearOverlayGuideLines();
    cleanupPointer(event, sessionTarget, move, up);
    if (activePointerCleanup === up) activePointerCleanup = null;
    const box = rectToBox(current);
    options.persist(box);
    void saveOverlayAppLayout({ appId: options.appId, side, rect: current, snap: currentSnap });
  };
  activePointerCleanup = up;
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  window.addEventListener("mouseup", up);
  window.addEventListener("blur", up);
  sessionTarget?.addEventListener("lostpointercapture", up);
}
function startFreeformResize(event, options, axis) {
  const root = options.root;
  if (!root || !options.appId) return;
  const startX = event.clientX;
  const startY = event.clientY;
  const startBox = freeformBox(options, root);
  const side = options.side();
  const zones = snapshotOverlayProtectedZones(side, options.appId);
  const resizeFromLeft = resizeHandleIsLeft(event.currentTarget);
  let current = boxToRect(startBox);
  event.preventDefault();
  activePointerCleanup?.();
  bringOverlayAppToFront(root, options.appId);
  const sessionTarget = pointerSessionTarget(event);
  capturePointer(sessionTarget, event.pointerId);
  let latestClientX = startX;
  let latestClientY = startY;
  let latestAltKey = event.altKey;
  let raf = 0;
  let pendingResize = false;
  const applyResize = () => {
    pendingResize = false;
    const dx = latestClientX - startX;
    const dy = latestClientY - startY;
    const next = { ...current };
    if (axis !== "y") {
      if (resizeFromLeft) {
        next.x = startBox.x + dx;
        next.width = startBox.width - dx;
      } else {
        next.width = startBox.width + dx;
      }
    }
    if (axis !== "x") next.height = startBox.height + dy;
    current = clampOverlayRectToSafeArea(next, options.minWidth, options.minHeight, side, zones);
    if (resizeFromLeft && axis !== "y") {
      current = clampOverlayRectToSafeArea(
        { ...current, x: startBox.x + startBox.width - current.width },
        options.minWidth,
        options.minHeight,
        side,
        zones
      );
    }
    const snapped = snapRectToGuides(current, zones, { disabled: latestAltKey });
    renderOverlayGuideLines(snapped.guides);
    applyFreeformRect(snapped.rect, options);
    current = snapped.rect;
  };
  const move = (moveEvent) => {
    if (moveEvent.pointerId !== event.pointerId) return;
    latestClientX = moveEvent.clientX;
    latestClientY = moveEvent.clientY;
    latestAltKey = moveEvent.altKey;
    pendingResize = true;
    if (raf) return;
    raf = window.requestAnimationFrame(() => {
      raf = 0;
      applyResize();
    });
  };
  const up = (upEvent) => {
    if (eventHasPointerId(upEvent) && upEvent.pointerId !== event.pointerId) return;
    if (raf) {
      window.cancelAnimationFrame(raf);
      raf = 0;
    }
    if (pendingResize) applyResize();
    clearOverlayGuideLines();
    cleanupPointer(event, sessionTarget, move, up);
    if (activePointerCleanup === up) activePointerCleanup = null;
    const box = rectToBox(current);
    options.persist(box);
    void saveOverlayAppLayout({ appId: options.appId, side, rect: current });
  };
  activePointerCleanup = up;
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  window.addEventListener("mouseup", up);
  window.addEventListener("blur", up);
  sessionTarget?.addEventListener("lostpointercapture", up);
}
function freeformBox(options, root) {
  const box = options.box();
  const rect = root.getBoundingClientRect();
  return {
    x: typeof box.x === "number" ? box.x : Math.round(rect.left),
    topOffset: box.topOffset,
    width: box.width,
    height: box.height
  };
}
function applyFreeformRect(rect, options) {
  if (options.appId && options.root) registerOverlayAppRoot(options.appId, options.root);
  options.setBox(rectToBox(rect));
  options.apply();
}
function boxToRect(box) {
  return { x: box.x, y: box.topOffset, width: box.width, height: box.height };
}
function rectToBox(rect) {
  return { x: rect.x, width: rect.width, height: rect.height, topOffset: rect.y };
}
function resizeHandleIsLeft(target) {
  if (!(target instanceof HTMLElement)) return false;
  const explicitSide = target.dataset.resizeSide || target.dataset.resizeOrigin;
  if (explicitSide === "left") return true;
  if (explicitSide === "right") return false;
  return target.getBoundingClientRect().left < window.innerWidth / 2;
}
function cleanupPointer(startEvent, sessionTarget, move, up) {
  window.removeEventListener("pointermove", move);
  window.removeEventListener("pointerup", up);
  window.removeEventListener("pointercancel", up);
  window.removeEventListener("mouseup", up);
  window.removeEventListener("blur", up);
  sessionTarget?.removeEventListener("lostpointercapture", up);
  releasePointerCapture(sessionTarget, startEvent.pointerId);
}
function rectsOverlap2(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}
function pointerSessionTarget(event) {
  return event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
}
function eventHasPointerId(event) {
  return typeof event?.pointerId === "number";
}
function capturePointer(element, pointerId) {
  try {
    element?.setPointerCapture?.(pointerId);
  } catch {
  }
}
function releasePointerCapture(element, pointerId) {
  try {
    if (element?.hasPointerCapture?.(pointerId)) element.releasePointerCapture(pointerId);
  } catch {
  }
}
function clampWidth(value, minWidth, reservedWidth) {
  const max = Math.max(minWidth, window.innerWidth - reservedWidth);
  return Math.max(minWidth, Math.min(Math.floor(value), max));
}
function clampHeight(value, topOffset, minHeight) {
  const max = Math.max(minHeight, window.innerHeight - topOffset - 12);
  return Math.max(minHeight, Math.min(Math.floor(value), max));
}
function clampTopOffset(value, height, minHeight) {
  const max = Math.max(8, window.innerHeight - Math.min(Math.max(height, minHeight), window.innerHeight - 16) - 8);
  return Math.max(8, Math.min(Math.floor(value), max));
}
function firstUsableBackgroundColor() {
  const elements = [
    document.querySelector('[data-testid="primaryColumn"]'),
    document.querySelector('main[role="main"]'),
    document.body,
    document.documentElement
  ];
  for (const element of elements) {
    if (!element) continue;
    const color = getComputedStyle(element).backgroundColor;
    if (color && color !== "transparent" && color !== "rgba(0, 0, 0, 0)") return color;
  }
  return "";
}
function colorLuminance(color) {
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (!match) return 255;
  const [, red, green, blue] = match.map(Number);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

// src/shared/overlayAppChrome.ts
var OVERLAY_APP_CHROME_STYLE_ID = "milxdy-overlay-app-chrome-style";
var OVERLAY_APP_OPENING_MS = 150;
var OVERLAY_APP_CLOSING_MS = 130;
var openingTimers = /* @__PURE__ */ new WeakMap();
var closingTimers = /* @__PURE__ */ new WeakMap();
function ensureOverlayAppChromeStyles() {
  if (document.getElementById(OVERLAY_APP_CHROME_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = OVERLAY_APP_CHROME_STYLE_ID;
  style.textContent = `
    .milxdy-overlay-app-shell {
      --milxdy-overlay-app-surface: #fbfbfb;
      --milxdy-overlay-app-surface-2: #e5e5e5;
      --milxdy-overlay-app-surface-3: #d4d4d4;
      --milxdy-overlay-app-border: #b4b4b4;
      --milxdy-overlay-app-bevel-shadow: #a3a3a3;
      --milxdy-overlay-app-highlight: #ffffff;
      --milxdy-overlay-app-accent: #626bb2;
      --milxdy-overlay-app-title: #171f82;
      --milxdy-overlay-app-text: #19191d;
      --milxdy-overlay-app-muted: rgba(0, 0, 0, 0.58);
      color: var(--milxdy-overlay-app-text);
      font-family: var(--milxdy-font-ui, TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
      letter-spacing: 0;
    }

    .milxdy-overlay-app-shell[data-layout-ready="false"] {
      visibility: hidden !important;
    }

    .milxdy-overlay-app-shell[data-overlay-opening="true"] {
      transform-origin: var(--milxdy-overlay-app-transform-origin, top left);
      animation: milxdy-overlay-app-grow-in 150ms ease-out both;
    }

    .milxdy-overlay-app-shell[data-overlay-closing="true"] {
      pointer-events: none !important;
      transform-origin: var(--milxdy-overlay-app-transform-origin, top left);
      animation: milxdy-overlay-app-shrink-out 130ms ease-in both;
    }

    @keyframes milxdy-overlay-app-grow-in {
      from {
        opacity: 0;
        transform: scale(0.96);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }

    @keyframes milxdy-overlay-app-shrink-out {
      from {
        opacity: 1;
        transform: scale(1);
      }
      to {
        opacity: 0;
        transform: scale(0.96);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .milxdy-overlay-app-shell[data-overlay-opening="true"],
      .milxdy-overlay-app-shell[data-overlay-closing="true"] {
        animation: none;
      }
    }

    .milxdy-overlay-app-shell,
    .milxdy-overlay-app-shell *,
    .milxdy-overlay-app-shell *::before,
    .milxdy-overlay-app-shell *::after {
      box-sizing: border-box;
    }

    #milxdy-music-root.milxdy-overlay-app-shell {
      --milxdy-overlay-app-surface: var(--music-surface);
      --milxdy-overlay-app-surface-2: var(--music-body-bg);
      --milxdy-overlay-app-surface-3: var(--music-header-bg);
      --milxdy-overlay-app-border: var(--music-border);
      --milxdy-overlay-app-bevel-shadow: color-mix(in srgb, var(--music-border-dark) 52%, #a3a3a3 48%);
      --milxdy-overlay-app-highlight: var(--music-control-highlight);
      --milxdy-overlay-app-accent: var(--music-accent);
      --milxdy-overlay-app-title: var(--music-link);
      --milxdy-overlay-app-text: var(--music-text);
      --milxdy-overlay-app-muted: var(--music-muted);
    }

    .post-reading-player.milxdy-overlay-app-shell {
      --milxdy-overlay-app-surface: var(--post-reading-surface-1);
      --milxdy-overlay-app-surface-2: var(--post-reading-surface-2);
      --milxdy-overlay-app-surface-3: var(--post-reading-surface-3);
      --milxdy-overlay-app-border: var(--post-reading-border);
      --milxdy-overlay-app-bevel-shadow: #a3a3a3;
      --milxdy-overlay-app-highlight: var(--post-reading-highlight);
      --milxdy-overlay-app-accent: var(--post-reading-accent);
      --milxdy-overlay-app-title: var(--post-reading-link);
      --milxdy-overlay-app-text: var(--post-reading-text);
      --milxdy-overlay-app-muted: var(--post-reading-muted);
    }

    #milxdy-wiki-sidebar-root.milxdy-overlay-app-shell {
      --milxdy-overlay-app-surface: #171922;
      --milxdy-overlay-app-surface-2: #20232e;
      --milxdy-overlay-app-surface-3: #292c38;
      --milxdy-overlay-app-border: rgba(252, 224, 150, 0.32);
      --milxdy-overlay-app-bevel-shadow: rgba(252, 224, 150, 0.28);
      --milxdy-overlay-app-highlight: rgba(255, 255, 255, 0.12);
      --milxdy-overlay-app-accent: #fce096;
      --milxdy-overlay-app-title: #fff2ba;
      --milxdy-overlay-app-text: #eef0ff;
      --milxdy-overlay-app-muted: rgba(238, 240, 255, 0.58);
    }

    #milxdy-wiki-sidebar-root.milxdy-overlay-app-shell[data-theme="light"] {
      --milxdy-overlay-app-surface: #fbfbfb;
      --milxdy-overlay-app-surface-2: #eceef4;
      --milxdy-overlay-app-surface-3: #dde0ea;
      --milxdy-overlay-app-border: #b9bccd;
      --milxdy-overlay-app-bevel-shadow: #a3a7ba;
      --milxdy-overlay-app-highlight: #ffffff;
      --milxdy-overlay-app-accent: #626bb2;
      --milxdy-overlay-app-title: #171f82;
      --milxdy-overlay-app-text: #202336;
      --milxdy-overlay-app-muted: rgba(32, 35, 54, 0.58);
    }

    .miladymaxxer-panel.milxdy-overlay-app-shell {
      --milxdy-overlay-app-surface: var(--miladymaxxer-panel-face);
      --milxdy-overlay-app-surface-2: var(--miladymaxxer-panel-surface);
      --milxdy-overlay-app-surface-3: var(--miladymaxxer-panel-button);
      --milxdy-overlay-app-border: var(--miladymaxxer-panel-outline);
      --milxdy-overlay-app-bevel-shadow: var(--miladymaxxer-panel-border-dark);
      --milxdy-overlay-app-highlight: var(--miladymaxxer-panel-border-light);
      --milxdy-overlay-app-accent: var(--miladymaxxer-panel-accent);
      --milxdy-overlay-app-title: var(--miladymaxxer-panel-title-text);
      --milxdy-overlay-app-text: var(--miladymaxxer-panel-text);
      --milxdy-overlay-app-muted: var(--miladymaxxer-panel-muted);
    }

    .milxdy-overlay-app-card {
      border: 1px solid var(--milxdy-overlay-app-border) !important;
      border-right: 3px solid var(--milxdy-overlay-app-bevel-shadow) !important;
      border-bottom: 4px solid var(--milxdy-overlay-app-bevel-shadow) !important;
      border-radius: 6px !important;
      background:
        linear-gradient(180deg, color-mix(in srgb, var(--milxdy-overlay-app-highlight) 72%, transparent) 0, transparent 44px),
        var(--milxdy-overlay-app-surface) !important;
      box-shadow:
        inset 2px 2px 1px color-mix(in srgb, var(--milxdy-overlay-app-highlight) 78%, transparent),
        4px 4px 0 rgba(0, 0, 0, 0.22) !important;
    }

    .milxdy-overlay-app-card:not(.milxdy-overlay-app-shell) {
      position: relative;
    }

    .milxdy-overlay-app-card::before {
      content: "";
      pointer-events: none;
      position: absolute;
      inset: 0;
      z-index: 0;
      background:
        repeating-linear-gradient(0deg, color-mix(in srgb, var(--milxdy-overlay-app-accent) 5%, transparent), color-mix(in srgb, var(--milxdy-overlay-app-accent) 5%, transparent) 1px, transparent 1px, transparent 8px),
        repeating-linear-gradient(90deg, color-mix(in srgb, var(--milxdy-overlay-app-accent) 3.5%, transparent), color-mix(in srgb, var(--milxdy-overlay-app-accent) 3.5%, transparent) 1px, transparent 1px, transparent 8px);
      opacity: 0.68;
    }

    .milxdy-overlay-app-card > * {
      position: relative;
      z-index: 1;
    }

    .milxdy-overlay-app-header {
      cursor: grab !important;
    }

    .milxdy-overlay-app-shell[data-dragging="true"] .milxdy-overlay-app-header {
      cursor: grabbing !important;
    }

    .milxdy-overlay-app-header strong {
      color: var(--milxdy-overlay-app-title);
      letter-spacing: 0;
      text-shadow: 0 1px 0 color-mix(in srgb, var(--milxdy-overlay-app-highlight) 34%, transparent);
    }

    .milxdy-overlay-app-header span {
      color: var(--milxdy-overlay-app-muted);
    }

    .milxdy-overlay-app-header button {
      border-color: color-mix(in srgb, var(--milxdy-overlay-app-border) 78%, transparent) !important;
      background: color-mix(in srgb, var(--milxdy-overlay-app-surface-3) 82%, var(--milxdy-overlay-app-highlight) 18%) !important;
      box-shadow:
        inset 1px 1px 0 color-mix(in srgb, var(--milxdy-overlay-app-highlight) 64%, transparent),
        inset -1px -1px 0 color-mix(in srgb, var(--milxdy-overlay-app-bevel-shadow) 44%, transparent);
    }
  `;
  document.documentElement.appendChild(style);
}
function prepareOverlayAppRoot(root) {
  cancelOverlayAppClose(root);
  root.dataset.layoutReady = "false";
  root.dataset.overlayOpening = "false";
  root.dataset.overlayClosing = "false";
}
function markOverlayAppLayoutReady(root, ready = true) {
  cancelOverlayAppClose(root);
  if (!ready) {
    root.dataset.layoutReady = "false";
    return;
  }
  const alreadyReady = root.dataset.layoutReady === "true";
  root.dataset.layoutReady = "true";
  if (!alreadyReady) triggerOverlayAppOpening(root);
}
function triggerOverlayAppOpening(root) {
  const existing = openingTimers.get(root);
  if (existing) window.clearTimeout(existing);
  root.dataset.overlayOpening = "false";
  window.requestAnimationFrame(() => {
    if (!root.isConnected || root.dataset.layoutReady !== "true") return;
    root.dataset.overlayOpening = "true";
    const timer = window.setTimeout(() => {
      if (root.dataset.overlayOpening === "true") root.dataset.overlayOpening = "false";
      openingTimers.delete(root);
    }, OVERLAY_APP_OPENING_MS);
    openingTimers.set(root, timer);
  });
}
function animateOverlayAppClose(root, afterClose) {
  if (!root?.isConnected) {
    afterClose();
    return;
  }
  const existingOpen = openingTimers.get(root);
  if (existingOpen) {
    window.clearTimeout(existingOpen);
    openingTimers.delete(root);
  }
  const existingClose = closingTimers.get(root);
  if (existingClose) window.clearTimeout(existingClose);
  root.dataset.overlayOpening = "false";
  root.dataset.overlayClosing = "true";
  const timer = window.setTimeout(() => {
    closingTimers.delete(root);
    if (root.dataset.overlayClosing === "true") root.dataset.overlayClosing = "false";
    afterClose();
  }, OVERLAY_APP_CLOSING_MS);
  closingTimers.set(root, timer);
}
function cancelOverlayAppClose(root) {
  const existing = closingTimers.get(root);
  if (existing) {
    window.clearTimeout(existing);
    closingTimers.delete(root);
  }
  if (root.dataset.overlayClosing === "true") root.dataset.overlayClosing = "false";
}

// src/features/music/content.ts
var ROOT_ID2 = "milxdy-music-root";
var MUSIC_LOGO_PATH = "music/milxdy-music-logo.png";
var STYLE_THEME_KEY = "milxdy.settings.theme";
var WIDTH_KEY = "milxdy.music.width";
var HEIGHT_KEY = "milxdy.music.height";
var TOP_KEY = "milxdy.music.top";
var LIBRARY_MINIMIZED_KEY = "milxdy.music.libraryMinimized";
var ACOUSTID_CLIENT_KEY = "milxdy.music.acoustIdClientKey";
var AUTO_ACCEPT_ISRC_KEY = "milxdy.music.autoAcceptHighConfidenceIsrc";
var VOLUME_KEY = "milxdy.music.volume";
var DB_NAME = "milxdy-music";
var DB_VERSION = 1;
var SUPPORTED_EXTENSIONS = [".mp3", ".flac", ".m4a", ".ogg", ".wav"];
var KEYBOARD_ACTIVE_MS = 3e4;
var DUPLICATE_CONFIDENCE_MS = 2500;
var FULL_MIN_WIDTH = 340;
var FULL_MIN_HEIGHT = 350;
var COMPACT_MIN_WIDTH = 260;
var COMPACT_MIN_HEIGHT = 112;
var COMPACT_MAX_WIDTH = 340;
var COMPACT_DEFAULT_HEIGHT = 198;
var COMPACT_MAX_HEIGHT = COMPACT_DEFAULT_HEIGHT;
var COMPACT_HIDE_NOW_HEIGHT = 142;
var COMPACT_TIGHT_HEIGHT = 172;
var rowPlayButtonsByTrackId = /* @__PURE__ */ new Map();
var lastSyncedRowPlaybackTrackId = null;
var DEFAULT_REPEAT_MODE = "all";
var DEFAULT_ACHIEVEMENT_TRACK = {
  id: "default-achievements-gods-remix",
  source: "bundled",
  fileName: "achievements-remilia-music.ogg",
  title: "God's Remix",
  artist: "Remilia",
  album: "Achievements",
  durationMs: null,
  artworkDataUrl: chrome.runtime.getURL("music/achievements-remilia-artwork-square.png"),
  isrc: null,
  isrcConfidence: 0,
  fileHandleKey: "achievements.remilia.org:gods-remix",
  folderId: "achievements.remilia.org",
  path: "music/achievements-remilia-music.ogg",
  addedAt: 0,
  lastIndexedAt: 0,
  enrichment: {
    status: "matched",
    attempts: 0,
    lastAttemptAt: null,
    nextRetryAt: null,
    candidates: []
  }
};
var state = {
  root: null,
  appFrame: null,
  open: false,
  tab: "library",
  side: "right",
  x: 0,
  width: 420,
  height: 650,
  topOffset: 16,
  theme: "system",
  search: "",
  sortKey: "artist",
  status: "Ready",
  error: "",
  scanActive: false,
  scanCancel: false,
  enrichActive: false,
  enrichCancel: false,
  playback: {
    queueTrackIds: [],
    currentIndex: -1,
    currentTimeMs: 0,
    playing: false,
    repeatMode: DEFAULT_REPEAT_MODE,
    shuffle: false,
    volume: 0.78
  },
  currentTrackId: null,
  selectedTrackId: null,
  lastPanelInteractionAt: 0,
  selectedPlaylistId: null,
  activeRadioSessionId: null,
  tracks: [],
  folders: [],
  playlists: [],
  radioSessions: [],
  lastQrDataUrl: "",
  acoustIdClientKey: "",
  autoAcceptHighConfidenceIsrc: true,
  libraryMinimized: false,
  layoutReady: false
};
var dbPromise = null;
var audio = null;
var audioUrl = null;
var renderQueued = false;
var lastMusicBrainzLookupAt = 0;
var lastAudibleVolume = state.playback.volume;
var chromaprintModulePromise = null;
var booted = false;
var addRuntimeDisposable = () => void 0;
var lifecycleSignal = null;
function boot(context) {
  if (booted) return;
  booted = true;
  state.playback.repeatMode = DEFAULT_REPEAT_MODE;
  lifecycleSignal = context?.signal || null;
  addRuntimeDisposable = context?.addDisposable || (() => void 0);
  ensureOverlayAppChromeStyles();
  registerDockItem();
  void loadLayoutSettings();
  void loadMusicSettings();
  void loadTheme();
  observeSettings(addRuntimeDisposable);
  void loadLibrary();
}
function open() {
  state.open = true;
  ensureRoot();
  render();
  void loadLibrary();
}
function close() {
  closePanel();
}
function disable() {
  state.scanCancel = true;
  state.enrichCancel = true;
  closePanel();
  if (audio) {
    audio.pause();
    state.playback.playing = false;
  }
  updateDockState();
}
function dispose() {
  disable();
  state.appFrame?.remove();
  state.appFrame = null;
  state.root?.remove();
  state.root = null;
  if (audioUrl) URL.revokeObjectURL(audioUrl);
  audioUrl = null;
  audio = null;
  addRuntimeDisposable = () => void 0;
  lifecycleSignal = null;
  booted = false;
}
function lifecycleActive() {
  return booted && lifecycleSignal?.aborted !== true;
}
function registerDockItem() {
  state.appFrame = createOverlayAppFrame({
    id: "music",
    label: "Music",
    icon: chrome.runtime.getURL(MUSIC_LOGO_PATH),
    initialSide: state.side,
    isOpen: () => Boolean(state.root && state.open),
    onOpen: () => {
      state.open = true;
      ensureRoot();
      render();
      void loadLibrary();
    },
    onClose: closePanel,
    onSideChange: (side) => {
      state.side = side;
      applyLayout();
    }
  });
}
async function loadLayoutSettings() {
  const stored = await chrome.storage.local.get([WIDTH_KEY, HEIGHT_KEY, TOP_KEY, LIBRARY_MINIMIZED_KEY]).catch(() => ({}));
  if (!lifecycleActive()) return;
  state.libraryMinimized = stored[LIBRARY_MINIMIZED_KEY] === true;
  const width = Number(stored[WIDTH_KEY]);
  const height = Number(stored[HEIGHT_KEY]);
  const top = Number(stored[TOP_KEY]);
  const minimum = panelMinimums();
  const layout = await restoreOverlayPanelBox("music", {
    side: state.side,
    minWidth: minimum.minWidth,
    minHeight: minimum.minHeight,
    defaultWidth: state.width,
    defaultHeight: state.height,
    legacy: { width, height, topOffset: top }
  });
  state.x = layout.x ?? state.x;
  state.width = layout.width;
  state.height = layout.height;
  state.topOffset = layout.topOffset;
  state.layoutReady = true;
  applyLayout();
  render();
}
async function loadTheme() {
  const stored = await chrome.storage.local.get({ [STYLE_THEME_KEY]: "system" }).catch(() => ({}));
  if (!lifecycleActive()) return;
  state.theme = normalizeTheme(stored[STYLE_THEME_KEY]);
  applyTheme();
}
async function loadMusicSettings() {
  const stored = await chrome.storage.local.get({
    [ACOUSTID_CLIENT_KEY]: "",
    [AUTO_ACCEPT_ISRC_KEY]: true,
    [VOLUME_KEY]: state.playback.volume
  }).catch(() => ({}));
  if (!lifecycleActive()) return;
  state.acoustIdClientKey = typeof stored[ACOUSTID_CLIENT_KEY] === "string" ? stored[ACOUSTID_CLIENT_KEY].trim() : "";
  state.autoAcceptHighConfidenceIsrc = stored[AUTO_ACCEPT_ISRC_KEY] !== false;
  const volume = Number(stored[VOLUME_KEY]);
  if (Number.isFinite(volume)) state.playback.volume = Math.max(0, Math.min(1, volume));
}
function observeSettings(addDisposable) {
  const storageListener = (changes, area) => {
    if (area !== "local") return;
    if (changes[STYLE_THEME_KEY]) {
      state.theme = normalizeTheme(changes[STYLE_THEME_KEY].newValue);
      applyTheme();
    }
    if (changes[ACOUSTID_CLIENT_KEY]) {
      state.acoustIdClientKey = typeof changes[ACOUSTID_CLIENT_KEY].newValue === "string" ? changes[ACOUSTID_CLIENT_KEY].newValue.trim() : "";
      render();
    }
    if (changes[AUTO_ACCEPT_ISRC_KEY]) {
      state.autoAcceptHighConfidenceIsrc = changes[AUTO_ACCEPT_ISRC_KEY].newValue !== false;
      render();
    }
    if (changes[VOLUME_KEY]) {
      const volume = Number(changes[VOLUME_KEY].newValue);
      if (Number.isFinite(volume)) {
        state.playback.volume = Math.max(0, Math.min(1, volume));
        if (audio) audio.volume = state.playback.volume;
        render();
      }
    }
    if (changes[LIBRARY_MINIMIZED_KEY]) {
      state.libraryMinimized = changes[LIBRARY_MINIMIZED_KEY].newValue === true;
      state.width = clampWidth2(state.width);
      state.height = clampHeight2(state.height);
      applyLayout();
      render();
    }
  };
  chrome.storage.onChanged.addListener(storageListener);
  addDisposable(() => chrome.storage.onChanged.removeListener(storageListener));
  addDisposable(observeOverlayPanelTheme(applyTheme));
  const resizeListener = () => {
    state.width = clampWidth2(state.width);
    state.height = clampHeight2(state.height);
    state.topOffset = clampTopOffset2(state.topOffset);
    applyLayout();
  };
  window.addEventListener("resize", resizeListener, { passive: true });
  addDisposable(() => window.removeEventListener("resize", resizeListener));
  window.addEventListener("keydown", handleKeyboardShortcut);
  addDisposable(() => window.removeEventListener("keydown", handleKeyboardShortcut));
}
function handleKeyboardShortcut(event) {
  if (!state.open || !state.root) return;
  if (!isMusicKeyboardActive()) return;
  if (isEditableTarget(event.target)) return;
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const key = event.key.toLowerCase();
  if (event.key === "ArrowDown") {
    event.preventDefault();
    moveSelectedTrack(1);
    return;
  }
  if (event.key === "ArrowUp") {
    event.preventDefault();
    moveSelectedTrack(-1);
    return;
  }
  if (event.key === "Enter") {
    event.preventDefault();
    playSelectedTrack();
    return;
  }
  if (event.key === " " || key === "k") {
    event.preventDefault();
    togglePlayback();
    return;
  }
  if (event.key === "ArrowRight" || key === "l") {
    event.preventDefault();
    seekBy(1e4);
    return;
  }
  if (event.key === "ArrowLeft" || key === "j") {
    event.preventDefault();
    seekBy(-1e4);
    return;
  }
  if (key === "n") {
    event.preventDefault();
    void playNext();
    return;
  }
  if (key === "p") {
    event.preventDefault();
    void playPrevious();
    return;
  }
  if (key === "m") {
    event.preventDefault();
    toggleMute();
    return;
  }
  if (key === "s") {
    event.preventDefault();
    toggleShuffle();
    return;
  }
  if (event.key === "+" || event.key === "=") {
    event.preventDefault();
    setVolume(state.playback.volume + 0.05);
    return;
  }
  if (event.key === "-" || event.key === "_") {
    event.preventDefault();
    setVolume(state.playback.volume - 0.05);
  }
}
function isMusicKeyboardActive() {
  if (!state.root) return false;
  if (state.root.contains(document.activeElement)) return true;
  return Date.now() - state.lastPanelInteractionAt < KEYBOARD_ACTIVE_MS;
}
function isEditableTarget(target) {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest("input, textarea, select, [contenteditable='true']"));
}
function ensureRoot() {
  const existing = document.getElementById(ROOT_ID2);
  if (existing) {
    existing.classList.add("milxdy-overlay-app-shell");
    existing.querySelector(".milxdy-music-card")?.classList.add("milxdy-overlay-app-card");
    existing.querySelector(".milxdy-music-header")?.classList.add("milxdy-overlay-app-header");
    state.root = existing;
    return;
  }
  const root = document.createElement("section");
  root.id = ROOT_ID2;
  root.className = "milxdy-overlay-app-shell";
  prepareOverlayAppRoot(root);
  root.setAttribute("aria-label", "milXdy music player");
  root.innerHTML = `
    <div class="milxdy-music-card milxdy-overlay-app-card">
      <header class="milxdy-music-header milxdy-overlay-app-header">
        <div class="milxdy-music-title">
          <span class="milxdy-music-app-icon" aria-hidden="true"><img src="${chrome.runtime.getURL(MUSIC_LOGO_PATH)}" alt=""></span>
          <span class="milxdy-music-compact-title" data-role="compact-title"></span>
          <strong>Music</strong>
          <span data-role="status">Ready</span>
        </div>
        <div class="milxdy-music-header-actions">
          <button type="button" class="milxdy-music-icon-button" data-action="rescan" title="Rescan folders" aria-label="Rescan folders">
            <svg class="milxdy-music-refresh-svg" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 7.5A8 8 0 0 0 5.8 5.2L4 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M4 3.5V7h3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M5 16.5a8 8 0 0 0 13.2 2.3L20 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M20 20.5V17h-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <button type="button" class="milxdy-music-action-icon-label" data-action="minimize-library" data-role="library-toggle" title="Compact to player controls"><span class="milxdy-music-ui-icon" data-icon="compact" aria-hidden="true"></span><span>Compact</span></button>
          <button type="button" class="milxdy-music-icon-button" data-action="close" title="Minimize" aria-label="Minimize"><span class="milxdy-music-ui-icon" data-icon="minimize" aria-hidden="true"></span></button>
        </div>
      </header>
      <nav class="milxdy-music-tabs" aria-label="Music sections">
        <button type="button" data-tab="library">Library</button>
        <button type="button" data-tab="queue">Queue</button>
        <button type="button" data-tab="playlists">Playlists</button>
        <button type="button" data-tab="radio">Radio</button>
        <button type="button" data-tab="settings">Settings</button>
      </nav>
      <div class="milxdy-music-error" data-role="error" hidden></div>
      <main class="milxdy-music-body" data-role="body"></main>
      <footer class="milxdy-music-player" data-role="player"></footer>
      <div class="milxdy-music-resize-grip milxdy-music-resize-grip-left" data-role="resize" data-resize-axis="both" data-resize-side="left" title="Drag to resize"></div>
      <div class="milxdy-music-resize-grip milxdy-music-resize-grip-right" data-role="resize" data-resize-axis="both" data-resize-side="right" title="Drag to resize"></div>
      <div class="milxdy-music-resize-edge milxdy-music-resize-edge-side" data-role="resize" data-resize-axis="x" title="Drag to resize width"></div>
      <div class="milxdy-music-resize-edge milxdy-music-resize-edge-bottom" data-role="resize" data-resize-axis="y" title="Drag to resize height"></div>
    </div>
  `;
  root.querySelector('[data-action="close"]')?.addEventListener("click", closePanel);
  root.querySelector('[data-action="rescan"]')?.addEventListener("click", () => void rescanFolders());
  root.querySelector('[data-action="minimize-library"]')?.addEventListener("click", toggleLibraryMinimized);
  root.querySelector('[data-role="player"]')?.addEventListener("click", handlePlayerClick);
  for (const handle of Array.from(root.querySelectorAll('[data-role="resize"]'))) {
    handle.addEventListener("pointerdown", startResize);
  }
  root.querySelector(".milxdy-music-header")?.addEventListener("pointerdown", startDrag);
  root.addEventListener("pointerdown", notePanelInteraction);
  root.addEventListener("focusin", notePanelInteraction);
  for (const button of Array.from(root.querySelectorAll("[data-tab]"))) {
    button.addEventListener("click", () => {
      state.tab = normalizeTab(button.dataset.tab);
      render();
    });
  }
  document.documentElement.append(root);
  state.root = root;
  applyTheme();
  applyLayout();
}
function notePanelInteraction() {
  state.lastPanelInteractionAt = Date.now();
}
function handlePlayerClick(event) {
  const button = event.target instanceof Element ? event.target.closest("[data-player-action]") : null;
  if (!button) return;
  event.preventDefault();
  notePanelInteraction();
  const action = button.dataset.playerAction;
  if (action === "shuffle") toggleShuffle();
  if (action === "previous") void playPrevious();
  if (action === "playpause" || action === "compact-playpause") togglePlayback();
  if (action === "next") void playNext();
  if (action === "repeat") cycleRepeat();
  if (action === "mute") toggleMute();
}
function toggleLibraryMinimized() {
  state.libraryMinimized = !state.libraryMinimized;
  state.width = clampWidth2(state.width);
  state.height = state.libraryMinimized ? clampHeight2(Math.min(state.height, COMPACT_DEFAULT_HEIGHT)) : clampHeight2(state.height);
  notePanelInteraction();
  void chrome.storage.local.set({ [LIBRARY_MINIMIZED_KEY]: state.libraryMinimized, [WIDTH_KEY]: state.width, [HEIGHT_KEY]: state.height });
  applyLayout();
  render();
}
function closePanel() {
  state.open = false;
  const root = state.root;
  state.root = null;
  updateDockState();
  animateOverlayAppClose(root, () => root?.remove());
}
async function loadLibrary() {
  const db = await openDb();
  const [folders, tracks, playlists, radioSessions] = await Promise.all([
    getAll(db, "folders"),
    getAll(db, "tracks"),
    getAll(db, "playlists"),
    getAll(db, "radio")
  ]);
  if (!lifecycleActive()) return;
  state.folders = folders.sort((a, b) => a.name.localeCompare(b.name));
  state.tracks = withDefaultAchievementTrack(tracks.sort(compareTracks));
  state.playlists = playlists.sort((a, b) => b.updatedAt - a.updatedAt);
  state.radioSessions = radioSessions.sort((a, b) => new Date(b.start).getTime() - new Date(a.start).getTime());
  render();
}
async function addFolder() {
  if (!lifecycleActive()) return;
  const picker = window.showDirectoryPicker;
  if (!picker || !supportsDirectoryPicker()) {
    state.error = "Local folder access is not available in this browser. Use a Chromium browser for local music folders.";
    render();
    return;
  }
  try {
    const handle = await picker.call(window);
    if (!lifecycleActive()) return;
    const folder = {
      id: crypto.randomUUID(),
      name: handle.name,
      handle,
      addedAt: Date.now(),
      lastScannedAt: null
    };
    const db = await openDb();
    if (!lifecycleActive()) return;
    await putItem(db, "folders", folder);
    if (!lifecycleActive()) return;
    state.folders.push(folder);
    render();
    await scanFolder(folder);
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return;
    state.error = folderAccessErrorMessage(error);
    render();
  }
}
async function rescanFolders() {
  if (!lifecycleActive()) return;
  if (state.scanActive) {
    state.scanCancel = true;
    state.status = "Stopping scan...";
    render();
    return;
  }
  for (const folder of state.folders) {
    if (state.scanCancel || !lifecycleActive()) break;
    await scanFolder(folder);
  }
}
async function scanFolder(folder) {
  if (state.scanActive || !lifecycleActive()) return;
  state.scanActive = true;
  state.scanCancel = false;
  state.error = "";
  let indexed = 0;
  const seenPaths = /* @__PURE__ */ new Set();
  try {
    const allowed = await requestReadPermission(folder.handle);
    if (!allowed) {
      folder.lastStatus = "permission-needed";
      folder.lastError = state.error || "Folder permission is needed before indexing can continue.";
      const db2 = await openDb();
      await putItem(db2, "folders", folder);
      state.status = `Permission needed for ${folder.name}`;
      return;
    }
    const db = await openDb();
    for await (const entry of walkDirectory(folder.handle)) {
      if (state.scanCancel || !lifecycleActive()) break;
      if (!isSupportedAudio(entry.file.name)) continue;
      seenPaths.add(entry.path);
      state.status = `Indexing ${entry.file.name}`;
      renderSoon();
      const track = await buildTrack(folder, entry);
      if (state.scanCancel || !lifecycleActive()) break;
      await putItem(db, "tracks", track);
      if (state.scanCancel || !lifecycleActive()) break;
      upsertTrack(track);
      indexed += 1;
      if (indexed % 8 === 0) render();
    }
    if (lifecycleActive()) {
      const removed = await markRemovedTracks(db, folder, seenPaths);
      await refreshDuplicateGroups(db);
      folder.lastScannedAt = Date.now();
      folder.lastStatus = "ready";
      folder.lastError = "";
      await putItem(db, "folders", folder);
      const duplicates = state.tracks.filter((track) => (track.duplicateGroupSize ?? 0) > 1).length;
      state.status = state.scanCancel ? `Scan stopped after ${indexed} tracks` : `Indexed ${indexed} tracks; ${removed} missing; ${duplicates} duplicates`;
    }
    state.scanCancel = false;
  } catch (error) {
    if (lifecycleActive()) {
      folder.lastStatus = "error";
      folder.lastError = folderAccessErrorMessage(error);
      const db = await openDb();
      await putItem(db, "folders", folder).catch(() => void 0);
      state.error = folder.lastError;
    }
  } finally {
    state.scanActive = false;
    if (lifecycleActive()) {
      render();
      void runEnrichmentQueue();
    }
  }
}
async function buildTrack(folder, entry) {
  const metadata = await readMetadata(entry.file);
  const existing = state.tracks.find((track) => track.folderId === folder.id && track.path === entry.path);
  const inferred = inferMetadataFromFilename(entry.file.name);
  const title = normalizeMetadataText(metadata.title) || inferred.title || stripExtension(entry.file.name);
  const artist = normalizeMetadataText(metadata.artist) || inferred.artist || "Unknown Artist";
  const album = normalizeMetadataText(metadata.album) || "Unknown Album";
  const isrc = normalizeIsrc(metadata.isrc);
  const now = Date.now();
  const duplicateKey = duplicateKeyFor({ title, artist, album, durationMs: metadata.durationMs, isrc });
  return {
    id: existing?.id || crypto.randomUUID(),
    source: "local",
    fileName: entry.file.name,
    title,
    artist,
    album,
    durationMs: metadata.durationMs,
    artworkDataUrl: metadata.artworkDataUrl || existing?.artworkDataUrl,
    isrc,
    isrcConfidence: isrc ? 1 : 0,
    fileHandleKey: `${folder.id}:${entry.path}`,
    folderId: folder.id,
    path: entry.path,
    addedAt: existing?.addedAt || now,
    lastIndexedAt: now,
    unavailable: false,
    duplicateKey,
    duplicateGroupSize: existing?.duplicateGroupSize,
    enrichment: isrc ? {
      status: "matched",
      attempts: existing?.enrichment.attempts || 0,
      lastAttemptAt: existing?.enrichment.lastAttemptAt || null,
      nextRetryAt: null,
      candidates: [{ isrc, confidence: 1, sources: ["embedded"], title, artist, album }]
    } : existing?.enrichment || {
      status: "pending",
      attempts: 0,
      lastAttemptAt: null,
      nextRetryAt: null,
      candidates: []
    }
  };
}
async function readMetadata(file) {
  const lower = file.name.toLowerCase();
  const tags = lower.endsWith(".mp3") ? await readId3v2(file) : lower.endsWith(".flac") ? await readFlacMetadata(file) : lower.endsWith(".m4a") || lower.endsWith(".mp4") || lower.endsWith(".alac") ? await readMp4Metadata(file) : {};
  const durationMs = await readDuration(file).catch(() => null);
  return {
    title: tags.title || "",
    artist: tags.artist || "",
    album: tags.album || "",
    isrc: tags.isrc || null,
    durationMs,
    artworkDataUrl: tags.artworkDataUrl
  };
}
async function readId3v2(file) {
  const header = new Uint8Array(await file.slice(0, 10).arrayBuffer());
  if (header[0] !== 73 || header[1] !== 68 || header[2] !== 51) return {};
  const major = header[3];
  const tagSize = syncSafe(header.subarray(6, 10));
  const bytes = new Uint8Array(await file.slice(10, 10 + tagSize).arrayBuffer());
  const out = {};
  let offset = 0;
  while (offset + 10 <= bytes.length) {
    const id = ascii(bytes.subarray(offset, offset + 4));
    if (!/^[A-Z0-9]{4}$/.test(id)) break;
    const size = major === 4 ? syncSafe(bytes.subarray(offset + 4, offset + 8)) : uint32(bytes.subarray(offset + 4, offset + 8));
    if (size <= 0 || offset + 10 + size > bytes.length) break;
    const frame = bytes.subarray(offset + 10, offset + 10 + size);
    const value = id === "APIC" ? "" : decodeTextFrame(frame);
    if (id === "TIT2") out.title = value;
    if (id === "TPE1") out.artist = value;
    if (id === "TALB") out.album = value;
    if (id === "TSRC") out.isrc = value;
    if (id === "APIC" && !out.artworkDataUrl) out.artworkDataUrl = parseApicFrame(frame);
    offset += 10 + size;
  }
  return out;
}
async function readFlacMetadata(file) {
  const header = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  if (ascii(header) !== "fLaC") return {};
  let offset = 4;
  while (offset + 4 <= file.size && offset < 2e6) {
    const blockHeader = new Uint8Array(await file.slice(offset, offset + 4).arrayBuffer());
    const isLast = Boolean(blockHeader[0] & 128);
    const type = blockHeader[0] & 127;
    const size = blockHeader[1] << 16 | blockHeader[2] << 8 | blockHeader[3];
    offset += 4;
    if (size <= 0 || offset + size > file.size) break;
    if (type === 6) {
      const block = new Uint8Array(await file.slice(offset, offset + size).arrayBuffer());
      const artworkDataUrl = parseFlacPictureBlock(block);
      if (artworkDataUrl) return { artworkDataUrl };
    }
    offset += size;
    if (isLast) break;
  }
  return {};
}
function parseFlacPictureBlock(bytes) {
  if (bytes.length < 32) return void 0;
  let offset = 4;
  const mimeLength = uint32(bytes.subarray(offset, offset + 4));
  offset += 4;
  if (mimeLength <= 0 || offset + mimeLength > bytes.length) return void 0;
  const mime = ascii(bytes.subarray(offset, offset + mimeLength)).toLowerCase();
  offset += mimeLength;
  if (offset + 4 > bytes.length) return void 0;
  const descriptionLength = uint32(bytes.subarray(offset, offset + 4));
  offset += 4 + descriptionLength;
  offset += 16;
  if (offset + 4 > bytes.length) return void 0;
  const imageLength = uint32(bytes.subarray(offset, offset + 4));
  offset += 4;
  if (imageLength <= 0 || offset + imageLength > bytes.length || imageLength > 15e5) return void 0;
  const normalizedMime = mime === "image/jpg" ? "image/jpeg" : mime;
  if (!/^image\/(jpeg|png|webp|gif)$/.test(normalizedMime)) return void 0;
  return `data:${normalizedMime};base64,${base64Bytes(bytes.subarray(offset, offset + imageLength))}`;
}
async function readMp4Metadata(file) {
  const bytes = new Uint8Array(await file.slice(0, Math.min(file.size, 4e6)).arrayBuffer());
  const covr = findMp4Atom(bytes, "covr");
  if (!covr) return {};
  const data = findMp4Atom(covr, "data");
  if (!data || data.length <= 16) return {};
  const typeCode = uint32(data.subarray(8, 12));
  const mime = typeCode === 13 ? "image/jpeg" : typeCode === 14 ? "image/png" : "image/jpeg";
  const image = data.subarray(16);
  if (!image.length || image.length > 15e5) return {};
  return { artworkDataUrl: `data:${mime};base64,${base64Bytes(image)}` };
}
function findMp4Atom(bytes, target) {
  let offset = 0;
  while (offset + 8 <= bytes.length) {
    let size = uint32(bytes.subarray(offset, offset + 4));
    const type = ascii(bytes.subarray(offset + 4, offset + 8));
    let headerSize = 8;
    if (size === 1 && offset + 16 <= bytes.length) {
      const large = Number(uint64(bytes.subarray(offset + 8, offset + 16)));
      if (!Number.isSafeInteger(large)) return null;
      size = large;
      headerSize = 16;
    }
    if (size < headerSize || offset + size > bytes.length) break;
    const body = bytes.subarray(offset + headerSize, offset + size);
    if (type === target) return body;
    const nested = ["moov", "udta", "meta", "ilst", "covr"].includes(type) ? findMp4Atom(type === "meta" ? body.subarray(4) : body, target) : null;
    if (nested) return nested;
    offset += size;
  }
  return null;
}
function uint64(bytes) {
  let value = 0n;
  for (const byte of bytes) value = value << 8n | BigInt(byte);
  return value;
}
function syncSafe(bytes) {
  return (bytes[0] & 127) << 21 | (bytes[1] & 127) << 14 | (bytes[2] & 127) << 7 | bytes[3] & 127;
}
function uint32(bytes) {
  return bytes[0] << 24 | bytes[1] << 16 | bytes[2] << 8 | bytes[3];
}
function decodeTextFrame(bytes) {
  if (!bytes.length) return "";
  const encoding = bytes[0];
  const data = bytes.subarray(1);
  const label = encoding === 1 || encoding === 2 ? "utf-16" : "utf-8";
  return new TextDecoder(label).decode(data).replace(/\0+$/g, "").trim();
}
function parseApicFrame(bytes) {
  if (bytes.length < 8) return void 0;
  let offset = 1;
  const mimeEnd = bytes.indexOf(0, offset);
  if (mimeEnd <= offset) return void 0;
  const mime = ascii(bytes.subarray(offset, mimeEnd)).toLowerCase();
  offset = mimeEnd + 1;
  offset += 1;
  const descriptionEnd = findTextTerminator(bytes, offset, bytes[0]);
  if (descriptionEnd < 0) return void 0;
  const imageStart = descriptionEnd + (bytes[0] === 1 || bytes[0] === 2 ? 2 : 1);
  if (imageStart >= bytes.length) return void 0;
  const image = bytes.subarray(imageStart);
  if (!image.length || image.length > 15e5) return void 0;
  const normalizedMime = mime === "image/jpg" ? "image/jpeg" : mime;
  if (!/^image\/(jpeg|png|webp|gif)$/.test(normalizedMime)) return void 0;
  return `data:${normalizedMime};base64,${base64Bytes(image)}`;
}
function findTextTerminator(bytes, offset, encoding) {
  if (encoding === 1 || encoding === 2) {
    for (let index = offset; index + 1 < bytes.length; index += 2) {
      if (bytes[index] === 0 && bytes[index + 1] === 0) return index;
    }
    return -1;
  }
  return bytes.indexOf(0, offset);
}
function base64Bytes(bytes) {
  let binary = "";
  const chunkSize = 32768;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}
function ascii(bytes) {
  return Array.from(bytes).map((byte) => String.fromCharCode(byte)).join("");
}
function readDuration(file) {
  return new Promise((resolve) => {
    const probe = document.createElement("audio");
    const url = URL.createObjectURL(file);
    const done = (value) => {
      URL.revokeObjectURL(url);
      probe.removeAttribute("src");
      probe.load();
      resolve(value);
    };
    probe.preload = "metadata";
    probe.addEventListener("loadedmetadata", () => done(Number.isFinite(probe.duration) ? Math.round(probe.duration * 1e3) : null), { once: true });
    probe.addEventListener("error", () => done(null), { once: true });
    probe.src = url;
  });
}
async function runEnrichmentQueue() {
  if (!lifecycleActive()) return;
  if (state.enrichActive) {
    state.enrichCancel = true;
    state.status = "Stopping ISRC enrichment...";
    render();
    return;
  }
  state.enrichActive = true;
  state.enrichCancel = false;
  try {
    const db = await openDb();
    const pending = state.tracks.filter((track) => shouldEnrich(track)).slice(0, 40);
    for (const track of pending) {
      if (state.enrichCancel || !lifecycleActive()) break;
      if (audio && !audio.paused) await sleep(450);
      if (state.enrichCancel || !lifecycleActive()) break;
      track.enrichment = await enrichTrack(track);
      if (state.enrichCancel || !lifecycleActive()) break;
      if (track.enrichment.status === "matched" && track.enrichment.candidates[0]) {
        track.isrc = track.enrichment.candidates[0].isrc;
        track.isrcConfidence = track.enrichment.candidates[0].confidence;
      }
      await putItem(db, "tracks", track);
      if (state.enrichCancel || !lifecycleActive()) break;
      upsertTrack(track);
      renderSoon();
    }
    if (state.enrichCancel) state.status = "ISRC enrichment stopped";
  } finally {
    state.enrichActive = false;
    state.enrichCancel = false;
    if (lifecycleActive()) render();
  }
}
function shouldEnrich(track) {
  if (isDefaultAchievementTrack(track)) return false;
  if (track.isrc && track.isrcConfidence >= 0.92) return false;
  if (track.enrichment.status === "matched" || track.enrichment.status === "review") return false;
  if (track.enrichment.nextRetryAt && track.enrichment.nextRetryAt > Date.now()) return false;
  return true;
}
async function enrichTrack(track) {
  const now = Date.now();
  try {
    const fingerprint = await fingerprintTrack(track);
    const candidates = [
      ...inferIsrcCandidates(track),
      ...await lookupAcoustIdCandidates(track, fingerprint.fingerprint),
      ...await lookupMusicBrainzCandidates(track)
    ].sort((left, right) => right.confidence - left.confidence);
    if (candidates.length > 0 && candidates[0].confidence >= 0.92 && state.autoAcceptHighConfidenceIsrc) {
      return {
        status: "matched",
        attempts: track.enrichment.attempts + 1,
        lastAttemptAt: now,
        nextRetryAt: null,
        fingerprintHash: fingerprint.fingerprintHash,
        acoustId: candidates[0].acoustId,
        candidates
      };
    }
    if (candidates.length > 0) {
      return {
        status: "review",
        attempts: track.enrichment.attempts + 1,
        lastAttemptAt: now,
        nextRetryAt: null,
        fingerprintHash: fingerprint.fingerprintHash,
        acoustId: candidates.find((candidate) => candidate.acoustId)?.acoustId,
        candidates
      };
    }
    return {
      status: "unresolved",
      attempts: track.enrichment.attempts + 1,
      lastAttemptAt: now,
      nextRetryAt: now + 7 * 24 * 60 * 60 * 1e3,
      fingerprintHash: fingerprint.fingerprintHash,
      candidates: []
    };
  } catch (error) {
    return {
      status: "error",
      attempts: track.enrichment.attempts + 1,
      lastAttemptAt: now,
      nextRetryAt: now + 24 * 60 * 60 * 1e3,
      fingerprintHash: track.enrichment.fingerprintHash,
      candidates: track.enrichment.candidates,
      error: errorMessage(error)
    };
  }
}
async function fingerprintTrack(track) {
  const file = await getTrackFile(track);
  if (!file) {
    const fingerprintHash2 = await metadataFingerprint(track);
    return { fingerprint: null, fingerprintHash: fingerprintHash2 };
  }
  try {
    const { ChromaprintAlgorithm: ChromaprintAlgorithm2, processAudioFile: processAudioFile2 } = await loadChromaprintModule();
    const buffer = await file.arrayBuffer();
    for await (const fingerprint of processAudioFile2(buffer, {
      maxDuration: 120,
      chunkDuration: 0,
      algorithm: ChromaprintAlgorithm2.Default,
      rawOutput: false,
      overlap: false
    })) {
      return {
        fingerprint,
        fingerprintHash: await hashText(fingerprint)
      };
    }
  } catch {
  }
  const fingerprintHash = await metadataFingerprint(track);
  return { fingerprint: null, fingerprintHash };
}
function loadChromaprintModule() {
  chromaprintModulePromise ??= init_dist().then(() => dist_exports);
  return chromaprintModulePromise;
}
async function metadataFingerprint(track) {
  const source = `${track.title}|${track.artist}|${track.album}|${track.durationMs ?? 0}|${track.fileName}`;
  return hashText(source.toLowerCase());
}
async function hashText(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).slice(0, 16).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
async function lookupAcoustIdCandidates(track, fingerprint) {
  const client = state.acoustIdClientKey.trim();
  if (!client || !fingerprint || !track.durationMs) return [];
  const response = await runtimeMessage({
    type: "music:postForm",
    url: "https://api.acoustid.org/v2/lookup",
    form: {
      client,
      duration: String(Math.max(1, Math.round(track.durationMs / 1e3))),
      fingerprint,
      meta: "recordings+recordingids+compress",
      format: "json"
    }
  });
  if (!response?.ok) return [];
  const data = response.data;
  if (data?.status !== "ok") return [];
  const out = [];
  const results = objectArray(data.results).slice(0, 4);
  for (const result of results) {
    const acoustId = typeof result.id === "string" ? result.id : void 0;
    const score = typeof result.score === "number" ? result.score : Number(result.score ?? 0);
    for (const recording of objectArray(result.recordings).slice(0, 4)) {
      const musicBrainzRecordingId = typeof recording.id === "string" ? recording.id : void 0;
      if (!musicBrainzRecordingId) continue;
      const record = await lookupMusicBrainzRecordingById(musicBrainzRecordingId);
      const sourceRecord = record || recording;
      out.push(...candidatesFromMusicBrainzRecord(sourceRecord, track, {
        source: "acoustid",
        acoustId,
        musicBrainzRecordingId,
        acoustIdScore: score
      }));
    }
  }
  return out;
}
async function lookupMusicBrainzRecordingById(id) {
  const elapsed = Date.now() - lastMusicBrainzLookupAt;
  if (elapsed < 1100) await sleep(1100 - elapsed);
  lastMusicBrainzLookupAt = Date.now();
  const url = new URL(`https://musicbrainz.org/ws/2/recording/${encodeURIComponent(id)}`);
  url.searchParams.set("inc", "isrcs+artists+releases");
  url.searchParams.set("fmt", "json");
  const response = await runtimeMessage({
    type: "music:fetchJson",
    url: url.href
  });
  if (!response?.ok || !response.data || typeof response.data !== "object" || Array.isArray(response.data)) return null;
  return response.data;
}
function inferIsrcCandidates(track) {
  const fromName = normalizeIsrc([track.fileName, track.title, track.album].join(" "));
  if (!fromName) return [];
  return [{
    isrc: fromName,
    confidence: 0.74,
    sources: ["manual"],
    title: track.title,
    artist: track.artist,
    album: track.album
  }];
}
async function lookupMusicBrainzCandidates(track) {
  if (!track.title || track.title === "Unknown Title") return [];
  const elapsed = Date.now() - lastMusicBrainzLookupAt;
  if (elapsed < 1100) await sleep(1100 - elapsed);
  lastMusicBrainzLookupAt = Date.now();
  const query = [
    `recording:${quoteLucene(track.title)}`,
    track.artist && track.artist !== "Unknown Artist" ? `artist:${quoteLucene(track.artist)}` : "",
    track.album && track.album !== "Unknown Album" ? `release:${quoteLucene(track.album)}` : ""
  ].filter(Boolean).join(" AND ");
  const url = new URL("https://musicbrainz.org/ws/2/recording");
  url.searchParams.set("query", query);
  url.searchParams.set("fmt", "json");
  url.searchParams.set("limit", "8");
  const response = await runtimeMessage({
    type: "music:fetchJson",
    url: url.href
  });
  if (!response?.ok) return [];
  const records = objectArray(response.data?.recordings);
  return records.flatMap((record) => candidatesFromMusicBrainzRecord(record, track));
}
function candidatesFromMusicBrainzRecord(record, track, evidence) {
  const isrcs = stringArray(record.isrcs ?? record["isrc-list"]);
  if (!isrcs.length) return [];
  const title = typeof record.title === "string" ? record.title : "";
  const score = typeof record.score === "number" ? record.score : Number(record.score ?? 0);
  const length = typeof record.length === "number" ? record.length : Number(record.length ?? 0);
  const durationDeltaMs = Number.isFinite(length) && track.durationMs ? Math.abs(length - track.durationMs) : void 0;
  const titleMatch = looseEqual(title, track.title);
  const durationScore = durationDeltaMs === void 0 ? 0.04 : durationDeltaMs < 2500 ? 0.12 : durationDeltaMs < 8e3 ? 0.06 : 0;
  const metadataBase = Math.min(0.88, Math.max(0.58, score / 100));
  const acoustIdBase = evidence?.source === "acoustid" ? Math.min(0.95, Math.max(0.82, evidence.acoustIdScore ?? 0)) : metadataBase;
  const confidence = Math.min(
    evidence?.source === "acoustid" ? 0.98 : 0.94,
    acoustIdBase + (titleMatch ? 0.04 : 0) + durationScore
  );
  const sources = evidence?.source === "acoustid" ? ["acoustid", "musicbrainz"] : ["musicbrainz"];
  return isrcs.map(normalizeIsrc).filter((isrc) => Boolean(isrc)).map((isrc) => ({
    isrc,
    confidence,
    sources,
    musicBrainzRecordingId: evidence?.musicBrainzRecordingId || (typeof record.id === "string" ? record.id : void 0),
    acoustId: evidence?.acoustId,
    title: title || track.title,
    artist: track.artist,
    album: track.album,
    durationDeltaMs
  }));
}
function quoteLucene(value) {
  return `"${value.replace(/["\\]/g, " ").replace(/\s+/g, " ").trim()}"`;
}
function looseEqual(left, right) {
  return normalizeLoose(left) === normalizeLoose(right);
}
function normalizeLoose(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}
function objectArray(value) {
  return Array.isArray(value) ? value.filter((entry) => Boolean(entry && typeof entry === "object" && !Array.isArray(entry))) : [];
}
function stringArray(value) {
  return Array.isArray(value) ? value.filter((entry) => typeof entry === "string") : [];
}
function runtimeMessage(message) {
  return new Promise((resolve) => {
    try {
      chrome.runtime.sendMessage(message, (response) => {
        if (chrome.runtime.lastError) resolve(null);
        else resolve(response);
      });
    } catch {
      resolve(null);
    }
  });
}
async function playTrack(trackId, queueIds) {
  const track = state.tracks.find((candidate) => candidate.id === trackId);
  if (!track) return;
  state.selectedTrackId = trackId;
  state.error = "";
  state.status = `Loading ${track.title}`;
  render();
  const source = await resolveTrackAudioSource(track);
  if (!source) return;
  if (!audio) setupAudio();
  if (!audio) return;
  if (audioUrl) URL.revokeObjectURL(audioUrl);
  audioUrl = source.revoke ? source.url : null;
  audio.src = source.url;
  audio.volume = state.playback.volume;
  const ids = queueIds ?? (state.playback.queueTrackIds.length ? state.playback.queueTrackIds : filteredTracks().map((entry) => entry.id));
  state.playback.queueTrackIds = ids.includes(trackId) ? ids : [trackId, ...ids];
  state.playback.currentIndex = Math.max(0, state.playback.queueTrackIds.indexOf(trackId));
  state.currentTrackId = trackId;
  await audio.play().catch((error) => {
    state.error = errorMessage(error);
  });
  state.playback.playing = !audio.paused;
  state.status = state.playback.playing ? `Playing ${track.title}` : "Playback blocked";
  render();
}
async function resolveTrackAudioSource(track) {
  if (track.source === "bundled") {
    return { url: chrome.runtime.getURL(track.path), revoke: false };
  }
  const folder = state.folders.find((candidate) => candidate.id === track.folderId);
  const allowed = folder ? await requestReadPermission(folder.handle) : false;
  if (!allowed) {
    state.error = "Folder access was not granted. Click the track again and approve the browser permission prompt, or remove and re-add the folder.";
    state.status = "Track unavailable";
    render();
    return null;
  }
  const file = await getTrackFile(track, folder);
  if (!file) {
    track.unavailable = true;
    upsertTrack(track);
    state.error ||= `Could not open ${track.fileName} from ${folder?.name || "the selected folder"}.`;
    state.status = "Track unavailable";
    render();
    return null;
  }
  return { url: URL.createObjectURL(file), revoke: true };
}
function setupAudio() {
  audio = new Audio();
  const currentAudio = audio;
  const onTimeUpdate = () => {
    if (!audio) return;
    state.playback.currentTimeMs = Math.round(audio.currentTime * 1e3);
    updatePlayerOnly();
  };
  const onLoadedMetadata = () => {
    if (!audio || !state.currentTrackId || !Number.isFinite(audio.duration)) return;
    const track = state.tracks.find((candidate) => candidate.id === state.currentTrackId);
    if (!track) return;
    track.durationMs = Math.round(audio.duration * 1e3);
    upsertTrack(track);
    renderPlayer();
  };
  const onEnded = () => void playNext();
  const onPlay = () => {
    state.playback.playing = true;
    render();
  };
  const onPause = () => {
    state.playback.playing = false;
    render();
  };
  currentAudio.addEventListener("timeupdate", onTimeUpdate);
  currentAudio.addEventListener("loadedmetadata", onLoadedMetadata);
  currentAudio.addEventListener("ended", onEnded);
  currentAudio.addEventListener("play", onPlay);
  currentAudio.addEventListener("pause", onPause);
  addRuntimeDisposable(() => {
    currentAudio.removeEventListener("timeupdate", onTimeUpdate);
    currentAudio.removeEventListener("loadedmetadata", onLoadedMetadata);
    currentAudio.removeEventListener("ended", onEnded);
    currentAudio.removeEventListener("play", onPlay);
    currentAudio.removeEventListener("pause", onPause);
  });
}
async function getTrackFile(track, folder) {
  folder ??= state.folders.find((candidate) => candidate.id === track.folderId);
  if (!folder) return null;
  try {
    let current = folder.handle;
    let parts = track.path.split("/").filter(Boolean);
    if (parts[0] === folder.name) parts = parts.slice(1);
    if (!parts.length) return null;
    for (const part of parts.slice(0, -1)) {
      current = await current.getDirectoryHandle(part);
    }
    const handle = await current.getFileHandle(parts[parts.length - 1]);
    return handle.getFile();
  } catch (error) {
    state.error = `Could not open ${track.path}: ${errorMessage(error)}`;
    return null;
  }
}
async function requestReadPermission(handle) {
  const permissionHandle = handle;
  if (!permissionHandle.requestPermission) return true;
  try {
    const requested = await permissionHandle.requestPermission({ mode: "read" });
    return requested === "granted";
  } catch (error) {
    state.error = errorMessage(error);
    return false;
  }
}
async function playNext() {
  if (!state.playback.queueTrackIds.length) return;
  if (state.playback.repeatMode === "one" && state.currentTrackId) {
    await playTrack(state.currentTrackId);
    return;
  }
  let next = state.playback.shuffle && state.playback.queueTrackIds.length > 1 ? randomQueueIndexExcept(state.playback.currentIndex, state.playback.queueTrackIds.length) : state.playback.currentIndex + 1;
  if (next >= state.playback.queueTrackIds.length) {
    if (state.playback.repeatMode !== "all") {
      state.playback.playing = false;
      render();
      return;
    }
    next = 0;
  }
  await playTrack(state.playback.queueTrackIds[next]);
}
async function playPrevious() {
  if (!state.playback.queueTrackIds.length) return;
  const prev = Math.max(0, state.playback.currentIndex - 1);
  await playTrack(state.playback.queueTrackIds[prev]);
}
function randomQueueIndexExcept(current, length) {
  if (length <= 1) return 0;
  let next = Math.floor(Math.random() * length);
  if (next === current) next = (next + 1) % length;
  return next;
}
function togglePlayback() {
  const selected = selectedVisibleTrack();
  if (!audio && selected) {
    void playTrack(selected.id, filteredTracks().map((track) => track.id));
    return;
  }
  if (!audio) return;
  if (audio.paused) {
    void audio.play().catch((error) => {
      state.error = errorMessage(error);
      render();
    });
  } else audio.pause();
}
function seekBy(deltaMs) {
  if (!audio) return;
  const durationMs = Number.isFinite(audio.duration) ? audio.duration * 1e3 : null;
  const nextMs = Math.max(0, Math.min(durationMs ?? Number.MAX_SAFE_INTEGER, audio.currentTime * 1e3 + deltaMs));
  audio.currentTime = nextMs / 1e3;
  state.playback.currentTimeMs = Math.round(nextMs);
  renderPlayer();
}
function setVolume(value) {
  state.playback.volume = Math.max(0, Math.min(1, value));
  if (state.playback.volume > 0.01) lastAudibleVolume = state.playback.volume;
  if (audio) audio.volume = state.playback.volume;
  void chrome.storage.local.set({ [VOLUME_KEY]: state.playback.volume });
  renderPlayer();
}
function toggleMute() {
  if (state.playback.volume > 0.01) {
    lastAudibleVolume = state.playback.volume;
    setVolume(0);
    return;
  }
  setVolume(lastAudibleVolume > 0.01 ? lastAudibleVolume : 0.78);
}
function toggleShuffle() {
  state.playback.shuffle = !state.playback.shuffle;
  render();
}
function queueTrack(trackId) {
  const track = state.tracks.find((candidate) => candidate.id === trackId);
  if (!track) return;
  state.playback.queueTrackIds = [
    ...state.playback.queueTrackIds.filter((id) => id !== trackId),
    trackId
  ];
  if (state.playback.currentIndex < 0 && state.currentTrackId) {
    state.playback.currentIndex = state.playback.queueTrackIds.indexOf(state.currentTrackId);
  }
  state.status = `Queued ${track.title}`;
  render();
}
function shuffleQueue() {
  const currentId = state.currentTrackId;
  const ids = [...state.playback.queueTrackIds];
  if (ids.length <= 1) return;
  for (let index = ids.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [ids[index], ids[swapIndex]] = [ids[swapIndex], ids[index]];
  }
  if (currentId && ids.includes(currentId)) {
    const withoutCurrent = ids.filter((id) => id !== currentId);
    state.playback.queueTrackIds = [currentId, ...withoutCurrent];
    state.playback.currentIndex = 0;
  } else {
    state.playback.queueTrackIds = ids;
    state.playback.currentIndex = Math.min(Math.max(0, state.playback.currentIndex), ids.length - 1);
  }
  state.status = "Queue shuffled";
  render();
}
function moveQueueTrack(index, delta) {
  const next = index + delta;
  if (next < 0 || next >= state.playback.queueTrackIds.length) return;
  const [id] = state.playback.queueTrackIds.splice(index, 1);
  state.playback.queueTrackIds.splice(next, 0, id);
  if (state.currentTrackId) {
    state.playback.currentIndex = state.playback.queueTrackIds.indexOf(state.currentTrackId);
  }
  state.status = "Queue reordered";
  render();
}
function cycleRepeat() {
  state.playback.repeatMode = state.playback.repeatMode === "off" ? "all" : state.playback.repeatMode === "all" ? "one" : "off";
  render();
}
async function createPlaylistFromSelection(trackIds) {
  const name = window.prompt("Playlist name", "milXdy playlist")?.trim();
  if (!name) return;
  const now = Date.now();
  const playlist = {
    id: crypto.randomUUID(),
    name,
    description: "",
    trackRefs: trackIds.map((id) => {
      const track = state.tracks.find((candidate) => candidate.id === id);
      return {
        localTrackId: id,
        isrc: track?.isrc ?? void 0,
        title: track?.title,
        artist: track?.artist,
        album: track?.album,
        durationMs: track?.durationMs
      };
    }),
    createdAt: now,
    updatedAt: now
  };
  const db = await openDb();
  await putItem(db, "playlists", playlist);
  state.playlists.unshift(playlist);
  state.selectedPlaylistId = playlist.id;
  state.tab = "playlists";
  render();
}
async function importPlaylistPayload(payloadText) {
  const payload = parsePlaylistPayload(payloadText);
  if (!payload) {
    state.error = "Playlist payload not recognized.";
    render();
    return;
  }
  const matchedCount = payload.tracks.filter((track) => Boolean(matchImportedTrack(track))).length;
  const unresolvedCount = payload.tracks.length - matchedCount;
  const duplicateCount = payload.tracks.filter((track) => matchingTrackCandidates(track).length > 1).length;
  if (!window.confirm([
    `Import "${payload.name || "Imported playlist"}"?`,
    `${matchedCount} matched locally`,
    `${unresolvedCount} unresolved`,
    `${duplicateCount} duplicate local candidates`
  ].join("\n"))) return;
  const now = Date.now();
  const playlist = {
    id: crypto.randomUUID(),
    name: payload.name || "Imported playlist",
    description: "Imported into milXdy Music",
    trackRefs: payload.tracks.map((track) => {
      const match = matchImportedTrack(track);
      return {
        localTrackId: match?.id,
        isrc: track.isrc,
        title: track.title,
        artist: track.artist,
        album: track.album,
        durationMs: track.durationMs
      };
    }),
    createdAt: now,
    updatedAt: now
  };
  const db = await openDb();
  await putItem(db, "playlists", playlist);
  state.playlists.unshift(playlist);
  state.selectedPlaylistId = playlist.id;
  if (payload.kind === "radio" && payload.start) {
    const session = {
      id: crypto.randomUUID(),
      name: playlist.name,
      playlist,
      start: payload.start,
      createdAt: now
    };
    await putItem(db, "radio", session);
    state.radioSessions.unshift(session);
    state.activeRadioSessionId = session.id;
    state.tab = "radio";
    state.status = `Imported radio ${playlist.name}`;
    render();
    return;
  }
  state.status = `Imported ${playlist.name}`;
  state.tab = "playlists";
  render();
}
function playlistPayload(playlist, radioStart) {
  return {
    v: 1,
    app: "milxdy",
    kind: radioStart ? "radio" : "playlist",
    url: "https://github.com/bonklek/milXdy",
    name: playlist.name,
    start: radioStart,
    tracks: playlist.trackRefs.map((ref) => ({
      isrc: ref.isrc || void 0,
      title: ref.title,
      artist: ref.artist,
      album: ref.album,
      durationMs: ref.durationMs ?? void 0
    }))
  };
}
async function exportPlaylistQr(playlist, radioStart) {
  const payload = JSON.stringify(playlistPayload(playlist, radioStart));
  state.lastQrDataUrl = await import_qrcode.default.toDataURL(payload, {
    errorCorrectionLevel: "M",
    margin: 2,
    color: {
      dark: "#263016",
      light: "#f4ffee"
    },
    width: 320
  });
  state.status = "QR ready";
  render();
}
async function scanQrFile(file) {
  const image = await loadBitmap(file);
  await scanQrImage(image);
}
async function scanVisiblePageImages() {
  const images = Array.from(document.images).filter((image) => {
    const rect = image.getBoundingClientRect();
    return rect.width >= 80 && rect.height >= 80 && rect.bottom >= 0 && rect.right >= 0 && rect.top <= window.innerHeight && rect.left <= window.innerWidth;
  }).map((image) => image.currentSrc || image.src).filter((src) => /^https:\/\/(pbs\.twimg\.com|boards\.miladychan\.org)\//i.test(src)).slice(0, 20);
  for (const src of images) {
    const response = await runtimeMessage({
      type: "music:fetchImageDataUrl",
      url: src
    });
    if (!response?.ok || !response.dataUrl) continue;
    const image = await loadImage(response.dataUrl).catch(() => null);
    if (!image) continue;
    const data = decodeQrImage(image);
    if (data) {
      await importPlaylistPayload(data);
      return;
    }
  }
  state.error = "No visible playlist QR found.";
  render();
}
async function scanQrImage(image) {
  const result = decodeQrImage(image);
  if (!result) {
    state.error = "No playlist QR found.";
    render();
    return;
  }
  await importPlaylistPayload(result);
}
function decodeQrImage(image) {
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.drawImage(image, 0, 0);
  const data = context.getImageData(0, 0, canvas.width, canvas.height);
  const result = (0, import_jsqr.default)(data.data, canvas.width, canvas.height);
  return result?.data || null;
}
function loadBitmap(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Image load failed"));
    };
    image.src = url;
  });
}
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Image load failed"));
    image.src = src;
  });
}
async function createRadioSession(playlist) {
  const defaultStart = new Date(Date.now() + 10 * 60 * 1e3).toISOString().slice(0, 16);
  const input = window.prompt("Radio start time (local, YYYY-MM-DDTHH:mm)", defaultStart)?.trim();
  if (!input) return;
  const start = new Date(input).toISOString();
  const session = {
    id: crypto.randomUUID(),
    name: playlist.name,
    playlist,
    start,
    createdAt: Date.now()
  };
  const db = await openDb();
  await putItem(db, "radio", session);
  state.radioSessions.unshift(session);
  state.activeRadioSessionId = session.id;
  await exportPlaylistQr(playlist, start);
  state.tab = "radio";
  render();
}
function currentRadioPosition(session) {
  const start = new Date(session.start).getTime();
  const elapsed = Date.now() - start;
  if (elapsed < 0) return { label: `Starts in ${formatDuration(-elapsed)}`, track: null, offsetMs: 0 };
  const tracks = session.playlist.trackRefs.map((ref) => resolveTrackRef(ref)).filter((track) => Boolean(track?.durationMs));
  const total = tracks.reduce((sum, track) => sum + (track.durationMs ?? 0), 0);
  if (!tracks.length || total <= 0) return { label: "No matched timed tracks", track: null, offsetMs: 0 };
  let cursor = elapsed % total;
  for (const track of tracks) {
    const duration = track.durationMs ?? 0;
    if (cursor <= duration) return { label: `${track.title} +${formatDuration(cursor)}`, track, offsetMs: cursor };
    cursor -= duration;
  }
  return { label: "Ready", track: tracks[0], offsetMs: 0 };
}
async function joinRadio(session) {
  const position = currentRadioPosition(session);
  if (!position.track) return;
  state.activeRadioSessionId = session.id;
  await playTrack(position.track.id, resolvePlaylistTrackIds(session.playlist));
  if (audio) {
    audio.currentTime = position.offsetMs / 1e3;
    state.playback.currentTimeMs = position.offsetMs;
  }
  state.status = `Joined ${session.name} at ${position.label}`;
  render();
}
function render() {
  const root = state.root;
  updateDockState();
  if (!root) return;
  root.dataset.side = state.side;
  root.dataset.minimized = String(state.libraryMinimized);
  root.dataset.playerSize = compactPlayerSize();
  const status = root.querySelector('[data-role="status"]');
  const compactTitle = root.querySelector('[data-role="compact-title"]');
  const error = root.querySelector('[data-role="error"]');
  const body = root.querySelector('[data-role="body"]');
  const libraryToggle = root.querySelector('[data-role="library-toggle"]');
  if (!status || !error || !body) return;
  const currentTrack = state.tracks.find((candidate) => candidate.id === state.currentTrackId);
  status.textContent = state.status;
  if (compactTitle) {
    compactTitle.textContent = currentTrack?.title || "Music";
    compactTitle.title = currentTrack?.title || "Music";
  }
  error.hidden = !state.error;
  error.textContent = state.error;
  if (libraryToggle) {
    libraryToggle.title = state.libraryMinimized ? "Expand library view" : "Compact to player controls";
    libraryToggle.setAttribute("aria-label", libraryToggle.title);
    libraryToggle.dataset.active = String(state.libraryMinimized);
    const icon = state.libraryMinimized ? "expand" : "compact";
    const label = state.libraryMinimized ? "Expand" : "Compact";
    libraryToggle.replaceChildren(uiIcon(icon));
    if (!state.libraryMinimized) {
      const labelNode = document.createElement("span");
      labelNode.textContent = label;
      libraryToggle.append(labelNode);
    }
  }
  for (const button of Array.from(root.querySelectorAll("[data-tab]"))) {
    button.dataset.active = String(button.dataset.tab === state.tab);
  }
  body.textContent = "";
  rowPlayButtonsByTrackId.clear();
  if (!state.libraryMinimized) {
    if (state.tab === "library") renderLibrary(body);
    if (state.tab === "queue") renderQueue(body);
    if (state.tab === "playlists") renderPlaylists(body);
    if (state.tab === "radio") renderRadio(body);
    if (state.tab === "settings") renderSettings(body);
  }
  renderPlayer();
}
function renderSoon() {
  if (renderQueued) return;
  renderQueued = true;
  window.setTimeout(() => {
    renderQueued = false;
    render();
  }, 80);
}
function renderLibrary(body) {
  const toolbar = document.createElement("div");
  toolbar.className = "milxdy-music-toolbar";
  const search = document.createElement("input");
  search.type = "search";
  search.placeholder = "Search library";
  search.value = state.search;
  search.addEventListener("input", () => {
    state.search = search.value;
    render();
  });
  const sort = document.createElement("select");
  sort.title = "Sort library";
  for (const [value, label] of [
    ["artist", "Artist"],
    ["title", "Title"],
    ["album", "Album"],
    ["added", "Added"]
  ]) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    option.selected = state.sortKey === value;
    sort.append(option);
  }
  sort.addEventListener("change", () => {
    state.sortKey = normalizeSortKey(sort.value);
    render();
  });
  const filterGroup = document.createElement("div");
  filterGroup.className = "milxdy-music-toolbar-group milxdy-music-toolbar-filter";
  const actionGroup = document.createElement("div");
  actionGroup.className = "milxdy-music-toolbar-group milxdy-music-toolbar-actions";
  const add = actionButton("Add folder", () => void addFolder());
  add.title = "Add folder";
  add.setAttribute("aria-label", "Add folder");
  const enrich = actionButton(state.enrichActive ? "Stop" : "ISRC", () => void runEnrichmentQueue(), state.enrichActive ? "stop" : "tag");
  enrich.title = state.enrichActive ? "Stop enrichment" : "Enrich ISRC";
  enrich.setAttribute("aria-label", enrich.title);
  filterGroup.append(search, sort);
  actionGroup.append(add, enrich);
  toolbar.append(filterGroup, actionGroup);
  body.append(toolbar);
  if (!supportsDirectoryPicker()) {
    body.append(emptyState("Local folder indexing is limited in this browser. Chromium supports persistent music folders; playlists, QR import, radio metadata, and settings remain available."));
  }
  if (!state.folders.length && !filteredTracks().length) {
    body.append(libraryEmptyState());
    return;
  }
  const list = document.createElement("div");
  list.className = "milxdy-music-track-list";
  const tracks = filteredTracks();
  if (!state.selectedTrackId || !tracks.some((track) => track.id === state.selectedTrackId)) {
    state.selectedTrackId = tracks[0]?.id || null;
  }
  for (const track of tracks.slice(0, 500)) {
    list.append(trackRow(track));
  }
  body.append(list.children.length ? list : emptyState("No matching tracks."));
}
function trackRow(track) {
  const row = document.createElement("div");
  row.className = "milxdy-music-track milxdy-music-library-track";
  row.dataset.active = String(state.currentTrackId === track.id);
  row.dataset.selected = String(state.selectedTrackId === track.id);
  row.dataset.unavailable = String(track.unavailable === true);
  row.dataset.demo = String(isDefaultAchievementTrack(track));
  row.dataset.duplicate = String((track.duplicateGroupSize ?? 0) > 1);
  row.dataset.trackId = track.id;
  const visibleQueue = () => filteredTracks().map((entry) => entry.id);
  const main = document.createElement("button");
  main.type = "button";
  main.title = "Play track";
  main.addEventListener("click", () => {
    state.selectedTrackId = track.id;
    notePanelInteraction();
    void playTrack(track.id, visibleQueue());
  });
  const title = document.createElement("strong");
  title.textContent = track.title;
  const meta = document.createElement("span");
  meta.textContent = `${track.artist} \xB7 ${track.album}`;
  main.append(title, meta);
  const right = document.createElement("span");
  right.className = "milxdy-music-track-side";
  right.textContent = [
    isDefaultAchievementTrack(track) ? "Default" : track.isrc ? "ISRC" : track.enrichment.status,
    (track.duplicateGroupSize ?? 0) > 1 ? `dup x${track.duplicateGroupSize}` : "",
    formatDuration(track.durationMs)
  ].filter(Boolean).join(" - ");
  const actions = document.createElement("div");
  actions.className = "milxdy-music-track-actions";
  const isCurrentTrack = state.currentTrackId === track.id;
  const isPlayingTrack = isCurrentTrack && state.playback.playing;
  const playControl = transportButton(isPlayingTrack ? "pause" : "play", isPlayingTrack ? "Pause track" : "Play track", () => {
    state.selectedTrackId = track.id;
    notePanelInteraction();
    if (isCurrentTrack) togglePlayback();
    else void playTrack(track.id, visibleQueue());
  });
  playControl.dataset.rowPlayTrackId = track.id;
  registerRowPlayButton(playControl, track.id);
  actions.append(playControl);
  actions.append(transportButton("queue-add", "Add to queue", () => queueTrack(track.id)));
  if (!isDefaultAchievementTrack(track) && track.enrichment.status === "review" && track.enrichment.candidates.length) {
    actions.append(iconButton("?", "Review ISRC candidates", () => void reviewTrackCandidates(track)));
  }
  if (!isDefaultAchievementTrack(track)) {
    actions.append(iconButton("I", "Edit ISRC", () => void editTrackIsrc(track)));
  }
  row.append(trackThumbnail(track), main, right, actions);
  return row;
}
function trackThumbnail(track) {
  const thumb = document.createElement("div");
  thumb.className = "milxdy-music-track-thumb";
  thumb.setAttribute("aria-hidden", "true");
  if (track.artworkDataUrl) {
    const image = document.createElement("img");
    image.src = track.artworkDataUrl;
    image.alt = "";
    thumb.append(image);
    return thumb;
  }
  thumb.textContent = "\u266A";
  return thumb;
}
async function editTrackIsrc(track) {
  const current = track.isrc || "";
  const input = window.prompt("ISRC (blank clears)", current);
  if (input === null) return;
  const isrc = normalizeIsrc(input);
  if (input.trim() && !isrc) {
    state.error = "That ISRC was not recognized.";
    render();
    return;
  }
  track.isrc = isrc;
  track.isrcConfidence = isrc ? 1 : 0;
  track.enrichment = isrc ? {
    status: "matched",
    attempts: track.enrichment.attempts,
    lastAttemptAt: Date.now(),
    nextRetryAt: null,
    fingerprintHash: track.enrichment.fingerprintHash,
    acoustId: track.enrichment.acoustId,
    candidates: [{
      isrc,
      confidence: 1,
      sources: ["manual"],
      title: track.title,
      artist: track.artist,
      album: track.album
    }]
  } : {
    ...track.enrichment,
    status: "pending",
    nextRetryAt: null,
    candidates: []
  };
  await saveTrack(track);
  state.status = isrc ? "ISRC saved" : "ISRC cleared";
  render();
}
async function reviewTrackCandidates(track) {
  const candidates = track.enrichment.candidates.slice(0, 6);
  const lines = candidates.map((candidate, index) => {
    const sources = candidate.sources.join("+");
    return `${index + 1}. ${candidate.isrc} ${Math.round(candidate.confidence * 100)}% ${sources}`;
  });
  const input = window.prompt([
    "Choose ISRC candidate number.",
    "Use m to edit manually, r to retry lookup, x to reject all.",
    ...lines
  ].join("\n"));
  if (!input) return;
  const value = input.trim().toLowerCase();
  if (value === "m") {
    await editTrackIsrc(track);
    return;
  }
  if (value === "r") {
    track.enrichment.status = "pending";
    track.enrichment.nextRetryAt = null;
    await saveTrack(track);
    await runEnrichmentQueue();
    return;
  }
  if (value === "x") {
    track.enrichment = {
      ...track.enrichment,
      status: "unresolved",
      nextRetryAt: Date.now() + 7 * 24 * 60 * 60 * 1e3,
      candidates: []
    };
    await saveTrack(track);
    render();
    return;
  }
  const selected = candidates[Number(value) - 1];
  if (!selected) return;
  track.isrc = selected.isrc;
  track.isrcConfidence = selected.confidence;
  track.enrichment = {
    ...track.enrichment,
    status: "matched",
    lastAttemptAt: Date.now(),
    nextRetryAt: null,
    candidates
  };
  await saveTrack(track);
  state.status = "ISRC candidate accepted";
  render();
}
function renderQueue(body) {
  const toolbar = document.createElement("div");
  toolbar.className = "milxdy-music-toolbar milxdy-music-toolbar-compact";
  toolbar.append(
    actionButton("Play queue", () => {
      const ids2 = state.playback.queueTrackIds;
      if (ids2[0]) void playTrack(ids2[Math.max(0, state.playback.currentIndex)], ids2);
    }),
    actionButton("Shuffle queue", shuffleQueue),
    actionButton("Clear queue", () => {
      state.playback.queueTrackIds = [];
      state.playback.currentIndex = -1;
      render();
    })
  );
  body.append(toolbar);
  const list = document.createElement("div");
  list.className = "milxdy-music-track-list";
  const ids = state.playback.queueTrackIds;
  for (const [index, id] of ids.entries()) {
    const track = state.tracks.find((candidate) => candidate.id === id);
    if (!track) continue;
    const row = document.createElement("div");
    row.className = "milxdy-music-track";
    row.dataset.active = String(index === state.playback.currentIndex);
    const main = document.createElement("button");
    main.type = "button";
    main.addEventListener("click", () => void playTrack(track.id, ids));
    const title = document.createElement("strong");
    title.textContent = track.title;
    const meta = document.createElement("span");
    meta.textContent = `${index + 1} \xB7 ${track.artist} \xB7 ${formatDuration(track.durationMs)}`;
    main.append(title, meta);
    const right = document.createElement("span");
    right.className = "milxdy-music-track-side";
    right.textContent = index === state.playback.currentIndex ? "Now" : index > state.playback.currentIndex ? "Next" : "Played";
    const actions = document.createElement("div");
    actions.className = "milxdy-music-track-actions";
    actions.append(
      iconButton("Up", "Move earlier", () => moveQueueTrack(index, -1)),
      iconButton("Dn", "Move later", () => moveQueueTrack(index, 1)),
      transportButton("remove", "Remove from queue", () => {
        state.playback.queueTrackIds.splice(index, 1);
        if (state.playback.currentIndex >= state.playback.queueTrackIds.length) {
          state.playback.currentIndex = state.playback.queueTrackIds.length - 1;
        }
        render();
      })
    );
    row.append(main, right, actions);
    list.append(row);
  }
  body.append(list.children.length ? list : emptyState("Queue is empty."));
}
function renderPlaylists(body) {
  const toolbar = document.createElement("div");
  toolbar.className = "milxdy-music-toolbar";
  toolbar.append(
    actionButton("New from visible", () => void createPlaylistFromSelection(filteredTracks().map((track) => track.id))),
    actionButton("Scan page QR", () => void scanVisiblePageImages()),
    fileButton("Import JSON/QR", ".json,image/*", async (file) => {
      if (file.type.startsWith("image/")) await scanQrFile(file);
      else await importPlaylistPayload(await file.text());
    })
  );
  body.append(toolbar);
  const list = document.createElement("div");
  list.className = "milxdy-music-playlist-list";
  for (const playlist of state.playlists) list.append(playlistCard(playlist));
  body.append(list.children.length ? list : emptyState("No playlists yet."));
  const selected = state.playlists.find((playlist) => playlist.id === state.selectedPlaylistId);
  if (selected) body.append(playlistEditor(selected));
  if (state.lastQrDataUrl) body.append(qrPreview());
}
function playlistCard(playlist) {
  const card = document.createElement("article");
  card.className = "milxdy-music-playlist";
  const matched = playlist.trackRefs.filter((ref) => Boolean(resolveTrackRef(ref))).length;
  const title = document.createElement("strong");
  title.textContent = playlist.name;
  const meta = document.createElement("span");
  meta.textContent = `${playlist.trackRefs.length} tracks \xB7 ${matched} matched`;
  const actions = document.createElement("div");
  actions.append(iconButton("E", "Edit playlist", () => {
    state.selectedPlaylistId = playlist.id;
    render();
  }));
  actions.append(
    iconButton("\u25B6", "Play playlist", () => void playPlaylist(playlist)),
    iconButton("\u25A3", "Export QR", () => void exportPlaylistQr(playlist)),
    iconButton("\u23F1", "Start radio", () => void createRadioSession(playlist)),
    iconButton("\u21E9", "Download JSON", () => downloadText(`${slug(playlist.name)}.json`, JSON.stringify(playlistPayload(playlist), null, 2)))
  );
  card.append(title, meta, actions);
  return card;
}
function playlistEditor(playlist) {
  const wrap = document.createElement("section");
  wrap.className = "milxdy-music-editor";
  const header = document.createElement("div");
  header.className = "milxdy-music-editor-header";
  const title = document.createElement("strong");
  title.textContent = playlist.name;
  header.append(
    title,
    actionButton("Add visible", () => void addTracksToPlaylist(playlist, filteredTracks().map((track) => track.id))),
    actionButton("Rename", () => void renamePlaylist(playlist)),
    actionButton("Done", () => {
      state.selectedPlaylistId = null;
      render();
    })
  );
  wrap.append(header);
  const list = document.createElement("div");
  list.className = "milxdy-music-track-list";
  playlist.trackRefs.forEach((ref, index) => {
    const local = resolveTrackRef(ref);
    const row = document.createElement("div");
    row.className = "milxdy-music-track";
    row.dataset.unresolved = String(!local);
    const main = document.createElement("button");
    main.type = "button";
    main.addEventListener("click", () => {
      if (local) void playTrack(local.id, resolvePlaylistTrackIds(playlist));
    });
    const rowTitle = document.createElement("strong");
    rowTitle.textContent = ref.title || local?.title || "Unresolved track";
    const meta = document.createElement("span");
    meta.textContent = local ? `${local.artist} - ${ref.isrc || "metadata match"}` : `${ref.artist || "Unknown Artist"} - unresolved${ref.isrc ? ` - ${ref.isrc}` : ""}`;
    main.append(rowTitle, meta);
    const actions = document.createElement("div");
    actions.className = "milxdy-music-track-actions";
    actions.append(
      iconButton("Up", "Move up", () => void movePlaylistTrack(playlist, index, -1)),
      iconButton("Dn", "Move down", () => void movePlaylistTrack(playlist, index, 1)),
      iconButton("Match", "Try matching this track again", () => void relinkPlaylistTrack(playlist, index)),
      iconButton("X", "Remove from playlist", () => void removePlaylistTrack(playlist, index))
    );
    row.append(main, actions);
    list.append(row);
  });
  wrap.append(list.children.length ? list : emptyState("Playlist has no tracks."));
  return wrap;
}
async function renamePlaylist(playlist) {
  const name = window.prompt("Playlist name", playlist.name)?.trim();
  if (!name) return;
  playlist.name = name;
  playlist.updatedAt = Date.now();
  await savePlaylist(playlist);
  render();
}
async function addTracksToPlaylist(playlist, trackIds) {
  const existing = new Set(playlist.trackRefs.map((ref) => ref.localTrackId).filter(Boolean));
  let added = 0;
  for (const id of trackIds) {
    if (existing.has(id)) continue;
    const track = state.tracks.find((candidate) => candidate.id === id);
    if (!track) continue;
    playlist.trackRefs.push({
      localTrackId: track.id,
      isrc: track.isrc ?? void 0,
      title: track.title,
      artist: track.artist,
      album: track.album,
      durationMs: track.durationMs
    });
    existing.add(id);
    added += 1;
  }
  playlist.updatedAt = Date.now();
  await savePlaylist(playlist);
  state.status = added ? `Added ${added} tracks to ${playlist.name}` : "Playlist already has those tracks";
  render();
}
async function relinkPlaylistTrack(playlist, index) {
  const ref = playlist.trackRefs[index];
  if (!ref) return;
  const match = matchImportedTrack(ref);
  if (!match) {
    state.error = "No local match found for that playlist track.";
    render();
    return;
  }
  playlist.trackRefs[index] = {
    ...ref,
    localTrackId: match.id,
    isrc: ref.isrc || match.isrc || void 0,
    title: ref.title || match.title,
    artist: ref.artist || match.artist,
    album: ref.album || match.album,
    durationMs: ref.durationMs ?? match.durationMs
  };
  playlist.updatedAt = Date.now();
  await savePlaylist(playlist);
  state.status = `Matched ${match.title}`;
  state.error = "";
  render();
}
async function movePlaylistTrack(playlist, index, delta) {
  const next = index + delta;
  if (next < 0 || next >= playlist.trackRefs.length) return;
  const [entry] = playlist.trackRefs.splice(index, 1);
  playlist.trackRefs.splice(next, 0, entry);
  playlist.updatedAt = Date.now();
  await savePlaylist(playlist);
  render();
}
async function removePlaylistTrack(playlist, index) {
  playlist.trackRefs.splice(index, 1);
  playlist.updatedAt = Date.now();
  await savePlaylist(playlist);
  render();
}
async function playPlaylist(playlist) {
  const ids = resolvePlaylistTrackIds(playlist);
  if (ids[0]) await playTrack(ids[0], ids);
}
function resolvePlaylistTrackIds(playlist) {
  return playlist.trackRefs.map((ref) => resolveTrackRef(ref)?.id).filter((id) => Boolean(id));
}
function resolveTrackRef(ref) {
  const local = ref.localTrackId ? state.tracks.find((track) => track.id === ref.localTrackId && !track.unavailable) : null;
  if (local) return local;
  return matchImportedTrack(ref);
}
function matchImportedTrack(ref) {
  return matchingTrackCandidates(ref)[0] || null;
}
function matchingTrackCandidates(ref) {
  const candidates = state.tracks.filter((track) => !track.unavailable).map((track) => ({ track, score: trackMatchScore(track, ref) })).filter((entry) => entry.score > 0).sort((a, b) => b.score - a.score || a.track.addedAt - b.track.addedAt);
  if (candidates.length) return candidates.map((entry) => entry.track);
  if (!ref.isrc) return [];
  return state.tracks.filter((track) => track.isrc === ref.isrc);
}
function trackMatchScore(track, ref) {
  if (ref.localTrackId && track.id === ref.localTrackId) return 1;
  if (ref.isrc && track.isrc === ref.isrc) return 0.98;
  if (!ref.title || !looseEqual(track.title, ref.title)) return 0;
  let score = 0.54;
  if (ref.artist && looseEqual(track.artist, ref.artist)) score += 0.24;
  if (ref.album && looseEqual(track.album, ref.album)) score += 0.06;
  if (ref.durationMs && track.durationMs) {
    const delta = Math.abs(ref.durationMs - track.durationMs);
    if (delta <= DUPLICATE_CONFIDENCE_MS) score += 0.14;
    else if (delta <= 8e3) score += 0.06;
  }
  return score >= 0.72 ? score : 0;
}
function qrPreview() {
  const wrap = document.createElement("div");
  wrap.className = "milxdy-music-qr";
  const image = document.createElement("img");
  image.src = state.lastQrDataUrl;
  image.alt = "Playlist QR";
  wrap.append(image, actionButton("Download QR", () => downloadDataUrl("milxdy-playlist-qr.png", state.lastQrDataUrl)));
  return wrap;
}
function renderRadio(body) {
  const hint = document.createElement("div");
  hint.className = "milxdy-music-hint";
  hint.textContent = "Radio sessions use playlist metadata and a shared start time. Join computes the current track and offset locally.";
  body.append(hint);
  const list = document.createElement("div");
  list.className = "milxdy-music-playlist-list";
  for (const session of state.radioSessions) {
    const card = document.createElement("article");
    card.className = "milxdy-music-playlist";
    card.dataset.active = String(state.activeRadioSessionId === session.id);
    const title = document.createElement("strong");
    title.textContent = session.name;
    const position = currentRadioPosition(session);
    const meta = document.createElement("span");
    meta.textContent = `${state.activeRadioSessionId === session.id ? "Joined - " : ""}${new Date(session.start).toLocaleString()} - ${position.label}`;
    const actions = document.createElement("div");
    actions.append(iconButton("Sync", "Manual resync", () => void joinRadio(session)));
    actions.append(
      iconButton("\u25B6", "Join radio", () => void joinRadio(session)),
      iconButton("\u25A3", "Export radio QR", () => void exportPlaylistQr(session.playlist, session.start))
    );
    card.append(title, meta, actions);
    list.append(card);
  }
  body.append(list.children.length ? list : emptyState("No radio sessions yet. Start one from a playlist."));
  if (state.lastQrDataUrl) body.append(qrPreview());
}
function renderSettings(body) {
  const settings = document.createElement("div");
  settings.className = "milxdy-music-settings";
  settings.append(
    settingLine("Folders", `${state.folders.length}`, actionButton("Add folder", () => void addFolder())),
    settingLine("Tracks", `${state.tracks.length}`, actionButton("Rescan", () => void rescanFolders())),
    settingLine("Missing files", `${state.tracks.filter((track) => track.unavailable).length}`, actionButton("Repair", () => void repairMissingTracks())),
    settingLine("ISRC matched", `${state.tracks.filter((track) => track.isrc).length}`, actionButton("Enrich", () => void runEnrichmentQueue())),
    autoAcceptSettingLine(),
    acoustIdSettingLine(),
    settingLine("Library index", "Local IndexedDB", actionButton("Clear", () => void clearLibrary()))
  );
  body.append(settings);
  body.append(folderListPanel());
  body.append(reviewQueuePanel());
}
function folderListPanel() {
  const wrap = document.createElement("div");
  wrap.className = "milxdy-music-editor";
  const title = document.createElement("strong");
  title.textContent = "Music folders";
  wrap.append(title);
  if (!state.folders.length) {
    wrap.append(emptyState("No folders added."));
    return wrap;
  }
  const list = document.createElement("div");
  list.className = "milxdy-music-playlist-list";
  for (const folder of state.folders) {
    const row = document.createElement("article");
    row.className = "milxdy-music-playlist";
    const name = document.createElement("strong");
    name.textContent = folder.name;
    const count = state.tracks.filter((track) => track.folderId === folder.id).length;
    const meta = document.createElement("span");
    const folderStatus = folder.lastStatus && folder.lastStatus !== "ready" ? ` - ${folder.lastStatus}` : "";
    const scanned = folder.lastScannedAt ? ` - scanned ${new Date(folder.lastScannedAt).toLocaleString()}` : "";
    meta.textContent = `${count} tracks${folderStatus}${scanned}`;
    if (folder.lastError) meta.title = folder.lastError;
    const actions = document.createElement("div");
    actions.append(
      actionButton("Test", () => void testFolder(folder)),
      actionButton("Remove", () => void removeFolder(folder))
    );
    row.append(name, meta, actions);
    list.append(row);
  }
  wrap.append(list);
  return wrap;
}
async function testFolder(folder) {
  state.error = "";
  state.status = `Testing ${folder.name}`;
  render();
  const allowed = await requestReadPermission(folder.handle);
  if (!allowed) {
    state.status = "Folder test failed";
    state.error ||= "Folder access was not granted.";
    render();
    return;
  }
  try {
    for await (const entry of walkDirectory(folder.handle)) {
      if (!isSupportedAudio(entry.file.name)) continue;
      state.status = `Folder OK \xB7 found ${entry.file.name}`;
      render();
      return;
    }
    state.status = "Folder OK \xB7 no supported audio found";
    render();
  } catch (error) {
    state.status = "Folder test failed";
    state.error = folderAccessErrorMessage(error);
    render();
  }
}
function renderPlayer() {
  const root = state.root;
  const player = root?.querySelector('[data-role="player"]');
  if (!player) return;
  player.textContent = "";
  const track = state.tracks.find((candidate) => candidate.id === state.currentTrackId);
  const info = document.createElement("div");
  info.className = "milxdy-music-now";
  const art = document.createElement("div");
  art.className = "milxdy-music-art";
  if (!track) art.dataset.empty = "true";
  if (track?.artworkDataUrl) {
    const image = document.createElement("img");
    image.src = track.artworkDataUrl;
    image.alt = "";
    art.append(image);
  } else {
    if (track) art.textContent = initialsForTrack(track);
  }
  const text = document.createElement("div");
  text.className = "milxdy-music-now-text";
  const title = document.createElement("strong");
  title.dataset.role = "player-title";
  title.textContent = track?.title || "No track";
  const meta = document.createElement("span");
  meta.dataset.role = "player-meta";
  const queueLabel = track && state.playback.queueTrackIds.length ? ` \xB7 ${Math.max(0, state.playback.currentIndex) + 1}/${state.playback.queueTrackIds.length}` : "";
  meta.textContent = track ? `${track.artist} \xB7 ${track.album}${queueLabel}` : "Add music to start";
  text.append(title, meta);
  info.append(art, text);
  const controls = document.createElement("div");
  controls.className = "milxdy-music-controls";
  const shuffle = transportButton("shuffle", `Shuffle ${state.playback.shuffle ? "on" : "off"}`, toggleShuffle);
  shuffle.dataset.playerAction = "shuffle";
  shuffle.dataset.active = String(state.playback.shuffle);
  const repeat = transportButton(
    state.playback.repeatMode === "one" ? "repeat-one" : "repeat",
    `Repeat ${state.playback.repeatMode}`,
    cycleRepeat
  );
  repeat.dataset.playerAction = "repeat";
  repeat.dataset.active = String(state.playback.repeatMode !== "off");
  const previous = transportButton("previous", "Previous", () => void playPrevious());
  previous.dataset.playerAction = "previous";
  const playPause = transportButton(state.playback.playing ? "pause" : "play", "Play/pause", togglePlayback, true);
  playPause.dataset.playerAction = "playpause";
  const next = transportButton("next", "Next", () => void playNext());
  next.dataset.playerAction = "next";
  controls.append(
    shuffle,
    previous,
    playPause,
    next,
    repeat
  );
  const seek = document.createElement("input");
  seek.type = "range";
  seek.dataset.role = "player-seek";
  seek.min = "0";
  seek.max = String(track?.durationMs || 1);
  seek.value = String(state.playback.currentTimeMs);
  seek.addEventListener("input", () => {
    if (audio) audio.currentTime = Number(seek.value) / 1e3;
  });
  const volume = document.createElement("input");
  volume.type = "range";
  volume.min = "0";
  volume.max = "1";
  volume.step = "0.01";
  volume.value = String(state.playback.volume);
  volume.title = "Volume";
  volume.addEventListener("input", () => {
    setVolume(Number(volume.value));
  });
  const progress = document.createElement("div");
  progress.className = "milxdy-music-progress";
  const compactPlayPause = transportButton(state.playback.playing ? "pause" : "play", "Play/pause", togglePlayback, true);
  compactPlayPause.classList.add("milxdy-music-progress-play");
  compactPlayPause.dataset.playerAction = "compact-playpause";
  const elapsed = document.createElement("span");
  elapsed.dataset.role = "player-elapsed";
  elapsed.textContent = formatDuration(state.playback.currentTimeMs);
  const total = document.createElement("span");
  total.dataset.role = "player-total";
  total.textContent = formatDuration(track?.durationMs);
  progress.append(compactPlayPause, elapsed, seek, total);
  const volumeRow = document.createElement("div");
  volumeRow.className = "milxdy-music-volume";
  const speaker = transportButton(state.playback.volume <= 0.01 ? "speaker-muted" : "speaker", state.playback.volume <= 0.01 ? "Unmute" : "Mute", toggleMute);
  speaker.dataset.playerAction = "mute";
  speaker.dataset.active = String(state.playback.volume <= 0.01);
  volumeRow.append(speaker, volume);
  player.append(info, progress, controls, volumeRow);
  syncTrackRowPlaybackButtons();
}
function updatePlayerOnly() {
  const root = state.root;
  if (!root) return;
  const track = state.tracks.find((candidate) => candidate.id === state.currentTrackId);
  const seek = root.querySelector('[data-role="player-seek"]');
  const elapsed = root.querySelector('[data-role="player-elapsed"]');
  const total = root.querySelector('[data-role="player-total"]');
  const meta = root.querySelector('[data-role="player-meta"]');
  const compactTitle = root.querySelector('[data-role="compact-title"]');
  if (seek) {
    seek.max = String(track?.durationMs || 1);
    seek.value = String(state.playback.currentTimeMs);
  }
  if (elapsed) elapsed.textContent = formatDuration(state.playback.currentTimeMs);
  if (total) total.textContent = formatDuration(track?.durationMs);
  if (compactTitle) {
    compactTitle.textContent = track?.title || "Music";
    compactTitle.title = track?.title || "Music";
  }
  if (meta && track) {
    const queueLabel = state.playback.queueTrackIds.length ? ` \xB7 ${Math.max(0, state.playback.currentIndex) + 1}/${state.playback.queueTrackIds.length}` : "";
    meta.textContent = `${track.artist} \xB7 ${track.album}${queueLabel}`;
  }
  syncTrackRowPlaybackButtons();
}
function syncTrackRowPlaybackButtons() {
  const trackIds = /* @__PURE__ */ new Set();
  if (lastSyncedRowPlaybackTrackId) trackIds.add(lastSyncedRowPlaybackTrackId);
  if (state.currentTrackId) trackIds.add(state.currentTrackId);
  for (const trackId of trackIds) syncTrackRowPlaybackButtonsForTrack(trackId);
  lastSyncedRowPlaybackTrackId = state.currentTrackId;
}
function registerRowPlayButton(button, trackId) {
  let buttons = rowPlayButtonsByTrackId.get(trackId);
  if (!buttons) {
    buttons = /* @__PURE__ */ new Set();
    rowPlayButtonsByTrackId.set(trackId, buttons);
  }
  buttons.add(button);
}
function syncTrackRowPlaybackButtonsForTrack(trackId) {
  const buttons = rowPlayButtonsByTrackId.get(trackId);
  if (!buttons) return;
  for (const button of Array.from(buttons)) {
    if (!button.isConnected || button.dataset.rowPlayTrackId !== trackId) {
      buttons.delete(button);
      continue;
    }
    const isPlayingTrack = trackId === state.currentTrackId && state.playback.playing;
    const icon = isPlayingTrack ? "pause" : "play";
    const title = isPlayingTrack ? "Pause track" : "Play track";
    button.className = `milxdy-music-transport milxdy-music-transport-${icon}`;
    button.title = title;
    button.setAttribute("aria-label", title);
    button.replaceChildren(transportShape(icon));
  }
  if (buttons.size === 0) rowPlayButtonsByTrackId.delete(trackId);
}
function emptyState(text) {
  const node = document.createElement("div");
  node.className = "milxdy-music-empty";
  node.textContent = text;
  return node;
}
function libraryEmptyState() {
  const node = document.createElement("div");
  node.className = "milxdy-music-empty milxdy-music-empty-library";
  const title = document.createElement("strong");
  title.textContent = "No local music indexed";
  const copy = document.createElement("span");
  copy.textContent = "Choose a folder to build your library.";
  const button = actionButton("Add folder", () => void addFolder());
  button.title = "Add folder";
  button.setAttribute("aria-label", "Add folder");
  node.append(title, copy, button);
  return node;
}
function actionButton(label, onClick, icon) {
  const button = document.createElement("button");
  button.type = "button";
  if (icon) {
    button.className = "milxdy-music-action-icon-label";
    const labelNode = document.createElement("span");
    labelNode.textContent = label;
    button.append(uiIcon(icon), labelNode);
  } else {
    button.textContent = label;
  }
  button.addEventListener("click", onClick);
  return button;
}
function uiIcon(icon) {
  const iconNode = document.createElement("span");
  iconNode.className = "milxdy-music-ui-icon";
  iconNode.dataset.icon = icon;
  iconNode.setAttribute("aria-hidden", "true");
  return iconNode;
}
function iconButton(label, title, onClick) {
  const button = actionButton(label, onClick);
  button.title = title;
  button.setAttribute("aria-label", title);
  return button;
}
function transportButton(icon, title, onClick, primary = false) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `milxdy-music-transport milxdy-music-transport-${icon}`;
  button.title = title;
  button.setAttribute("aria-label", title);
  button.dataset.primary = String(primary);
  button.addEventListener("click", (event) => {
    if (button.dataset.playerAction) return;
    event.preventDefault();
    onClick();
  });
  if (icon === "speaker" || icon === "speaker-muted") {
    button.append(speakerIcon(icon === "speaker-muted"));
    return button;
  }
  button.append(transportShape(icon));
  return button;
}
function transportShape(icon) {
  const shape = document.createElement("span");
  shape.setAttribute("aria-hidden", "true");
  shape.textContent = transportGlyph(icon);
  return shape;
}
function speakerIcon(muted) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("milxdy-music-speaker-svg");
  const body = document.createElementNS("http://www.w3.org/2000/svg", "path");
  body.setAttribute("d", "M4 9h4l5-4v14l-5-4H4z");
  body.setAttribute("fill", "currentColor");
  svg.append(body);
  if (muted) {
    const left = document.createElementNS("http://www.w3.org/2000/svg", "path");
    left.setAttribute("d", "M17 9l4 4m0-4l-4 4");
    left.setAttribute("fill", "none");
    left.setAttribute("stroke", "currentColor");
    left.setAttribute("stroke-width", "2");
    left.setAttribute("stroke-linecap", "round");
    svg.append(left);
  } else {
    const wave = document.createElementNS("http://www.w3.org/2000/svg", "path");
    wave.setAttribute("d", "M16 8.5c1.2 1 1.8 2.2 1.8 3.5s-.6 2.5-1.8 3.5M18.8 6c1.8 1.6 2.7 3.6 2.7 6s-.9 4.4-2.7 6");
    wave.setAttribute("fill", "none");
    wave.setAttribute("stroke", "currentColor");
    wave.setAttribute("stroke-width", "2");
    wave.setAttribute("stroke-linecap", "round");
    svg.append(wave);
  }
  return svg;
}
function transportGlyph(icon) {
  if (icon === "play") return "\u25B6";
  if (icon === "pause") return "";
  if (icon === "previous") return "\u23EE";
  if (icon === "next") return "\u23ED";
  if (icon === "shuffle") return "\u21C4";
  if (icon === "repeat") return "\u21BB";
  if (icon === "repeat-one") return "\u21BB1";
  if (icon === "speaker") return "VOL";
  if (icon === "speaker-muted") return "MUTE";
  if (icon === "queue-add") return "+";
  if (icon === "remove") return "\xD7";
  return "";
}
function initialsForTrack(track) {
  const words = [track.artist, track.title].flatMap((value) => value.split(/\s+/)).map((word) => word.trim()).filter(Boolean);
  return words.slice(0, 2).map((word) => word[0]?.toUpperCase()).join("") || "\u266A";
}
function fileButton(label, accept, onFile) {
  const button = actionButton(label, () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.addEventListener("change", () => {
      const file = input.files?.[0];
      if (file) void onFile(file);
    });
    input.click();
  });
  return button;
}
function settingLine(label, value, action) {
  const row = document.createElement("div");
  row.className = "milxdy-music-setting";
  const copy = document.createElement("span");
  const strong = document.createElement("strong");
  strong.textContent = label;
  const small = document.createElement("small");
  small.textContent = value;
  copy.append(strong, small);
  row.append(copy, action);
  return row;
}
function autoAcceptSettingLine() {
  const row = document.createElement("label");
  row.className = "milxdy-music-setting milxdy-music-check-setting";
  const copy = document.createElement("span");
  const strong = document.createElement("strong");
  strong.textContent = "Auto-match ISRC";
  const small = document.createElement("small");
  small.textContent = "Accept high-confidence acoustic matches";
  copy.append(strong, small);
  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = state.autoAcceptHighConfidenceIsrc;
  input.addEventListener("change", () => {
    state.autoAcceptHighConfidenceIsrc = input.checked;
    void chrome.storage.local.set({ [AUTO_ACCEPT_ISRC_KEY]: state.autoAcceptHighConfidenceIsrc });
  });
  row.append(copy, input);
  return row;
}
function acoustIdSettingLine() {
  const row = document.createElement("div");
  row.className = "milxdy-music-setting milxdy-music-setting-wide";
  const copy = document.createElement("span");
  const strong = document.createElement("strong");
  strong.textContent = "AcoustID key";
  const small = document.createElement("small");
  small.textContent = state.acoustIdClientKey ? "Fingerprint lookup enabled" : "Optional, enables acoustic ISRC lookup";
  copy.append(strong, small);
  const controls = document.createElement("div");
  controls.className = "milxdy-music-setting-controls";
  const input = document.createElement("input");
  input.type = "password";
  input.autocomplete = "off";
  input.spellcheck = false;
  input.placeholder = "client key";
  input.value = state.acoustIdClientKey;
  const save = actionButton("Save", () => {
    state.acoustIdClientKey = input.value.trim();
    void chrome.storage.local.set({ [ACOUSTID_CLIENT_KEY]: state.acoustIdClientKey });
    state.status = state.acoustIdClientKey ? "AcoustID lookup enabled" : "AcoustID lookup disabled";
    render();
  });
  controls.append(input, save);
  row.append(copy, controls);
  return row;
}
async function removeFolder(folder) {
  const count = state.tracks.filter((track) => track.folderId === folder.id).length;
  if (!window.confirm(`Remove ${folder.name} from the music library index? ${count} indexed tracks will be removed. Local files are not touched.`)) return;
  const db = await openDb();
  await deleteItem(db, "folders", folder.id);
  const trackIds = state.tracks.filter((track) => track.folderId === folder.id).map((track) => track.id);
  await Promise.all(trackIds.map((id) => deleteItem(db, "tracks", id)));
  state.folders = state.folders.filter((candidate) => candidate.id !== folder.id);
  state.tracks = state.tracks.filter((track) => track.folderId !== folder.id);
  state.playback.queueTrackIds = state.playback.queueTrackIds.filter((id) => !trackIds.includes(id));
  if (state.currentTrackId && trackIds.includes(state.currentTrackId)) {
    audio?.pause();
    state.currentTrackId = null;
    state.playback.playing = false;
  }
  state.status = `Removed ${folder.name}`;
  state.error = "";
  render();
}
function reviewQueuePanel() {
  const wrap = document.createElement("section");
  wrap.className = "milxdy-music-editor";
  const header = document.createElement("div");
  header.className = "milxdy-music-editor-header";
  const title = document.createElement("strong");
  const reviewTracks = state.tracks.filter((track) => track.enrichment.status === "review" && track.enrichment.candidates.length);
  const unresolvedTracks = state.tracks.filter((track) => track.enrichment.status === "unresolved" || track.enrichment.status === "error");
  title.textContent = `ISRC review \xB7 ${reviewTracks.length} review \xB7 ${unresolvedTracks.length} unresolved`;
  header.append(title, actionButton("Retry unresolved", () => void retryUnresolvedTracks()));
  wrap.append(header);
  const list = document.createElement("div");
  list.className = "milxdy-music-track-list";
  for (const track of [...reviewTracks, ...unresolvedTracks].slice(0, 12)) {
    const row = document.createElement("div");
    row.className = "milxdy-music-track";
    const main = document.createElement("button");
    main.type = "button";
    main.addEventListener("click", () => void reviewTrackCandidates(track));
    const rowTitle = document.createElement("strong");
    rowTitle.textContent = track.title;
    const best = track.enrichment.candidates[0];
    const meta = document.createElement("span");
    meta.textContent = best ? `${track.enrichment.status} \xB7 ${best.isrc} \xB7 ${Math.round(best.confidence * 100)}%` : `${track.enrichment.status} \xB7 ${track.enrichment.error || "no match"}`;
    main.append(rowTitle, meta);
    const actions = document.createElement("div");
    actions.className = "milxdy-music-track-actions";
    actions.append(iconButton("Review", "Review ISRC candidates", () => void reviewTrackCandidates(track)));
    row.append(main, actions);
    list.append(row);
  }
  wrap.append(list.children.length ? list : emptyState("No ISRC review items."));
  return wrap;
}
async function retryUnresolvedTracks() {
  const db = await openDb();
  for (const track of state.tracks) {
    if (isDefaultAchievementTrack(track)) continue;
    if (track.enrichment.status !== "unresolved" && track.enrichment.status !== "error") continue;
    track.enrichment.status = "pending";
    track.enrichment.nextRetryAt = null;
    await putItem(db, "tracks", track);
  }
  await runEnrichmentQueue();
}
async function clearLibrary() {
  if (!window.confirm("Clear music library index? Local audio files are not touched.")) return;
  const db = await openDb();
  await Promise.all([
    clearStore(db, "tracks"),
    clearStore(db, "folders"),
    clearStore(db, "playlists"),
    clearStore(db, "radio")
  ]);
  state.tracks = [];
  state.folders = [];
  state.playlists = [];
  state.radioSessions = [];
  state.tracks = withDefaultAchievementTrack([]);
  render();
}
async function repairMissingTracks() {
  const db = await openDb();
  let repaired = 0;
  let missing = 0;
  for (const track of state.tracks) {
    if (isDefaultAchievementTrack(track)) continue;
    const file = await getTrackFile(track);
    const unavailable = !file;
    if (track.unavailable !== unavailable) {
      track.unavailable = unavailable;
      await putItem(db, "tracks", track);
      if (!unavailable) repaired += 1;
    }
    if (unavailable) missing += 1;
  }
  state.status = `Repair checked ${state.tracks.length} tracks \xB7 ${repaired} restored \xB7 ${missing} missing`;
  render();
}
async function saveTrack(track) {
  if (isDefaultAchievementTrack(track)) {
    upsertTrack(track);
    return;
  }
  const db = await openDb();
  await putItem(db, "tracks", track);
  upsertTrack(track);
}
async function savePlaylist(playlist) {
  const db = await openDb();
  await putItem(db, "playlists", playlist);
  const index = state.playlists.findIndex((candidate) => candidate.id === playlist.id);
  if (index >= 0) state.playlists[index] = playlist;
  else state.playlists.unshift(playlist);
  state.playlists.sort((a, b) => b.updatedAt - a.updatedAt);
}
function filteredTracks() {
  const query = state.search.trim().toLowerCase();
  const tracks = query ? state.tracks.filter((track) => [track.title, track.artist, track.album, track.isrc || ""].join(" ").toLowerCase().includes(query)) : [...state.tracks];
  return tracks.sort(compareTracksByActiveSort);
}
function selectedVisibleTrack() {
  const tracks = filteredTracks();
  return tracks.find((track) => track.id === state.selectedTrackId) || tracks[0] || null;
}
function moveSelectedTrack(delta) {
  if (state.tab !== "library") state.tab = "library";
  const tracks = filteredTracks();
  if (!tracks.length) return;
  const currentIndex = Math.max(0, tracks.findIndex((track) => track.id === state.selectedTrackId));
  const nextIndex = Math.max(0, Math.min(tracks.length - 1, currentIndex + delta));
  state.selectedTrackId = tracks[nextIndex].id;
  state.status = `${tracks[nextIndex].title}`;
  render();
  scrollSelectedTrackIntoView();
}
function playSelectedTrack() {
  if (state.tab !== "library") state.tab = "library";
  const track = selectedVisibleTrack();
  if (!track) return;
  state.selectedTrackId = track.id;
  void playTrack(track.id, filteredTracks().map((entry) => entry.id));
}
function scrollSelectedTrackIntoView() {
  window.requestAnimationFrame(() => {
    const id = cssEscape(state.selectedTrackId);
    if (!id) return;
    state.root?.querySelector(`.milxdy-music-track[data-track-id="${id}"]`)?.scrollIntoView({
      block: "nearest"
    });
  });
}
function upsertTrack(track) {
  const index = state.tracks.findIndex((candidate) => candidate.id === track.id);
  if (index >= 0) state.tracks[index] = track;
  else state.tracks.push(track);
  state.tracks.sort(compareTracks);
}
function withDefaultAchievementTrack(tracks) {
  const withoutDefault = tracks.filter((track) => !isDefaultAchievementTrack(track));
  return [DEFAULT_ACHIEVEMENT_TRACK, ...withoutDefault].sort(compareTracksByActiveSort);
}
function isDefaultAchievementTrack(track) {
  return track.source === "bundled" || track.id === DEFAULT_ACHIEVEMENT_TRACK.id;
}
async function markRemovedTracks(db, folder, seenPaths) {
  let removed = 0;
  for (const track of state.tracks.filter((candidate) => candidate.folderId === folder.id)) {
    if (seenPaths.has(track.path)) continue;
    if (track.unavailable !== true) {
      track.unavailable = true;
      track.lastIndexedAt = Date.now();
      await putItem(db, "tracks", track);
      removed += 1;
    }
  }
  return removed;
}
async function refreshDuplicateGroups(db) {
  const groups = /* @__PURE__ */ new Map();
  for (const track of state.tracks) {
    track.duplicateKey ||= duplicateKeyFor(track);
    const key = track.duplicateKey;
    if (!key) continue;
    const group = groups.get(key) || [];
    group.push(track);
    groups.set(key, group);
  }
  for (const track of state.tracks) {
    const size = track.duplicateKey ? groups.get(track.duplicateKey)?.length ?? 1 : 1;
    if (track.duplicateGroupSize !== size) {
      track.duplicateGroupSize = size;
      await putItem(db, "tracks", track);
    }
  }
}
function compareTracks(a, b) {
  return a.artist.localeCompare(b.artist) || a.album.localeCompare(b.album) || a.title.localeCompare(b.title);
}
function compareTracksByActiveSort(a, b) {
  if (state.sortKey === "title") return a.title.localeCompare(b.title) || a.artist.localeCompare(b.artist);
  if (state.sortKey === "album") return a.album.localeCompare(b.album) || compareTracks(a, b);
  if (state.sortKey === "added") return b.addedAt - a.addedAt || compareTracks(a, b);
  return compareTracks(a, b);
}
function duplicateKeyFor(track) {
  if (track.isrc) return `isrc:${track.isrc}`;
  const durationBucket = track.durationMs ? Math.round(track.durationMs / DUPLICATE_CONFIDENCE_MS) : 0;
  return [
    "meta",
    normalizeLoose(track.artist || ""),
    normalizeLoose(track.title || ""),
    durationBucket,
    normalizeLoose(track.album || "")
  ].join(":");
}
async function* walkDirectory(handle, prefix = "") {
  const iterable = handle;
  for await (const [name, child] of iterable.entries()) {
    if (child.kind === "file") {
      const fileHandle = child;
      yield { file: await fileHandle.getFile(), handle: fileHandle, path: prefix ? `${prefix}/${name}` : name };
    } else if (child.kind === "directory") {
      yield* walkDirectory(child, prefix ? `${prefix}/${name}` : name);
    }
  }
}
function isSupportedAudio(name) {
  const lower = name.toLowerCase();
  return SUPPORTED_EXTENSIONS.some((extension) => lower.endsWith(extension));
}
function supportsDirectoryPicker() {
  return typeof window.showDirectoryPicker === "function";
}
function stripExtension(name) {
  return name.replace(/\.[^.]+$/, "");
}
function inferMetadataFromFilename(name) {
  const clean = stripExtension(name).replace(/[_]+/g, " ").replace(/\s+/g, " ").trim();
  const match = clean.match(/^(.{1,80}?)\s+-\s+(.{1,120})$/);
  if (!match) return { title: clean };
  return {
    artist: normalizeMetadataText(match[1]),
    title: normalizeMetadataText(match[2])
  };
}
function normalizeMetadataText(value) {
  return (value || "").replace(/\0+/g, "").replace(/\s+/g, " ").trim();
}
function normalizeIsrc(value) {
  const match = (value || "").toUpperCase().replace(/[^A-Z0-9]/g, "").match(/[A-Z]{2}[A-Z0-9]{3}\d{7}/);
  return match?.[0] || null;
}
function formatDuration(value) {
  if (!value || value < 0) return "0:00";
  const total = Math.floor(value / 1e3);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
function parsePlaylistPayload(value) {
  try {
    const parsed = JSON.parse(value);
    if (!parsed || typeof parsed !== "object") return null;
    const record = parsed;
    if (record.app !== "milxdy" || !Array.isArray(record.tracks)) return null;
    const start = typeof record.start === "string" && Number.isFinite(new Date(record.start).getTime()) ? new Date(record.start).toISOString() : void 0;
    return {
      kind: record.kind === "radio" && start ? "radio" : "playlist",
      name: typeof record.name === "string" ? record.name : void 0,
      start,
      tracks: record.tracks.map((entry) => {
        const item = entry && typeof entry === "object" ? entry : {};
        return {
          isrc: typeof item.isrc === "string" ? normalizeIsrc(item.isrc) ?? void 0 : void 0,
          title: typeof item.title === "string" ? normalizeMetadataText(item.title) : void 0,
          artist: typeof item.artist === "string" ? normalizeMetadataText(item.artist) : void 0,
          album: typeof item.album === "string" ? normalizeMetadataText(item.album) : void 0,
          durationMs: typeof item.durationMs === "number" && Number.isFinite(item.durationMs) ? item.durationMs : void 0
        };
      })
    };
  } catch {
    return null;
  }
}
function downloadText(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  downloadUrl(name, url);
}
function downloadDataUrl(name, dataUrl) {
  downloadUrl(name, dataUrl);
}
function downloadUrl(name, url) {
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  if (url.startsWith("blob:")) window.setTimeout(() => URL.revokeObjectURL(url), 1e3);
}
function slug(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "playlist";
}
function updateDockState() {
  const badge = state.playback.playing ? "\u266A" : state.tracks.length ? String(state.tracks.length) : void 0;
  state.appFrame?.updateDock({ badgeText: badge, active: state.open, title: state.playback.playing ? "Music playing" : "Music" });
}
function normalizeTab(value) {
  return value === "queue" || value === "playlists" || value === "radio" || value === "settings" ? value : "library";
}
function normalizeSortKey(value) {
  return value === "title" || value === "album" || value === "added" ? value : "artist";
}
function normalizeTheme(value) {
  return value === "light" || value === "dark" || value === "system" ? value : "system";
}
function applyTheme() {
  const root = state.root;
  if (!root) return;
  root.dataset.theme = appThemeMode();
}
function appThemeMode() {
  return resolveOverlayPanelTheme();
}
function applyLayout() {
  const root = state.root;
  if (!root) return;
  registerOverlayAppRoot("music", root);
  const minimum = panelMinimums();
  const box = constrainPanelBox(clampOverlayPanelBox(panelBox(), { minWidth: minimum.minWidth, minHeight: minimum.minHeight, dockSide: state.side }));
  state.x = box.x ?? state.x;
  state.width = box.width;
  state.height = box.height;
  state.topOffset = box.topOffset;
  root.dataset.minimized = String(state.libraryMinimized);
  root.dataset.playerSize = compactPlayerSize();
  root.style.left = `${state.x}px`;
  root.style.right = "auto";
  root.style.setProperty("--music-width", `${state.width}px`);
  root.style.setProperty("--music-height", `${state.height}px`);
  root.style.setProperty("--music-top", `${state.topOffset}px`);
  markOverlayAppLayoutReady(root, state.layoutReady);
}
function startDrag(event) {
  const target = event.target instanceof Element ? event.target : null;
  if (target?.closest("button, input, textarea, select, [data-role='resize']")) return;
  const root = state.root;
  if (!root) return;
  root.dataset.dragging = "true";
  startOverlayPanelDrag(event, {
    ...panelPointerOptions(),
    appId: "music",
    root,
    persist: (box) => {
      root.dataset.dragging = "false";
      void chrome.storage.local.set({ [TOP_KEY]: box.topOffset });
    }
  });
}
function startResize(event) {
  const root = state.root;
  if (!root) return;
  const axis = resizeAxis(event.currentTarget);
  startOverlayPanelResize(event, {
    ...panelPointerOptions(),
    appId: "music",
    root,
    persist: (box) => {
      void chrome.storage.local.set({ [WIDTH_KEY]: box.width, [HEIGHT_KEY]: box.height });
    }
  }, axis);
}
function resizeAxis(target) {
  if (!(target instanceof HTMLElement)) return "both";
  return target.dataset.resizeAxis === "x" || target.dataset.resizeAxis === "y" ? target.dataset.resizeAxis : "both";
}
function panelPointerOptions() {
  const minimum = panelMinimums();
  return {
    minWidth: minimum.minWidth,
    minHeight: minimum.minHeight,
    side: () => state.side,
    box: panelBox,
    setBox: (box) => {
      const next = constrainPanelBox({ ...panelBox(), ...box });
      state.x = next.x;
      state.width = next.width;
      state.height = next.height;
      state.topOffset = next.topOffset;
    },
    apply: applyLayout,
    persist: () => void 0
  };
}
function clampTopOffset2(value) {
  const minimum = panelMinimums();
  return constrainPanelBox(clampOverlayPanelBox({ ...panelBox(), topOffset: value }, { minWidth: minimum.minWidth, minHeight: minimum.minHeight, dockSide: state.side })).topOffset;
}
function clampWidth2(value) {
  const minimum = panelMinimums();
  return constrainPanelBox(clampOverlayPanelBox({ ...panelBox(), width: value }, { minWidth: minimum.minWidth, minHeight: minimum.minHeight, dockSide: state.side })).width;
}
function clampHeight2(value) {
  const minimum = panelMinimums();
  return constrainPanelBox(clampOverlayPanelBox({ ...panelBox(), height: value }, { minWidth: minimum.minWidth, minHeight: minimum.minHeight, dockSide: state.side })).height;
}
function panelMinimums() {
  return state.libraryMinimized ? { minWidth: COMPACT_MIN_WIDTH, minHeight: COMPACT_MIN_HEIGHT } : { minWidth: FULL_MIN_WIDTH, minHeight: FULL_MIN_HEIGHT };
}
function compactPlayerSize() {
  if (!state.libraryMinimized) {
    return state.height <= 360 || state.width <= 330 ? "tight" : "normal";
  }
  if (state.height <= COMPACT_HIDE_NOW_HEIGHT || state.width <= 280) return "micro";
  if (state.height <= COMPACT_TIGHT_HEIGHT || state.width <= 310) return "tight";
  return "normal";
}
function panelBox() {
  return { x: state.x, width: state.width, height: state.height, topOffset: state.topOffset };
}
function constrainPanelBox(box) {
  if (!state.libraryMinimized) return { ...box, x: box.x ?? state.x };
  return {
    ...box,
    x: box.x ?? state.x,
    width: Math.min(COMPACT_MAX_WIDTH, Math.max(COMPACT_MIN_WIDTH, box.width)),
    height: Math.min(COMPACT_MAX_HEIGHT, Math.max(COMPACT_MIN_HEIGHT, box.height))
  };
}
function cssEscape(value) {
  if (!value) return "";
  const css = window.CSS;
  return css.escape ? css.escape(value) : value.replace(/["\\]/g, "\\$&");
}
function sleep(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}
function errorMessage(error) {
  return error instanceof Error ? error.message : "Music action failed.";
}
function folderAccessErrorMessage(error) {
  const message = error instanceof Error ? error.message : String(error);
  const lower = message.toLowerCase();
  if (lower.includes("system file") || lower.includes("system files") || lower.includes("appdata")) {
    return "The browser blocked that folder because it is inside a protected/system area. Move the music downloads to a normal Music or Downloads folder, then add that folder.";
  }
  if (error instanceof DOMException && error.name === "NotAllowedError") {
    return "Folder access was blocked by the browser. Choose a normal user folder, not AppData, Program Files, Windows, or a browser profile folder.";
  }
  if (error instanceof DOMException && error.name === "DataCloneError") {
    return "This browser cannot persist local folder handles for the music library. Use a Chromium browser for local music folders.";
  }
  return errorMessage(error);
}
function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      for (const store of ["folders", "tracks", "playlists", "radio"]) {
        if (!db.objectStoreNames.contains(store)) db.createObjectStore(store, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("IndexedDB failed"));
  });
  return dbPromise;
}
function getAll(db, store) {
  return new Promise((resolve, reject) => {
    const request = db.transaction(store, "readonly").objectStore(store).getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
function putItem(db, store, value) {
  return new Promise((resolve, reject) => {
    const request = db.transaction(store, "readwrite").objectStore(store).put(value);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}
function deleteItem(db, store, key) {
  return new Promise((resolve, reject) => {
    const request = db.transaction(store, "readwrite").objectStore(store).delete(key);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}
function clearStore(db, store) {
  return new Promise((resolve, reject) => {
    const request = db.transaction(store, "readwrite").objectStore(store).clear();
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}
export {
  boot,
  close,
  disable,
  dispose,
  open
};
