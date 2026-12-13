// Each mark has a carving depth. Zero is cut before printing, four survives all passes.
const [w, y, r, t, n] = [0, 1, 2, 3, 4];
const b = r,
  p = y;
export const animals = new Map();
function save(name, art) {
  animals.set(name[0].toUpperCase(), { name, art });
}
const path = (f, d) => '<path fill="' + f + '" d="' + d + '"/>';
const line = (c, width, d) =>
  '<path fill="none" stroke="' +
  c +
  '" stroke-linejoin="round" stroke-linecap="round" stroke-width="' +
  width +
  '" d="' +
  d +
  '"/>';
const oval = (c, x, h, a, b = a) =>
  '<ellipse fill="' +
  c +
  '" cx="' +
  x +
  '" cy="' +
  h +
  '" rx="' +
  a +
  '" ry="' +
  b +
  '"/>';
const tr = (s, a) => '<g transform="' + s + '">' + a + "</g>";
const rot = (deg, a, x = 100, h = 100) => tr("rotate(" + [deg, x, h] + ")", a);
const both = (a) => a + tr("translate(200 0) scale(-1 1)", a);
const rep = (m, f) => Array.from({ length: m }, (_, i) => f(i)).join("");
const eye = (x, h, a = 6) =>
  oval(n, x, h, a, a * 1.2) + oval(w, x - 1.5, h - 2, a * 0.29);
const muzzle = (h = 120) =>
  oval(w, 100, h + 4, 36, 26) +
  path(n, "M84 " + (h - 8) + "q16 -7 32 0q-3 14 -16 14q-13 -2 -16 -14") +
  both(line(n, 3, "M100 " + (h + 4) + "q0 16 -13 9"));
const cut = (x, h, angle, len = 16, width = 3, c = w) =>
  rot(
    angle,
    path(
      c,
      "M" +
        x +
        " " +
        h +
        "q" +
        width * 1.6 +
        " " +
        len * 0.55 +
        " 0 " +
        len +
        "q-" +
        width * 0.42 +
        " -" +
        len * 0.8 +
        " 0 -" +
        len
    ),
    x,
    h
  );
const fan = (x, h, angle, count = 4, len = 15, c = w) =>
  rep(count, (i) =>
    cut(
      x + i * 6,
      h + Math.sin(i) * 3,
      angle + i * 3,
      len - (i % 3) * 3,
      2.4,
      c
    )
  );
const head = (c) =>
  path(c, "M20 117Q21 36 98 34Q173 33 180 116C186 190 15 198 20 117") +
  both(
    path(t, "M21 120Q18 62 76 37Q30 61 29 131Z") +
      fur(29, 83, 15, 5, 38, y) +
      fur(50, 55, 23, 7, 26, c === y ? r : y, -5)
  );
const fur = (x, h, a, num, len, c, curve = 5) =>
  rep(num, (i) =>
    cut(
      x + i * 4.2,
      h + curve * Math.sin((i / num) * Math.PI) + (i % 2) * 2,
      a + i * 1.7,
      len * (0.74 + 0.24 * Math.sin(2 * i + 1)),
      2.6 + (i % 3) * 0.45,
      c
    )
  );
const ears = (c, inner) =>
  both(
    oval(c, 44, 55, 32) + oval(inner, 45, 55, 21) + fur(30, 32, -28, 5, 13, w)
  );

const earsPoint = both(
  path(t, "M30 106L15 13Q61 22 86 70") +
    path(n, "M35 78L27 30L64 63") +
    fur(28, 24, -30, 4, 23, y)
);
const beard = both(
  path(t, "M22 100Q25 158 101 161L101 176Q45 177 25 138L27 147Q17 132 22 100") +
    fur(38, 128, -28, 6, 32, y)
);

