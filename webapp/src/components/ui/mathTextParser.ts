export interface MathTextSegment {
  math: boolean;
  value: string;
  display?: boolean;
}

const hasMathSyntax = (source: string): boolean =>
  /\\|[_^=<>+*/−×≈≤≥∝∫√ΔΣΩΛρμλσπγθδ]/.test(source);

export function parseMathText(source: string): MathTextSegment[] {
  const segments: MathTextSegment[] = [];
  let text = "";
  let index = 0;

  const pushText = () => {
    if (!text) return;
    const previous = segments.at(-1);
    if (previous && !previous.math) previous.value += text;
    else segments.push({ math: false, value: text });
    text = "";
  };

  while (index < source.length) {
    if (source[index] === "\\" && source[index + 1] === "$") {
      text += "$";
      index += 2;
      continue;
    }

    let opening = "";
    let closing = "";
    let display = false;
    if (source.startsWith("\\[", index)) {
      opening = "\\[";
      closing = "\\]";
      display = true;
    } else if (source.startsWith("\\(", index)) {
      opening = "\\(";
      closing = "\\)";
    } else if (source.startsWith("$$", index)) {
      opening = "$$";
      closing = "$$";
      display = true;
    } else if (source[index] === "$") {
      opening = "$";
      closing = "$";
    }

    if (!opening) {
      text += source[index++];
      continue;
    }

    const end = source.indexOf(closing, index + opening.length);
    if (end < 0) {
      text += source.slice(index);
      break;
    }

    const value = source.slice(index + opening.length, end);
    if (opening === "$" && !hasMathSyntax(value)) {
      text += source.slice(index, end + closing.length);
      index = end + closing.length;
      continue;
    }

    pushText();
    segments.push({ math: true, value, display });
    index = end + closing.length;
  }

  pushText();
  return segments;
}
