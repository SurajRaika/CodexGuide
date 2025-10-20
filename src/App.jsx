import CodeEditor from "./CodeEditor";

function App() {
  return (
    <div>
      <h1>My CodeMirror 6 Editor</h1>
      <CodeEditor initialDoc={`console.log("Hello CodeMirror in React!");`} />
    </div>
  );
}

export default App;