const crest = fur(82, 42, -9, 9, 23, y, -6);
save(
  "alligator",
  path(
    t,
    "M20 85Q8 19 49 20Q77 20 82 53H120Q130 16 155 21Q196 24 181 87L164 140H35Z"
  ) +
    both(
      oval(y, 49, 55, 22, 25) + eye(49, 56, 12) + fur(30, 26, 12, 6, 14, w)
    ) +
    path(n, "M17 115Q97 97 185 119L174 161Q93 193 25 159Z") +
    rep(8, (i) => path(w, "M" + (27 + 18 * i) + " 130l9 21 8 -21Z")) +
    path(r, "M14 137Q3 86 41 82Q104 63 163 82Q198 88 186 137Q94 124 14 137") +
    both(
      path(t, "M12 132Q36 118 71 127L47 121Q38 119 12 132") +
        fan(76, 100, -13, 4, 16, y) +
        oval(t, 48, 105, 17, 14) +
        oval(n, 49, 103, 7, 9) +
        fur(20, 109, 19, 4, 20, y)
    ) +
    rep(3, (i) => path(y, "M" + (69 + 21 * i) + " 91q8 -16 18 0l-9 -5Z")) +
    fur(61, 154, -31, 18, 14, r)
);
save(
  "cat",
  earsPoint +
    head(r) +
    beard +
    both(
      path(t, "M53 46L76 76L70 39M24 99L49 107L24 112M22 121L46 126L25 132") +
        oval(y, 66, 93, 18, 15) +
        eye(68, 93, 10) +
        fan(48, 132, -24, 3, 15)
    ) +
    path(n, "M90 35L102 74L110 34") +
    muzzle(121) +
    both(line(n, 3, "M76 122L6 111M77 130L9 139M76 135L22 158"))
);
save(
  "dog",
  head(r) +
    beard +
    both(
      path(n, "M67 43Q44 22 20 54Q-8 118 22 134Q46 138 49 84Z") +
        path(t, "M22 117Q17 64 52 44Q34 65 22 117") +
        fur(17, 77, -4, 5, 36, y)
    ) +
    path(y, "M72 44Q92 32 107 44L101 75L117 126L89 126Q100 71 72 44") +
    oval(t, 68, 91, 25, 29) +
    oval(y, 68, 91, 13) +
    both(eye(68, 91, 8)) +
    oval(t, 108, 150, 15, 25) +
    line(n, 3, "M108 149v15") +
    muzzle(120) +
    fur(105, 46, -16, 7, 25, y)
);
save(
  "elephant",
  both(
    path(t, "M88 58Q22 -16 6 50Q-2 109 29 144Q46 157 87 118") +
      path(y, "M74 68Q21 7 15 63Q10 93 36 132L75 111") +
      fur(25, 61, 3, 6, 52, r)
  ) +
    oval(t, 100, 82, 58, 62) +
    oval(r, 100, 79, 53, 57) +
    both(
      path(t, "M50 91Q55 52 85 79Q66 70 61 110Z") + fur(54, 55, 22, 6, 24, y)
    ) +
    fur(81, 32, -15, 10, 30, y, -4) +
    both(
      eye(68, 88, 7) +
        path(w, "M76 112Q60 139 37 118Q39 153 83 137") +
        fan(52, 98, -17, 3, 14, y)
    ) +
    path(
      t,
      "M79 106Q102 89 122 105L116 161Q138 175 142 140L165 146Q161 195 112 187Q77 183 79 149Z"
    ) +
    path(r, "M80 110L110 105L107 159Q109 183 147 171Q86 208 80 152") +
    rep(4, (i) => line(y, 3, "M85 " + (117 + 11 * i) + "q10 -4 18 -2")) +
    oval(n, 154, 143, 13, 5)
);
save(
  "fox",
  earsPoint +
    path(
      r,
      "M15 111Q39 28 100 33Q159 30 186 113L169 110L177 126L100 178L22 125L32 114Z"
    ) +
    both(
      path(y, "M16 101Q63 88 100 154L100 180L25 127L33 115Z") +
        path(w, "M20 105Q66 112 99 162L100 178L35 124Z") +
        path(t, "M42 87L90 108L76 80L69 93Z") +
        eye(69, 97, 6) +
        fur(41, 110, -41, 6, 20, r) +
        path(t, "M26 103Q33 58 82 36Q54 58 44 106Z") +
        fur(45, 66, 25, 8, 30, y) +
        fur(49, 78, 22, 4, 23, w)
    ) +
    crest +
    path(n, "M79 148Q100 142 121 148Q108 185 92 172Z") +
    fan(90, 149, -3, 3, 8, w)
);
save(
  "goat",
  both(
    path(y, "M52 75Q24 35 52 6Q52 32 81 59") +
      line(n, 3, "M45 29L54 25M46 43L63 35") +
      path(n, "M60 69Q28 47 4 63Q17 101 57 96") +
      path(p, "M16 68Q38 67 55 88Q31 88 16 68")
  ) +
    path(n, "M77 140L89 192L97 178L108 195L124 136") +
    path(
      r,
      "M100 42Q173 40 150 104L130 151Q101 178 69 152L48 104Q30 42 100 42"
    ) +
    both(oval(w, 69, 88, 15, 12) + oval(n, 69, 88, 10, 5)) +
    both(
      fur(50, 71, 21, 4, 13, y) + path(t, "M80 61L88 109L94 93L91 117L81 116Z")
    ) +
    oval(w, 100, 133, 32, 22) +
    both(oval(n, 87, 128, 6, 4)) +
    line(n, 3, "M91 141q9 7 19 0") +
    both(fur(56, 102, -14, 5, 28, t)) +
    fan(82, 52, -5, 6, 18)
);
save(
  "hippo",
  ears(t, y) +
    head(r) +
    crest +
    both(oval(t, 62, 76, 18, 22) + oval(y, 62, 78, 13) + eye(62, 78, 8)) +
    oval(n, 100, 151, 68, 35) +
    both(path(w, "M48 143L50 177H73L74 146Z")) +
    oval(t, 100, 124, 85, 42) +
    oval(y, 100, 119, 82, 35) +
    both(
      path(r, "M24 110Q21 141 97 146Q18 166 24 110") +
        fan(55, 137, -28, 5, 10, w)
    ) +
    both(
      oval(r, 49, 114, 16, 13) +
        oval(n, 51, 114, 9, 8) +
        fur(27, 126, -15, 6, 18, t)
    ) +
    fan(79, 95, -20, 6, 11, w)
);
save(
  "insect",
  both(
    line(
      n,
      5,
      "M86 55Q72 21 50 21M44 97L22 79L13 83M48 119L18 130L11 141M62 148L45 177L29 177"
    ) + oval(n, 50, 21, 6)
  ) +
    oval(n, 100, 73, 44, 40) +
    both(oval(w, 81, 60, 8) + eye(81, 60, 4)) +
    oval(n, 100, 126, 65, 62) +
    both(
      path(r, "M96 73C26 65 16 168 94 181Z") +
        path(t, "M37 122Q49 164 94 163L94 181Q46 174 37 122") +
        fur(55, 128, -20, 8, 24, y) +
        path(y, "M46 120Q42 88 84 78Q57 92 46 120") +
        oval(n, 71, 103, 13) +
        oval(n, 57, 138, 10) +
        oval(n, 78, 156, 9) +
        fan(49, 101, 30, 2, 18)
    )
);
save(
  "jellyfish",
  both(
    rep(3, (i) =>
      tr(
        "translate(" + [40 + 23 * i, 85] + ")",
        line(i == 1 ? n : t, 12, "M0 0C-33 58 27 43 0 " + (80 + i * 9)) +
          line(y, 2, "M-5 16Q-14 36 -2 52")
      )
    )
  ) +
    path(r, "M13 100Q19 10 100 10Q184 12 188 100Q138 134 13 100") +
    path(t, "M34 54Q101 -6 164 54Q149 8 100 10Q48 10 34 54") +
    rep(
      6,
      (i) =>
        oval(t, 28 + 29 * i, 99, 15, 16) +
        oval(i % 2 ? y : r, 28 + 29 * i, 96, 15, 13) +
        fan(20 + i * 29, 93, -23, 3, 11, w)
    ) +
    both(fur(19, 72, 18, 5, 22, y)) +
    fur(67, 39, 0, 15, 17, t, -6) +
    both(oval(w, 62, 70, 14) + eye(63, 71, 8) + fur(35, 50, 28, 5, 17, y)) +
    line(n, 4, "M88 79Q100 94 112 79") +
    fur(77, 19, -5, 11, 25, y)
);
save(
  "koala",
  both(
    oval(t, 45, 65, 43) +
      oval(y, 45, 65, 30) +
      oval(w, 45, 65, 21) +
      fur(15, 36, 11, 8, 22, r)
  ) +
    path(r, "M31 113Q39 37 101 37Q167 36 169 121C181 195 15 193 31 113") +
    both(
      path(t, "M37 99Q43 54 78 50L56 71L64 65L40 117Z") +
        fur(49, 65, 28, 7, 25, y) +
        eye(63, 99, 7) +
        fur(39, 127, -21, 6, 23, t)
    ) +
    crest +
    oval(y, 100, 137, 34, 30) +
    oval(n, 100, 110, 21, 30) +
    fur(89, 85, 9, 4, 15, w) +
    line(n, 3, "M88 150Q101 157 112 149")
);
save(
  "lion",
  rep(15, (i) => rot(i * 24, oval(i % 2 ? r : t, 100, 47, 24, 40))) +
    rep(15, (i) => rot(i * 24, fan(94, 16, -3, 3, 22))) +
    both(oval(y, 53, 61, 18) + oval(n, 54, 62, 10)) +
    oval(t, 100, 102, 61, 65) +
    oval(y, 100, 100, 57, 61) +
    both(fur(58, 69, 16, 5, 19, w)) +
    both(fur(51, 113, -17, 4, 25, r)) +
    both(eye(74, 93) + oval(r, 64, 111, 8, 5)) +
    muzzle(119) +
    fan(89, 52, -3, 4, 16, n)
);
save(
  "monkey",
  both(oval(t, 32, 98, 30) + oval(y, 32, 98, 20) + fan(16, 87, -9, 3, 18, r)) +
    oval(t, 100, 99, 72, 80) +
    path(n, "M62 38Q93 20 73 8Q106 5 105 23Q117 4 137 12L111 35") +
    both(
      oval(r, 75, 96, 40, 51) +
        oval(y, 76, 99, 37, 48) +
        eye(70, 94, 9) +
        fur(46, 56, 28, 6, 19, w)
    ) +
    oval(r, 100, 141, 53, 36) +
    oval(y, 100, 137, 51, 36) +
    both(fur(51, 128, -25, 5, 22, r)) +
    fan(83, 158, -20, 6, 9, w) +
    both(oval(n, 93, 117, 4, 3) + oval(r, 62, 122, 9, 6)) +
    line(n, 4, "M71 137Q100 170 129 137") +
    fan(87, 47, -5, 5, 18, r)
);
save(
  "narwhal",
  path(t, "M138 117Q175 111 184 78Q161 72 149 96Q137 68 118 83Z") +
    path(y, "M63 81L16 8L89 70Z") +
    rep(4, (i) =>
      line(
        t,
        2,
        "M" + (35 + 8 * i) + " " + (33 + 12 * i) + "l" + (4 + i * 3) + " -6"
      )
    ) +
    path(
      r,
      "M12 122Q16 62 84 64Q120 65 144 103Q170 131 184 79Q208 180 66 177Q7 169 12 122"
    ) +
    path(y, "M13 131Q65 166 159 151Q47 210 13 131") +
    path(t, "M14 106Q32 61 90 64L60 70L90 72Q33 77 14 106") +
    fur(72, 142, -36, 10, 19, t) +
    eye(61, 113, 8) +
    line(n, 3, "M14 126Q33 140 42 127") +
    oval(t, 85, 89, 10, 6) +
    oval(t, 111, 99, 7, 5) +
    path(t, "M89 124Q119 122 130 162Q92 161 89 124") +
    fur(98, 132, -24, 5, 20, w) +
    fan(36, 89, 24, 3, 12, y)
);
save(
  "octopus",
  rep(4, (i) =>
    both(
      line(
        i % 2 ? b : t,
        14,
        [
          "M61 102Q24 131 13 85",
          "M71 116Q15 169 14 128",
          "M79 122Q41 196 32 161",
          "M93 126Q83 205 63 169",
        ][i]
      )
    )
  ) +
    oval(t, 100, 76, 62, 65) +
    oval(b, 100, 72, 58, 60) +
    both(
      fur(49, 99, -19, 5, 30, y) + path(t, "M51 64Q60 34 100 37Q75 39 51 64")
    ) +
    fur(81, 111, -10, 10, 20, y) +
    both(oval(w, 73, 79, 15) + eye(74, 79, 8) + oval(r, 62, 99, 8, 5)) +
    line(n, 4, "M87 104Q100 119 113 104") +
    both(fur(44, 47, 19, 6, 22, y)) +
    fan(68, 32, 26, 6, 21) +
    both(rep(3, (i) => oval(w, 54 + i * 9, 162 - i * 13, 2.6)))
);
save(
  "pig",
  both(
    path(r, "M33 89Q8 56 17 21Q65 24 79 59") + path(n, "M35 69L26 33L63 54Z")
  ) +
    head(p) +
    beard +
    fur(73, 44, -10, 10, 20, r) +
    both(eye(65, 91, 8) + oval(r, 46, 119, 11, 7) + fan(41, 135, -32, 3, 17)) +
    both(path(r, "M31 81Q49 44 94 49L62 57L78 60Q41 67 31 81")) +
    oval(r, 100, 124, 41, 28) +
    both(oval(n, 83, 125, 7, 11)) +
    path(w, "M71 115Q85 97 115 102Q86 103 71 115")
);
save(
  "quail",
  path(n, "M111 64Q114 18 68 20C35 28 33 0 70 7Q119 12 119 63") +
    oval(t, 96, 122, 73, 62) +
    path(n, "M42 100L4 63Q48 69 69 96") +
    oval(r, 131, 85, 49, 47) +
    path(y, "M103 137Q157 130 166 114Q170 176 95 182Z") +
    path(n, "M112 63Q166 53 170 90Q147 137 113 105Q130 87 112 63") +
    path(y, "M173 75L197 93L167 99") +
    oval(w, 145, 80, 12) +
    eye(147, 80, 7) +
    path(r, "M103 105Q61 69 18 125L36 124L20 142Q92 177 103 105") +
    rep(3, (i) => line(y, 3, "M" + (44 + i * 15) + " 108l-13 22")) +
    fur(90, 64, 24, 5, 18, y) +
    fur(112, 144, 15, 6, 25, t)
);
save(
  "rabbit",
  both(
    rot(
      -13,
      oval(t, 67, 60, 25, 57) +
        oval(y, 67, 60, 14, 47) +
        fur(61, 23, -9, 3, 42, r),
      67,
      60
    )
  ) +
    path(r, "M22 137Q27 72 99 68Q176 71 178 140C182 207 16 204 22 137") +
    both(
      eye(64, 123, 8) + fur(36, 148, -28, 6, 23, t) + oval(y, 47, 140, 10, 5)
    ) +
    both(
      path(t, "M28 151Q43 183 100 180V187Q45 186 28 151") +
        fur(46, 97, 15, 6, 25, y)
    ) +
    fur(82, 78, -10, 10, 25, y) +
    muzzle(147) +
    both(line(n, 2, "M74 150L12 144M76 156L16 165"))
);
save(
  "snake",
  oval(t, 97, 164, 84, 27) +
    oval(y, 92, 160, 62, 11) +
    line(n, 36, "M145 161Q194 109 116 122C21 145 21 89 69 64") +
    line(r, 28, "M145 161Q194 109 116 122C21 145 21 89 69 64") +
    rep(5, (i) => line(y, 6, "M" + (64 + 17 * i) + " 113l8 20")) +
    path(t, "M41 43Q63 5 115 13Q163 16 174 49Q178 87 113 88Q45 89 41 43") +
    oval(r, 107, 45, 62, 32) +
    both(oval(y, 68, 42, 15) + oval(n, 68, 42, 5, 12)) +
    both(fur(54, 62, -39, 6, 18, y)) +
    oval(n, 110, 59, 3) +
    oval(n, 122, 59, 3) +
    path(n, "M110 77Q151 81 173 106L166 92L186 91Q147 75 110 73") +
    fan(86, 19, -14, 6, 20, y) +
    fan(53, 88, 5, 3, 17, y)
);
save(
  "tiger",
  ears(n, r) +
    head(r) +
    beard +
    both(
      path(
        n,
        "M56 45L82 78L76 38M20 95L53 111L21 105M22 118L57 127L25 131M36 146L67 143L49 156"
      ) +
        path(w, "M39 89Q54 65 86 88Q55 81 39 89") +
        oval(y, 67, 97, 15, 13) +
        eye(67, 97, 9) +
        fur(37, 68, 27, 5, 17, y)
    ) +
    path(n, "M87 35L100 83L113 35") +
    muzzle(125) +
    both(oval(n, 75, 127, 2) + oval(n, 80, 132, 2) + oval(n, 82, 124, 2))
);
save(
  "unicorn",
  both(path(t, "M41 103L28 27Q68 43 79 85") + path(y, "M45 80L38 46L68 85")) +
    path(
      r,
      "M36 99Q37 33 105 44Q169 33 171 117L187 162L161 155L163 185L117 160Z"
    ) +
    path(y, "M41 95Q101 48 152 88L134 159Q100 199 65 158Z") +
    both(
      fur(49, 116, -20, 5, 23, r) +
        eye(71, 109, 7) +
        line(n, 3, "M68 106L59 101")
    ) +
    oval(t, 100, 152, 42, 26) +
    both(oval(w, 83, 150, 5, 7)) +
    path(t, "M43 109Q14 66 88 48Q178 29 166 113L140 79Q114 101 57 90L76 69Z") +
    path(r, "M45 91Q81 23 147 65Q105 45 45 91") +
    fur(117, 61, -32, 5, 22, y) +
    path(n, "M84 70L100 2L118 70Z") +
    path(y, "M89 66L100 13L113 66Z") +
    rep(3, (i) =>
      line(
        r,
        3,
        "M" + (96 - i * 2) + " " + (36 + i * 13) + "l" + (7 + 4 * i) + " -6"
      )
    )
);
save(
  "vulture",
  path(
    n,
    "M9 180Q16 76 103 87Q187 91 192 178L146 165L120 186L92 166L55 185L43 165Z"
  ) +
    both(fur(33, 125, 17, 10, 40, t) + fur(56, 152, 13, 5, 27, y)) +
    oval(y, 98, 116, 67, 38) +
    both(fur(46, 117, -15, 9, 28, r)) +
    path(t, "M68 112Q38 69 69 34Q85 6 129 19Q166 38 144 95Q115 156 68 112") +
    path(r, "M63 96Q37 7 127 24Q146 30 148 70L100 87Z") +
    oval(w, 107, 59, 19) +
    eye(110, 59, 10) +
    path(n, "M74 30L122 43L105 38L99 16Q87 19 74 30") +
    path(n, "M128 64Q207 58 166 132Q173 92 113 99Z") +
    path(y, "M132 69Q186 63 172 114Q168 89 120 92Z") +
    oval(n, 146, 78, 4) +
    fur(58, 54, 4, 5, 34, y)
);
save(
  "whale",
  path(
    t,
    "M161 122Q136 99 145 66Q166 69 172 90Q178 70 196 67Q196 103 161 122"
  ) +
    path(
      r,
      "M7 119Q16 54 82 63Q118 65 136 109Q155 125 180 95Q191 168 92 178Q16 180 7 119"
    ) +
    path(y, "M9 124Q57 151 153 162Q53 207 9 124") +
    rep(6, (i) =>
      line(t, 2, "M" + (26 + i * 13) + " " + (137 + i * 3) + "q5 15 17 20")
    ) +
    path(t, "M10 103Q26 56 96 65L53 71L74 73Q31 74 10 103") +
    fur(79, 76, -12, 9, 19, y) +
    eye(58, 108, 7) +
    line(n, 3, "M10 123Q26 134 46 120") +
    path(t, "M90 122Q138 129 153 169Q93 187 90 122") +
    fur(102, 132, -35, 8, 28, y) +
    both(
      path(r, "M100 58Q83 2 58 26Q46 54 71 41Q79 27 100 58") +
        oval(t, 58, 57, 4)
    ) +
    path(t, "M100 43Q83 6 101 7Q114 8 100 43") +
    fan(37, 80, 27, 5, 17, w)
);
save(
  "x-ray fish",
  path(t, "M75 59Q103 17 145 32L131 82M86 139L126 173L149 126") +
    fan(107, 36, -25, 5, 18, y) +
    path(r, "M135 101Q162 54 194 50L177 98L192 149Q153 143 135 101") +
    fur(161, 77, -31, 4, 26, y) +
    path(n, "M9 97Q98 5 164 101Q77 193 9 109L24 102Z") +
    path(y, "M9 97Q39 64 65 59Q88 101 62 146Q35 134 9 109L24 102Z") +
    oval(w, 42, 89, 14) +
    eye(42, 89, 9) +
    line(w, 5, "M67 102H163") +
    rep(5, (i) =>
      tr(
        "translate(" + [78 + i * 14, 102] + ") scale(" + (1 - i * 0.14) + ")",
        line(y, 5, "M14 -35L0 0L14 35") + oval(y, 1, 0, 6)
      )
    ) +
    oval(r, 16, 60, 6) +
    oval(t, 33, 39, 8)
);
save(
  "yak",
  both(path(y, "M70 76Q9 85 6 11Q24 47 80 42Z") + fur(30, 41, -41, 5, 22, t)) +
    path(
      t,
      "M20 177L32 83Q44 24 103 30Q165 19 171 99L184 178L158 160L156 188L104 165L42 187L44 165Z"
    ) +
    both(
      path(n, "M23 180L59 65L45 156L41 179L38 149Z") +
        oval(y, 66, 100, 13, 17) +
        eye(66, 103, 8) +
        fur(30, 113, 2, 7, 51, r)
    ) +
    path(
      r,
      "M32 93Q36 27 100 24Q167 20 171 97L136 65L144 86L115 72L108 105L90 71L74 91L76 63Z"
    ) +
    fur(62, 38, 1, 16, 42, y) +
    oval(n, 100, 142, 50, 35) +
    oval(y, 100, 139, 46, 29) +
    both(oval(n, 78, 137, 8, 11)) +
    line(t, 3, "M91 154Q99 158 109 154")
);
save(
  "zebra",
  both(
    path(n, "M72 75Q24 70 25 11Q62 18 72 75") +
      path(r, "M65 66Q35 49 34 25Q56 38 65 66")
  ) +
    path(n, "M66 76L65 19L79 31L86 6L98 26L111 6L112 21L134 8L132 75Z") +
    path(y, "M37 79Q42 38 98 37Q157 38 163 80L138 160Q100 201 62 160Z") +
    both(
      path(
        n,
        "M38 73L83 103L49 60M42 95L77 122L46 111M51 123L85 147L60 146M64 44L90 86L81 37"
      ) +
        oval(w, 67, 90, 13) +
        eye(67, 90, 8) +
        fur(47, 113, -35, 4, 22, t)
    ) +
    path(n, "M91 37L100 97L110 37") +
    oval(t, 100, 154, 42, 30) +
    both(oval(n, 80, 149, 7, 9)) +
    line(y, 3, "M90 168Q102 175 112 166")
);
animals.set("B", { name: "bear" });

