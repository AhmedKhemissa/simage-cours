import type { CodeLanguage } from '../types/course';

export type HighlightTokenType =
  | 'plain'
  | 'kw'
  | 'type'
  | 'builtin'
  | 'fn'
  | 'num'
  | 'str'
  | 'com'
  | 'dir';

export interface HighlightToken {
  type: HighlightTokenType;
  text: string;
}

const GLSL_KEYWORDS = new Set([
  'layout',
  'location',
  'in',
  'out',
  'inout',
  'uniform',
  'const',
  'attribute',
  'varying',
  'return',
  'if',
  'else',
  'for',
  'while',
  'do',
  'break',
  'continue',
  'discard',
  'struct',
  'true',
  'false',
  'precision',
  'highp',
  'mediump',
  'lowp',
  'core',
  'flat',
  'smooth',
  'class',
  'public',
  'private',
  'auto',
  'using',
  'namespace',
]);

const GLSL_TYPES = new Set([
  'void',
  'bool',
  'int',
  'uint',
  'float',
  'double',
  'vec2',
  'vec3',
  'vec4',
  'ivec2',
  'ivec3',
  'ivec4',
  'uvec2',
  'uvec3',
  'uvec4',
  'bvec2',
  'bvec3',
  'bvec4',
  'mat2',
  'mat3',
  'mat4',
  'sampler1D',
  'sampler2D',
  'sampler3D',
  'samplerCube',
  'GLuint',
  'GLfloat',
  'GLenum',
  'size_t',
]);

const GLSL_BUILTINS = new Set([
  'gl_Position',
  'gl_FragCoord',
  'gl_FragColor',
  'gl_PointSize',
  'gl_FrontFacing',
  'gl_VertexID',
  'normalize',
  'dot',
  'cross',
  'reflect',
  'refract',
  'length',
  'distance',
  'clamp',
  'mix',
  'smoothstep',
  'step',
  'max',
  'min',
  'abs',
  'pow',
  'sqrt',
  'sin',
  'cos',
  'tan',
  'asin',
  'acos',
  'atan',
  'floor',
  'ceil',
  'fract',
  'mod',
  'texture',
  'texture2D',
  'glGenBuffers',
  'glBindBuffer',
  'glBufferData',
  'glGenVertexArrays',
  'glBindVertexArray',
  'glVertexAttribPointer',
  'glEnableVertexAttribArray',
  'glDrawElements',
  'glDrawArrays',
]);

const PSEUDOCODE_KEYWORDS = new Set([
  'Algorithme',
  'algorithme',
  'Fonction',
  'fonction',
  'Procédure',
  'procédure',
  'Procedure',
  'Début',
  'Debut',
  'Fin',
  'Pour',
  'pour',
  'FinPour',
  'Fin_Pour',
  'Si',
  'si',
  'Alors',
  'alors',
  'Sinon',
  'sinon',
  'SinonSi',
  'FinSi',
  'Fin_Si',
  'TantQue',
  'Tant',
  'que',
  'Faire',
  'faire',
  'FinTantQue',
  'Retourner',
  'retourner',
  'Renvoyer',
  'Initialiser',
  'Afficher',
  'Tracer',
  'ET',
  'OU',
  'NON',
  'et',
  'ou',
  'non',
  'vrai',
  'faux',
  'Vrai',
  'Faux',
  'chaque',
  'dans',
  'jusqu',
  'à',
  'de',
]);

const PSEUDOCODE_TYPES = new Set([
  'Entier',
  'Réel',
  'Reel',
  'Booléen',
  'Booleen',
  'Vecteur',
  'Point',
  'Polygone',
  'Couleur',
  'Rayon',
  'Arbre',
  'Tableau',
  'Matrice',
]);

/**
 * Découpe une ligne de code en jetons typés pour une coloration syntaxique accessible et sûre.
 */
export function tokenizeCodeLine(line: string, language: CodeLanguage): HighlightToken[] {
  if (!line) return [{ type: 'plain', text: '' }];

  const trimmed = line.trimStart();
  if ((language === 'glsl' || language === 'cpp') && trimmed.startsWith('#')) {
    return [{ type: 'dir', text: line }];
  }

  const tokens: HighlightToken[] = [];
  const tokenRegex =
    /(\/\/.*$|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?[fFuU]?\b|\b[A-Za-zÀ-ÖØ-öø-ÿ_][A-Za-zÀ-ÖØ-öø-ÿ0-9_]*\b)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'plain', text: line.slice(lastIndex, match.index) });
    }

    const text = match[0];
    let type: HighlightTokenType = 'plain';

    if (text.startsWith('//') || text.startsWith('/*')) {
      type = 'com';
    } else if (text.startsWith('"') || text.startsWith("'")) {
      type = 'str';
    } else if (/^\d/.test(text)) {
      type = 'num';
    } else if (language === 'pseudocode') {
      if (PSEUDOCODE_KEYWORDS.has(text)) {
        type = 'kw';
      } else if (PSEUDOCODE_TYPES.has(text)) {
        type = 'type';
      } else if (line[tokenRegex.lastIndex] === '(') {
        type = 'fn';
      }
    } else if (language === 'glsl' || language === 'cpp') {
      if (GLSL_KEYWORDS.has(text)) {
        type = 'kw';
      } else if (GLSL_TYPES.has(text)) {
        type = 'type';
      } else if (GLSL_BUILTINS.has(text)) {
        type = 'builtin';
      } else if (line[tokenRegex.lastIndex] === '(') {
        type = 'fn';
      }
    } else if (language === 'math') {
      if (line[tokenRegex.lastIndex] === '(') {
        type = 'fn';
      }
    }

    tokens.push({ type, text });
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < line.length) {
    tokens.push({ type: 'plain', text: line.slice(lastIndex) });
  }

  return tokens;
}
