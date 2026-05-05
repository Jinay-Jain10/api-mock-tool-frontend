import CodeMirror from '@uiw/react-codemirror';
import { json } from '@codemirror/lang-json';
import { EditorView } from '@codemirror/view';

export default function JsonEditor({ value, onChange, height = '300px' }) {
  const customTheme = EditorView.theme({
    '&': {
      fontSize: '13px',
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
    },
    '.cm-content': {
      padding: '12px 0',
    },
    '&.cm-focused': {
      outline: 'none',
    },
    '.cm-gutters': {
      backgroundColor: '#f8fafc',
      borderRight: '1px solid #e2e8f0',
      color: '#94a3b8',
    },
    '.cm-activeLineGutter': {
      backgroundColor: '#f1f5f9',
      color: '#64748b',
    },
    '.cm-activeLine': {
      backgroundColor: 'transparent',
    },
  });

  return (
    <div className="border border-slate-300 rounded-md overflow-hidden bg-white">
      <CodeMirror
        value={value}
        height={height}
        extensions={[json(), customTheme, EditorView.lineWrapping]}
        onChange={onChange}
        basicSetup={{
          lineNumbers: true,
          foldGutter: true,
          highlightActiveLine: false,
          highlightSelectionMatches: true,
          bracketMatching: true,
        }}
      />
    </div>
  );
}