// Counting prints share a 200-unit square with the alphabet.
const place = (x, h, angle, art) =>
  tr(`translate(${x} ${h}) rotate(${angle})`, art);
const names = "zero one two three four five six seven eight nine".split(" ");
function scene(count, description, art) {
  animals.set(String(count), { name: names[count], description, art });
}

// Use the same block for both nests, slipping the chicks behind the front rim.
function chick(angle, open) {
  return rot(
    angle,
    path(
      r,
      "M-19 44Q-18 18 -24 5Q-30 -23 -8 -26L-12 -34L0 -28L6 -37L9 -28Q32 -24 23 8L19 43Z"
    ) +
      oval(y, 0, 1, 23, 24) +
      path(y, "M-15 15Q-24 24 -25 48L26 48Q26 24 15 15Z") +
      bothLocal(
        open ? eye(-13, -5, 4) : line(n, 2.6, "M-18 -4Q-13 -11 -8 -4")
      ) +
      path(t, "M-15 6L0 -2L16 6L0 24Z") +
      path(n, "M-11 7L0 3L11 7L0 19Z") +
      path(r, "M-7 13Q0 8 6 13L0 19Z") +
      fan(-6, -23, 5, 3, 9, w) +
      fur(-11, 24, -10, 5, 13, r),
    0,
    0
  );
}
function bothLocal(a) {
  return a + tr("scale(-1 1)", a);
}
function nest(birds) {
  const rear =
    both(
      path(t, "M34 121Q-4 78 9 45Q41 61 34 121") +
        path(y, "M17 59Q31 83 31 104L15 77L26 86Z") +
        path(r, "M40 102Q12 47 43 31Q63 60 40 102") +
        line(t, 2, "M40 85L42 43")
    ) +
    oval(t, 100, 110, 88, 45) +
    oval(y, 100, 107, 86, 40) +
    oval(n, 100, 112, 78, 34) +
    rep(6, (i) =>
      line(
        i % 2 ? r : t,
        2,
        "M" +
          (29 + i * 3) +
          " " +
          (109 + i * 3) +
          "q58 -" +
          (44 - i * 5) +
          " " +
          (139 - i * 6) +
          " 0"
      )
    );
  const front =
    path(r, "M11 104Q98 146 189 104Q176 184 100 182Q23 178 11 104") +
    path(t, "M17 122Q103 180 182 123Q162 190 85 180Q34 171 17 122") +
    rep(8, (i) =>
      line(
        [y, t, n, r][i % 4],
        2.7,
        `M${7 + i * 5} ${99 + i * 8} Q${80 + i * 7} ${161 + i * 6} ${
          192 - i * 5
        } ${100 + i * 8}`
      )
    ) +
    both(
      rep(5, (i) =>
        line(
          [n, y, r, y, t][i],
          3,
          `M${5 + i * 6} ${115 + i * 8} q40 4 102 ${55 - i * 8}`
        )
      ) +
        fur(32, 123, -47, 6, 21, w) +
        line(y, 2, "M14 140Q43 152 58 173M7 90L36 116")
    ) +
    line(y, 3, "M37 142Q121 152 194 99M61 165Q119 148 168 150") +
    line(n, 2, "M36 154L126 128M102 179L175 131") +
    both(path(r, "M66 123L36 90L77 126Z") + fan(66, 152, -40, 3, 17, y));
  return rear + birds + front;
}
scene(0, "An empty woven nest", nest(""));
scene(
  3,
  "Three hungry hatchlings in the nest",
  nest(
    place(50, 87, -15, chick(-4, true)) +
      place(151, 86, 16, chick(5, false)) +
      place(
        100,
        64,
        1,
        chick(0, true) +
          oval(r, 0, 52, 26, 19) +
          oval(y, 0, 48, 19, 17) +
          fan(-12, 41, -5, 5, 16, r)
      )
  )
);

