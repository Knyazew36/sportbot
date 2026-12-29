// Импорт из корня lucide-react-native исполнял на старте все ~1900 иконок (inlineRequires выключен,
// tree shaking нет). Переписываем на поштучные пути при сборке — в коде импорты остаются обычными
const fs = require('fs');
const path = require('path');

let files;

/** Имя экспорта (вместе с псевдонимами) → файл иконки, по index самого пакета */
const iconFiles = () => {
  if (files) return files;
  // Подпуть ./icons есть в exports, сам index пакета — рядом с ним
  const index = path.join(path.dirname(require.resolve('lucide-react-native/icons')), '..', 'lucide-react-native.js');
  const source = fs.readFileSync(path.join(path.dirname(index), '..', 'esm', 'lucide-react-native.mjs'), 'utf8');
  files = new Map();
  for (const [, names, file] of source.matchAll(/export \{([^}]*)\} from '\.\/icons\/([\w-]+)\.mjs'/g))
    for (const [, name] of names.matchAll(/default as (\w+)/g)) files.set(name, file);
  return files;
};

module.exports = ({ types: t }) => ({
  visitor: {
    ImportDeclaration(node) {
      const { source, specifiers, importKind } = node.node;
      if (source.value !== 'lucide-react-native' || importKind === 'type') return;
      const rest = [];
      const icons = [];
      for (const specifier of specifiers) {
        const file =
          t.isImportSpecifier(specifier) && specifier.importKind !== 'type' && iconFiles().get(specifier.imported.name);
        if (!file) rest.push(specifier);
        else
          icons.push(
            t.importDeclaration(
              [t.importDefaultSpecifier(specifier.local)],
              t.stringLiteral(`lucide-react-native/icons/${file}`),
            ),
          );
      }
      if (!icons.length) return;
      node.replaceWithMultiple(rest.length ? [t.importDeclaration(rest, source), ...icons] : icons);
    },
  },
});
