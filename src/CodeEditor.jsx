import { useEffect, useRef, useState } from "react";
import { EditorView, basicSetup } from "codemirror";
import { EditorState } from "@codemirror/state";
import { python } from "@codemirror/lang-python";
import { oneDark } from "@codemirror/theme-one-dark";
import { autocompletion } from "@codemirror/autocomplete";
import customPythonSnippets from "./customPythonSnippets.js";

// Custom Python snippets


export default function CodeEditor({ initialDoc = "# Start coding in Python\nprint('Hello, World!')\n\n" }) {
  const editorRef = useRef(null);
  const editorViewRef = useRef(null);
  const workerRef = useRef(null);
  const [output, setOutput] = useState("");
  const [isReady, setIsReady] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState("Initializing...");

  useEffect(() => {
    // Worker setup

    workerRef.current = new Worker(new URL("./worker.js", import.meta.url));

// src/CodeEditor.jsx (within the useEffect hook)

// ... existing code ...

workerRef.current.onmessage = (event) => {
    const { type, message, result, error } = event.data;
    
    // Handle status messages (like 'Loading Pyodide...')
    if (type === "status") {
        setLoadingStatus(message);
        // Only set the main output for the final ready message
        if (message.includes("ready") || message.includes("FAILED")) {
             setOutput(prev => prev + '\n' + message);
        } else if (message.includes("STARTED")) {
             setOutput(message + '\n');
        }
    }
    
    // NEW: Handle real-time output from the Python print() function
    if (type === "output") {
        // Append the output message to the current output state
        setOutput(prev => prev + message);
    }
    
    if (type === "ready") {
        setIsReady(true);
    }
   if (type === "lint") {
    console.log("lint: > ",message)
    }
    
    // REMOVE or modify the 'result' type, as it's no longer the primary output method
    if (type === "result") {
        // This is now optional. You can remove this or keep it for the last expression's return value.
        // setOutput(prev => prev + '\n' + result);
    }
    
    if (type === "error") {
        // Handle worker-level errors
        setOutput(prev => prev + "\nWorker Error: " + error);
    }
};

// ... existing code ...

    workerRef.current.postMessage({ type: "init" });

    // Editor setup
    if (!editorRef.current) {
      console.warn("Editor container not ready");
      return () => {
        if (workerRef.current) {
          workerRef.current.terminate();
          workerRef.current = null;
        }
      };
    }

    const state = EditorState.create({
      doc: initialDoc,
      extensions: [
        basicSetup,
        python(),
        oneDark,
        autocompletion({
          override: [
            (context) => {
              let word = context.matchBefore(/\w*/);
              if (!word || (word.from === word.to && !context.explicit)) return null;
              return {
                from: word.from,
                options: customPythonSnippets,
                validFor: /^\w*$/
              };
            }
          ]
        })
      ]
    });

    const view = new EditorView({
      state,
      parent: editorRef.current
    });

    editorViewRef.current = view;

    return () => {
      try {
        view.destroy();
      } catch (e) {
        // ignore if already destroyed
      }
      if (workerRef.current) {
        try { 
          workerRef.current.terminate(); 
        } catch (e) {}
        workerRef.current = null;
      }
      editorViewRef.current = null;
    };
  }, [initialDoc]);

// src/CodeEditor.jsx (the runCode function)

const runCode = () => {
    if (!isReady) {
      setOutput("Please wait, Pyodide is still loading...");
      return;
    }
    
    const code = editorViewRef.current?.state.doc.toString() ?? "";
    
    // IMPORTANT: Clear the output before starting a new run
    setOutput("");
    
    if (workerRef.current) {
      workerRef.current.postMessage({ type: "run", code });
    } else {
      setOutput("No worker available");
    }
};
  return (
    <div className="w-full min-h-screen bg-gray-900 p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-white text-2xl font-bold mb-4">Python Code Editor</h1>
        
        <div className="mb-4 flex items-center gap-4">
          <button 
            onClick={runCode}
            disabled={!isReady}
            className={`px-6 py-2 rounded font-semibold transition-colors ${
              isReady 
                ? 'bg-green-600 hover:bg-green-700 text-white cursor-pointer' 
                : 'bg-gray-600 text-gray-400 cursor-not-allowed'
            }`}
          >
            {isReady ? 'Run Code' : 'Loading...'}
          </button>
          
          <div className={`text-sm px-3 py-1 rounded ${
            isReady ? 'bg-green-900 text-green-300' : 'bg-yellow-900 text-yellow-300'
          }`}>
            {loadingStatus}
          </div>
        </div>
        
        <div
          ref={editorRef}
          className="border border-gray-700 rounded-lg overflow-hidden mb-4"
          style={{ height: "500px" }}
        />
        
        <div className="bg-gray-800 rounded-lg p-4">
          <h2 className="text-white text-lg font-semibold mb-2">Output:</h2>
          <pre className="text-green-400 font-mono text-sm whitespace-pre-wrap">{output}</pre>
        </div>
        
        <div className="mt-4 text-gray-400 text-sm">
          <p>💡 The default Python autocomplete also works for variables and imports.</p>
          <p>💡 Try typing: for, if, def, or print</p>
        </div>
      </div>
    </div>
  );
}