// Each fan feather has an eye cut through all four impressions.
const feather =
  path(t, "M0 4C-6 -25 -28 -94 0 -108C30 -93 6 -23 0 4") +
  path(r, "M0 -2Q-19 -79 0 -100Q19 -84 0 -2") +
  line(y, 1.8, "M0 0L0 -82") +
  oval(y, 0, -85, 10, 15) +
  oval(n, 0, -85, 7, 10) +
  oval(w, -2, -88, 2.4) +
  bothLocal(rep(4, (i) => line(y, 1.2, `M0 ${-41 - i * 6}l${7 + i} -8`)));
scene(
  1,
  "One peacock spreading its tail",
  rep(13, (i) =>
    place(100, 115, (i - 6) * 14, tr("scale(0.86 0.915)", feather))
  ) +
    rep(9, (i) =>
      place(100, 123, (i - 4) * 21, tr("scale(.64 .58)", feather))
    ) +
    both(line(n, 3, "M91 163L85 188M77 190L85 186L92 190")) +
    path(
      n,
      "M83 82Q92 111 69 134Q54 170 99 178Q148 173 130 134Q108 109 119 82Z"
    ) +
    path(r, "M91 82Q101 110 84 135Q68 162 101 171Q131 162 114 132L108 81Z") +
    both(fur(72, 138, -20, 5, 26, y)) +
    rep(3, (i) =>
      place(
        100,
        75,
        24 * (i - 1),
        line(n, 2, "M0 0V-29") + oval(y, 0, -29, 5) + oval(n, 0, -30, 3)
      )
    ) +
    oval(n, 100, 82, 23, 22) +
    oval(r, 100, 82, 20, 19) +
    both(oval(w, 90, 80, 7) + eye(91, 80, 4)) +
    path(y, "M90 91L110 91L100 105Z") +
    rep(3, (i) => line(y, 2, `M92 ${125 + i * 9}q8 9 16 0`))
);
scene(
  2,
  "Two swans facing one another",
  both(
    path(
      t,
      "M92 137C91 111 40 85 47 52Q55 19 77 39L75 56L88 53Q91 19 62 17C27 14 18 67 41 94Q17 101 5 79Q-1 144 66 151Z"
    ) +
      path(
        y,
        "M86 134C78 111 31 85 40 52Q49 9 80 34Q80 23 63 22C21 18 30 83 53 100L43 99L17 111Q35 150 86 134"
      ) +
      path(n, "M83 45L91 51L76 58L70 43Z") +
      eye(69, 35, 2.7) +
      line(n, 2.2, "M80 34C55 -11 8 46 47 92L68 110") +
      path(r, "M79 55L88 49L99 68L93 67Z") +
      path(n, "M6 89Q17 123 69 110L94 136Q54 179 6 119Z") +
      path(r, "M8 88Q33 114 75 108L92 133Q27 155 8 88") +
      path(y, "M12 98Q44 120 78 117Q29 150 12 98") +
      rep(4, (i) => line(w, 2.2, `M${12 + 7 * i} ${102 + 4 * i}q16 33 49 31`)) +
      fur(34, 54, 4, 3, 25, w) +
      line(t, 3, "M14 155Q46 160 83 155M32 171L71 170") +
      line(r, 2, "M5 163L50 164M65 165H96")
  ) + path(n, "M72 181Q100 175 128 181Z")
);
const frog =
  bothLocal(
    oval(t, -22, 8, 10, 17) +
      line(n, 3, "M-26 18L-31 24L-34 20M-31 24L-29 28") +
      oval(n, -13, -15, 11)
  ) +
  oval(r, 0, 3, 24, 23) +
  oval(y, 0, 9, 17, 14) +
  bothLocal(
    oval(y, -13, -15, 8) +
      eye(-13, -15, 5) +
      line(t, 5, "M-17 5L-12 23") +
      line(n, 2, "M-17 27L-12 22L-8 27M-12 23V29")
  ) +
  line(n, 2, "M-10 -4Q0 4 10 -4") +
  fan(-6, 7, 4, 3, 10, r);
scene(
  4,
  "Four frogs around a lily pad",
  oval(t, 100, 100, 46) +
    path(r, "M100 100L110 56A44 44 0 1 1 78 63Z") +
    path(w, "M100 100L116 48L74 50Z") +
    rep(7, (i) =>
      rot(
        45 * (i + 1),
        line(t, 2, "M100 103L100 62") +
          line(y, 1.6, "M100 83L94 77M100 76L106 69")
      )
    ) +
    rep(4, (i) => rot(i * 90, place(100, 31, 180, tr("scale(.88)", frog))))
);
scene(
  5,
  "A starfish with five patterned arms",
  tr(
    "translate(0 8)",
    rep(5, (i) =>
      rot(
        i * 72,
        path(t, "M68 89Q90 62 95 17Q100 -6 106 18Q118 68 133 87L100 123Z") +
          path(r, "M74 90L99 14L121 88L101 110Z") +
          path(y, "M96 88L100 21L107 90Z") +
          rep(5, (j) =>
            both(oval(j % 2 ? y : w, 94 - j * 2, 39 + 10 * j, 1.6 + j * 0.45))
          ) +
          rep(4, (j) => oval(n, 100, 39 + j * 12, 1 + j * 0.55))
      )
    ) +
      oval(r, 100, 100, 30) +
      rep(5, (i) => rot(i * 72, path(n, "M90 85L100 69L110 85L100 79Z"))) +
      oval(y, 100, 100, 17) +
      oval(t, 100, 100, 11) +
      oval(w, 100, 100, 6)
  )
);
scene(
  6,
  "A beetle with six jointed legs",
  both(
    rep(3, (i) =>
      rot(
        (i - 1) * 48,
        line(n, 8, "M63 104L31 92L12 107") +
          line(r, 3, "M61 103L31 92L16 104") +
          line(n, 3, "M16 103L5 103M13 107L9 116") +
          oval(t, 31, 92, 6) +
          oval(y, 30, 91, 3)
      )
    )
  ) +
    both(line(t, 2.3, "M91 36Q86 14 67 10") + oval(n, 67, 10, 4)) +
    oval(n, 100, 55, 29, 31) +
    both(oval(y, 82, 44, 7) + eye(82, 44, 4)) +
    oval(n, 100, 120, 54, 69) +
    both(
      path(t, "M97 60Q49 59 48 116Q52 174 97 185Z") +
        path(r, "M92 64Q55 75 53 119Q64 167 90 172Z") +
        rep(5, (i) =>
          line(
            y,
            3,
            `M${65 + i * 5} ${85 - i * 2}Q${47 + i * 10} 115 ${73 + i * 4} ${
              151 + i * 3
            }`
          )
        ) +
        fur(60, 100, -2, 6, 27, w)
    ) +
    path(t, "M53 89Q61 45 100 56Q143 45 147 89Q106 71 53 89") +
    both(fur(66, 65, 13, 6, 18, y)) +
    oval(n, 100, 69, 8)
);
// The final pass is seven tiny skeletons, with the other inks making the scales.
const fish =
  path(t, "M13 0L30 -13L27 0L30 14Z") +
  path(r, "M-31 0Q-7 -31 21 0Q-7 31 -31 0") +
  path(y, "M-31 0Q-25 -7 -15 -10Q-9 0 -15 10Q-25 7 -31 0") +
  path(t, "M-14 10Q1 11 17 2Q2 18 -14 10M-10 -11L2 -19L10 -9Z") +
  line(n, 2.6, "M-22 0H20L26 -6M20 0L26 6") +
  rep(4, (i) =>
    line(n, 2.2, `M${-7 + i * 6} ${-8 + i}l-4 ${8 - i}l4 ${8 - i}`)
  ) +
  oval(n, -21, 0, 6) +
  oval(w, -22, -1, 2.5);
scene(
  7,
  "Seven fish swimming in a spiral",
  [-58, -7, 47, 106, 171, 248, 365]
    .map((angle, i) => {
      const radius = 82 - 9 * i;
      return tr(
        "translate(-6 8)",
        rot(
          angle,
          place(
            100 + radius,
            100,
            -82,
            tr("scale(" + (1.04 - i * 0.054) + ")", fish)
          )
        )
      );
    })
    .join("")
);
const arm =
  path(
    t,
    "M-11 -17Q-22 -47 -1 -61Q15 -72 5 -83C-4 -92 -13 -77 -5 -76Q-2 -73 -7 -72C-22 -74 -13 -101 6 -93Q31 -82 10 -55Q0 -40 11 -18Z"
  ) +
  path(r, "M-6 -21Q-16 -49 2 -61Q14 -68 11 -80Q20 -72 6 -54Q-4 -33 6 -20Z") +
  line(n, 2, "M-9 -29Q-13 -50 3 -59Q15 -68 11 -79") +
  rep(5, (i) => oval(y, -4 + i * i * 0.65, -31 - i * 6, 3 - i * 0.28));
scene(
  8,
  "An octopus with eight curling arms",
  rep(8, (i) => place(100, 100, i * 45, arm)) +
    oval(n, 100, 100, 34) +
    oval(r, 100, 98, 32) +
    both(oval(y, 85, 96, 12) + eye(85, 96, 7) + oval(t, 81, 110, 5, 3)) +
    line(n, 2.6, "M92 111Q100 120 108 111") +
    fur(85, 71, -8, 7, 12, y)
);
function owl(index) {
  const tilt = [-6, 3, 6, 4, -3, -6, -4, 7, -2][index];
  const gaze = [-2, 0, -1, 2, 0, -2, 1, -2, 2][index];
  const coat = [r, t, y, y, r, t, t, y, r][index];
  const wing = coat === t ? r : t;
  // Only the pupils survive the last cut.
  return (
    bothLocal(line(wing, 2.6, "M-14 26L-11 23L-7 26M-11 23V27")) +
    rot(
      tilt,
      path(
        coat,
        "M-24 -24L-12 -17Q1 -22 13 -17L25 -24L22 -6Q33 25 0 24Q-32 25 -23 -6Z"
      ) +
        bothLocal(
          path(wing, "M-20 -6Q-30 8 -23 20Q-13 17 -13 1Z") +
            line(w, 1.2, "M-21 4L-22 13M-18 5L-19 11")
        ) +
        rep(3, (j) =>
          rep(3 - j, (k) =>
            line(
              wing,
              1.5,
              `M${-10 + j * 4 + k * 8} ${8 + j * 4}q3 ${index % 2 ? 5 : 3} 6 0`
            )
          )
        ) +
        path(wing, "M-4 2L4 2L0 9Z") +
        bothLocal(oval(w, -10, -5, 10, 10)) +
        [-10, 10]
          .map(
            (x) =>
              oval(
                n,
                x + gaze,
                -5 + Math.floor(index / 3) - 1,
                5 + (index % 3) * 0.45,
                [6, 7, 5, 4, 7, 6, 5, 6, 4][index]
              ) + oval(w, x + gaze - 1, -7, 1.6)
          )
          .join("") +
        bothLocal(
          path(
            wing,
            [
              "M-22 -16L-6 -14L-3 -10Z",
              "M-18 -13Q-11 -23 -4 -14Q-10 -17 -18 -13",
              "M-20 -17L-4 -14L-10 -15L-17 -10Z",
            ][index % 3]
          )
        ),
      0,
      0
    )
  );
}
scene(
  9,
  "Nine owls in three rows of three",
  rep(9, (i) =>
    place(
      36 + (i % 3) * 64,
      36 + Math.floor(i / 3) * 63,
      0,
      tr("scale(1.1)", owl(i))
    )
  )
);
